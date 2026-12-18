import {
  SHARED_FREE_TIER_GEMINI_MODELS,
  validateChaosRequest,
  validateLlmProxyRequest,
  retrieveChaosEvidence,
  buildSharedGeminiCandidatePayload,
  buildProviderChatPayload,
  filterAndRankProviderModels,
  extractNonThoughtTextFromCandidate,
  extractProviderStreamDelta,
} from '../shared/chaos-core.mjs';

const ALLOWED_PROD_ORIGIN = 'https://docs.automatest.org';
const LEGACY_PROD_ORIGIN = 'https://shafthq.github.io';
const ALLOWED_PROD_ORIGINS = new Set([
  'https://docs.automatest.org',
  'https://shaft.automatest.org',
  'https://chaos-engine.automatest.org',
  'https://shaft-engine.mohab-mohieeldeen.workers.dev',
  'https://shafthq.github.io',
]);
const RETRYABLE_GEMINI_STATUSES = new Set([400, 403, 404, 408, 429, 500, 502, 503, 504]);
const GEMINI_ATTEMPT_TIMEOUT_MS = 12_000;
const SHARED_GEMINI_ALL_LIMITED_MSG =
  'All shared free-tier Gemini models are temporarily busy or rate-limited. Wait 60 seconds and retry, or open Chaos settings (gear icon) to connect your own free Google AI Studio key.';
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const ipWindows = new Map();
let cachedIndex = null;

const MAX_IP_WINDOWS = 2000;

function checkRateLimit(ip) {
  const now = Date.now();
  if (ipWindows.size >= MAX_IP_WINDOWS) {
    for (const [key, list] of ipWindows.entries()) {
      const active = list.filter((t) => now - t < RATE_WINDOW_MS);
      if (active.length === 0) ipWindows.delete(key);
      else ipWindows.set(key, active);
    }
    while (ipWindows.size >= MAX_IP_WINDOWS - 500) {
      const oldestKey = ipWindows.keys().next().value;
      if (oldestKey === undefined) break;
      ipWindows.delete(oldestKey);
    }
  }
  const timestamps = (ipWindows.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    ipWindows.delete(ip);
    ipWindows.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  ipWindows.delete(ip);
  ipWindows.set(ip, timestamps);
  return true;
}

function isOriginAllowed(origin, env) {
  const isDev = env?.ENVIRONMENT === 'development';
  return ALLOWED_PROD_ORIGINS.has(origin) || (isDev && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || ''));
}

function corsHeaders(origin, env) {
  const base = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, X-Goog-User-Project',
    'Access-Control-Max-Age': '86400',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
  };
  if (isOriginAllowed(origin, env)) {
    return {
      ...base,
      'Access-Control-Allow-Origin': origin,
    };
  }
  return base;
}

function jsonApiResponse(body, status, headers) {
  return Response.json(body, {
    status,
    headers: {
      ...headers,
      'Cache-Control': 'no-store',
    },
  });
}

function scrubSecret(text, secret) {
  const raw = String(text || '');
  if (!secret || secret.length < 4) return raw;
  return raw.split(secret).join('[REDACTED]');
}

function buildStatelessProviderHeaders(provider, userKey, withJsonContentType = false) {
  const h = withJsonContentType ? { 'Content-Type': 'application/json' } : {};
  if (provider === 'claude') {
    h['x-api-key'] = userKey;
    h['anthropic-version'] = '2023-06-01';
  } else {
    h.Authorization = `Bearer ${userKey}`;
  }
  return h;
}

function fetchProviderModels(provider, userKey) {
  const headers = buildStatelessProviderHeaders(provider, userKey, false);
  switch (provider) {
    case 'openai':
      return fetch('https://api.openai.com/v1/models', { method: 'GET', headers });
    case 'claude':
      return fetch('https://api.anthropic.com/v1/models?limit=100', { method: 'GET', headers });
    case 'grok':
      return fetch('https://api.x.ai/v1/models', { method: 'GET', headers });
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}

function fetchProviderChatStream(provider, userKey, bodyObj) {
  const headers = buildStatelessProviderHeaders(provider, userKey, true);
  const body = JSON.stringify(bodyObj);
  switch (provider) {
    case 'openai':
      return fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers, body });
    case 'claude':
      return fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body });
    case 'grok':
      return fetch('https://api.x.ai/v1/chat/completions', { method: 'POST', headers, body });
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}

async function verifyGoogleIdentity(bearerAuth) {
  try {
    const res = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      method: 'GET',
      headers: { Authorization: bearerAuth },
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined,
    });
    if (!res.ok) return null;
    const info = await res.json().catch(() => null);
    return info?.sub ? { sub: String(info.sub), email: String(info.email || '') } : null;
  } catch {
    return null;
  }
}

async function verifyTurnstile(token, ip, secret) {
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token, remoteip: ip || '' }),
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Boolean(data.success);
}

async function loadIndex(requestUrl, env) {
  if (cachedIndex) return cachedIndex;
  const origin = new URL(requestUrl).origin;
  const assetRes = env?.ASSETS
    ? await env.ASSETS.fetch(new Request(`${origin}/chaos-index.json`))
    : await fetch(`${ALLOWED_PROD_ORIGIN}/chaos-index.json`)
        .then((r) => (r.ok ? r : fetch(`${LEGACY_PROD_ORIGIN}/chaos-index.json`)))
        .catch(() => fetch(`${LEGACY_PROD_ORIGIN}/chaos-index.json`));
  if (!assetRes.ok) throw new Error(`Unable to load chaos-index.json (${assetRes.status})`);
  const parsed = await assetRes.json();
  if (Array.isArray(parsed)) return parsed;
  cachedIndex = parsed;
  return cachedIndex;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin, env);

    if (url.pathname === '/autobot-index.json') {
      if (env?.ASSETS) return env.ASSETS.fetch(request);
      return Response.redirect(`${url.origin}/chaos-index.json`, 301);
    }

    if (url.pathname === '/api/llm-proxy') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers });
      }
      if (request.method !== 'POST') {
        return jsonApiResponse({ error: 'Method Not Allowed' }, 405, headers);
      }
      if (!isOriginAllowed(origin, env)) {
        return jsonApiResponse({ error: 'Forbidden Origin' }, 403, headers);
      }

      const clientIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
      if (!checkRateLimit(clientIp)) {
        return jsonApiResponse({ error: 'Rate limit exceeded. Try again in 60 seconds.' }, 429, headers);
      }

      const bearerMatch = (request.headers.get('Authorization') || '').trim().match(/^Bearer\s+(\S+)$/i);
      const userKey = bearerMatch ? bearerMatch[1].trim() : '';
      if (!userKey) {
        return jsonApiResponse({ error: 'Missing user session API key in Authorization Bearer header.' }, 401, headers);
      }

      let rawBody;
      try {
        rawBody = await request.json();
      } catch {
        return jsonApiResponse({ error: 'Malformed JSON body.' }, 400, headers);
      }

      const validated = validateLlmProxyRequest(rawBody);
      if (!validated.ok) {
        return jsonApiResponse({ error: validated.error }, validated.status, headers);
      }

      const turnstileOk = await verifyTurnstile(validated.value.turnstileToken, clientIp, env?.TURNSTILE_SECRET_KEY);
      if (!turnstileOk) {
        return jsonApiResponse({ error: 'Turnstile verification failed.' }, 403, headers);
      }

      const { provider, action } = validated.value;

      if (action === 'models') {
        const upstream = await fetchProviderModels(provider, userKey);
        if (!upstream.ok) {
          const errJson = await upstream.json().catch(() => null);
          const rawMsg = errJson?.error?.message || `Upstream ${provider} HTTP ${upstream.status}`;
          const status =
            upstream.status === 401 || upstream.status === 403 || upstream.status === 429 ? upstream.status : 502;
          return jsonApiResponse({ error: scrubSecret(rawMsg, userKey) }, status, headers);
        }
        const models = filterAndRankProviderModels(provider, await upstream.json());
        return jsonApiResponse({ provider, models }, 200, headers);
      }

      const indexData = await loadIndex(request.url, env);
      const chunks = Array.isArray(indexData) ? indexData : indexData.chunks || [];
      const sources = retrieveChaosEvidence(chunks, validated.value);
      const { model, body } = buildProviderChatPayload({
        provider,
        modelId: validated.value.modelId,
        request: validated.value,
        sources,
      });

      let upstream = await fetchProviderChatStream(provider, userKey, body);
      if (provider === 'openai' && upstream.status === 400) {
        const errText = await upstream.clone().text().catch(() => '');
        if (/max_completion_tokens/i.test(errText)) {
          await upstream.body?.cancel();
          const legacy = buildProviderChatPayload({
            provider,
            modelId: validated.value.modelId,
            request: validated.value,
            sources,
            useLegacyMaxTokens: true,
          });
          upstream = await fetchProviderChatStream(provider, userKey, legacy.body);
        }
      }

      if (!upstream.ok || !upstream.body) {
        const errJson = await upstream.json().catch(() => null);
        const rawMsg = errJson?.error?.message || `Upstream ${provider} HTTP ${upstream.status}`;
        const status =
          upstream.status === 400 || upstream.status === 401 || upstream.status === 403 || upstream.status === 429
            ? upstream.status
            : 502;
        return jsonApiResponse({ error: scrubSecret(rawMsg, userKey) }, status, headers);
      }

      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      let fullAnswer = '';
      let sseBuffer = '';

      const processLine = (line, controller) => {
        if (!line.startsWith('data:')) return;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') return;
        try {
          const parsed = JSON.parse(jsonStr);
          const { visibleText, sawThought, errorMessage } = extractProviderStreamDelta(provider, parsed);
          if (errorMessage) {
            controller.enqueue(
              encoder.encode(`event: error\ndata: ${JSON.stringify({ error: scrubSecret(errorMessage, userKey) })}\n\n`),
            );
            return;
          }
          if (sawThought && !visibleText) {
            controller.enqueue(encoder.encode('event: status\ndata: {"phase":"reasoning"}\n\n'));
          }
          if (visibleText) {
            fullAnswer += visibleText;
            controller.enqueue(encoder.encode(`event: delta\ndata: ${JSON.stringify({ text: visibleText })}\n\n`));
          }
        } catch {
          // Ignore keepalive comments and non-JSON SSE control frames
        }
      };

      const stream = new TransformStream({
        start(controller) {
          const publicSources = sources.map(({ text, ...meta }) => ({ ...meta, excerpt: text.slice(0, 220) }));
          controller.enqueue(
            encoder.encode(`event: sources\ndata: ${JSON.stringify({ provider, model, sources: publicSources })}\n\n`),
          );
        },
        transform(chunk, controller) {
          sseBuffer += decoder.decode(chunk, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() || '';
          for (const line of lines) processLine(line.trim(), controller);
        },
        flush(controller) {
          sseBuffer += decoder.decode();
          if (sseBuffer.trim()) processLine(sseBuffer.trim(), controller);
          const validRefs = new Set(sources.map((s) => s.ref));
          const citedRefs = Array.from(new Set(fullAnswer.match(/S\d+/g) || [])).filter((r) => validRefs.has(r));
          controller.enqueue(
            encoder.encode(
              `event: done\ndata: ${JSON.stringify({ provider, model, citedRefs, grounded: sources.length > 0 })}\n\n`,
            ),
          );
        },
      });

      upstream.body.pipeTo(stream.writable).catch(() => {});
      return new Response(stream.readable, {
        status: 200,
        headers: {
          ...headers,
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
        },
      });
    }

    if (url.pathname === '/api/chaos-chat' || url.pathname === '/api/gemini-proxy') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers });
      }
      if (request.method !== 'POST') {
        return jsonApiResponse({ error: 'Method Not Allowed' }, 405, headers);
      }

      if (!isOriginAllowed(origin, env)) {
        return jsonApiResponse({ error: 'Forbidden Origin' }, 403, headers);
      }

      const clientIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
      if (!checkRateLimit(clientIp)) {
        return jsonApiResponse({ error: 'Rate limit exceeded. Try again in 60 seconds.' }, 429, headers);
      }

      let rawBody;
      try {
        rawBody = await request.json();
      } catch {
        return jsonApiResponse({ error: 'Malformed JSON body.' }, 400, headers);
      }

      const validated = validateChaosRequest(rawBody);
      if (!validated.ok) {
        return jsonApiResponse({ error: validated.error }, validated.status, headers);
      }

      const turnstileOk = await verifyTurnstile(validated.value.turnstileToken, clientIp, env?.TURNSTILE_SECRET_KEY);
      if (!turnstileOk) {
        return jsonApiResponse({ error: 'Turnstile verification failed.' }, 403, headers);
      }

      const bearerAuth = (request.headers.get('Authorization') || '').trim();
      const userProject = (request.headers.get('X-Goog-User-Project') || '').trim();
      const hasBearer = /^Bearer\s+\S+$/i.test(bearerAuth);
      const useUserProjectBearer = hasBearer && Boolean(userProject);

      if (!hasBearer) {
        return jsonApiResponse({ error: 'Sign in with Google or supply a Google OAuth Bearer token.' }, 401, headers);
      }

      if (!useUserProjectBearer) {
        const identity = await verifyGoogleIdentity(bearerAuth);
        if (!identity) {
          return jsonApiResponse({ error: 'Invalid or expired Google sign-in token. Sign in again.' }, 401, headers);
        }
        if (!checkRateLimit(`user:${identity.sub}`)) {
          return jsonApiResponse({ error: 'User rate limit exceeded. Try again in 60 seconds.' }, 429, headers);
        }
      }

      if (!useUserProjectBearer && !env?.GEMINI_API_KEY) {
        return jsonApiResponse({ error: 'GEMINI_API_KEY is not configured.' }, 503, headers);
      }

      const indexData = await loadIndex(request.url, env);
      const chunks = Array.isArray(indexData) ? indexData : indexData.chunks || [];
      const sources = retrieveChaosEvidence(chunks, validated.value);

      const rawBearerToken = bearerAuth.replace(/^Bearer\s+/i, '').trim();
      const scrubAllSecrets = (value) =>
        scrubSecret(scrubSecret(scrubSecret(value, env?.GEMINI_API_KEY), rawBearerToken), bearerAuth);

      const buildUpstreamHeaders = () => {
        const h = { 'Content-Type': 'application/json' };
        if (useUserProjectBearer) {
          h.Authorization = bearerAuth;
          h['x-goog-user-project'] = userProject;
        } else {
          h['x-goog-api-key'] = env.GEMINI_API_KEY;
        }
        return h;
      };

      const callUpstream = async (targetModel, targetBody) => {
        const attemptController = new AbortController();
        const attemptTimer = setTimeout(() => attemptController.abort(new Error('Upstream connect timeout')), GEMINI_ATTEMPT_TIMEOUT_MS);
        try {
          return await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:streamGenerateContent?alt=sse`,
            {
              method: 'POST',
              headers: buildUpstreamHeaders(),
              body: JSON.stringify(targetBody),
              signal: attemptController.signal,
            },
          );
        } finally {
          clearTimeout(attemptTimer);
        }
      };

      const extractScrubbedUpstreamError = async (res) => {
        const rawText = await res.clone().text().catch(() => '');
        let detail = rawText;
        try {
          const parsed = JSON.parse(rawText);
          if (typeof parsed?.error?.message === 'string' && parsed.error.message) {
            detail = parsed.error.message;
          }
        } catch {
          /* plain text or empty */
        }
        return scrubAllSecrets(detail).trim().slice(0, 200);
      };

      let upstream = null;
      let model = SHARED_FREE_TIER_GEMINI_MODELS[0];
      let saw429 = false;
      let lastStatus = 502;
      let lastErrDetail = '';
      const failedAttempts = [];

      for (const candidateModel of SHARED_FREE_TIER_GEMINI_MODELS) {
        let candidate = buildSharedGeminiCandidatePayload({
          modelId: candidateModel,
          request: validated.value,
          sources,
        });

        let res;
        try {
          res = await callUpstream(candidate.model, candidate.body);
        } catch (err) {
          lastStatus = 504;
          lastErrDetail = scrubAllSecrets(err instanceof Error ? err.message : 'Upstream timeout').slice(0, 120);
          failedAttempts.push(`${candidate.model}:timeout`);
          continue;
        }

        if (res.status === 400 && candidate.body.generationConfig?.thinkingConfig) {
          const errText = await res.clone().text().catch(() => '');
          if (/thinkingConfig|thinkingLevel/i.test(errText)) {
            await res.body?.cancel().catch(() => {});
            candidate = buildSharedGeminiCandidatePayload({
              modelId: candidateModel,
              request: validated.value,
              sources,
              stripThinking: true,
            });
            try {
              res = await callUpstream(candidate.model, candidate.body);
            } catch (err) {
              lastStatus = 504;
              lastErrDetail = scrubAllSecrets(err instanceof Error ? err.message : 'Upstream timeout').slice(0, 120);
              failedAttempts.push(`${candidate.model}:timeout`);
              continue;
            }
          }
        }

        if (res.ok && res.body) {
          upstream = res;
          model = candidate.model;
          break;
        }

        lastStatus = res.status || 502;
        if (res.status === 429) saw429 = true;
        const snippet = await extractScrubbedUpstreamError(res);
        if (snippet) lastErrDetail = snippet;
        failedAttempts.push(`${candidate.model}:${lastStatus}`);
        await res.body?.cancel().catch(() => {});

        if (res.status === 401) break;
        if (RETRYABLE_GEMINI_STATUSES.has(res.status)) continue;
        break;
      }

      if (!upstream || !upstream.body) {
        const status = lastStatus === 401 ? 401 : saw429 ? 429 : lastStatus === 403 ? 403 : 502;
        const msg =
          status === 429 && !useUserProjectBearer
            ? SHARED_GEMINI_ALL_LIMITED_MSG
            : `Upstream model HTTP ${lastStatus}${lastErrDetail ? `: ${lastErrDetail}` : ''}`;
        return jsonApiResponse(
          {
            error: msg,
            ...(failedAttempts.length > 0 ? { detail: `${failedAttempts.join(', ')}${lastErrDetail ? ` (${lastErrDetail})` : ''}` } : {}),
          },
          status,
          headers,
        );
      }

      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      let fullAnswer = '';
      let sseBuffer = '';
      let sentErrorEvent = false;

      const processGeminiSseLine = (line, controller) => {
        if (!line.startsWith('data:')) return;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') return;
        try {
          const parsed = JSON.parse(jsonStr);
          if (typeof parsed?.error?.message === 'string' && parsed.error.message) {
            sentErrorEvent = true;
            const safeErr = scrubAllSecrets(parsed.error.message);
            controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ error: safeErr })}\n\n`));
            return;
          }
          const candidate = parsed?.candidates?.[0];
          const { visibleText, sawThought } = extractNonThoughtTextFromCandidate(candidate);
          if (sawThought && !visibleText) {
            controller.enqueue(encoder.encode('event: status\ndata: {"phase":"reasoning"}\n\n'));
          }
          if (visibleText) {
            fullAnswer += visibleText;
            controller.enqueue(encoder.encode(`event: delta\ndata: ${JSON.stringify({ text: visibleText })}\n\n`));
          }
        } catch {
          // Ignore partial non-JSON keepalive comments
        }
      };

      let streamErrored = false;
      const stream = new TransformStream({
        start(controller) {
          const publicSources = sources.map(({ text, ...meta }) => ({ ...meta, excerpt: text.slice(0, 220) }));
          controller.enqueue(
            encoder.encode(`event: sources\ndata: ${JSON.stringify({ model, sources: publicSources })}\n\n`),
          );
        },
        transform(chunk, controller) {
          sseBuffer += decoder.decode(chunk, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() || '';
          for (const line of lines) processGeminiSseLine(line.trim(), controller);
        },
        flush(controller) {
          sseBuffer += decoder.decode();
          if (sseBuffer.trim()) {
            for (const line of sseBuffer.split('\n')) processGeminiSseLine(line.trim(), controller);
          }
          if (streamErrored) {
            controller.enqueue(
              encoder.encode('event: error\ndata: {"error":"Upstream stream interrupted. Please retry."}\n\n'),
            );
            return;
          }
          if (sentErrorEvent) return;
          const validRefs = new Set(sources.map((s) => s.ref));
          const citedRefs = Array.from(new Set(fullAnswer.match(/S\d+/g) || [])).filter((r) => validRefs.has(r));
          controller.enqueue(
            encoder.encode(
              `event: done\ndata: ${JSON.stringify({ model, citedRefs, grounded: sources.length > 0 })}\n\n`,
            ),
          );
        },
      });

      (async () => {
        const reader = upstream.body.getReader();
        const writer = stream.writable.getWriter();
        let readerDone = false;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) {
              readerDone = true;
              break;
            }
            if (value) await writer.write(value);
          }
        } catch {
          streamErrored = true;
        } finally {
          if (!readerDone) {
            await reader.cancel().catch(() => {});
          }
          try {
            await writer.close();
          } catch {
            /* writable already closed */
          }
        }
      })();

      return new Response(stream.readable, {
        status: 200,
        headers: {
          ...headers,
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
        },
      });
    }

    return env?.ASSETS ? env.ASSETS.fetch(request) : new Response('Not Found', { status: 404 });
  },
};
