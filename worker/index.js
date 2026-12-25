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
export const LLMS_LINK_HEADER = '</shaft/llms.txt>; rel="llms-txt", </chaos/llms.txt>; rel="llms-txt"';
export const X_LLMS_TXT_HEADER = 'https://docs.automatest.org/llms.txt';
const SAFE_ROUTE_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;
const ASSET_EXT_RE = /\.(?:css|js|mjs|cjs|map|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|eot|json|xml|txt|md|pdf|mp4|webm|vtt|zip)$/i;
const ALLOWED_PROD_ORIGINS = new Set([
  'https://docs.automatest.org',
  'https://shaft.automatest.org',
  'https://chaos-engine.automatest.org',
  'https://shaft-engine.mohab-mohieeldeen.workers.dev',
  'https://shafthq.github.io',
]);
const RETRYABLE_GEMINI_STATUSES = new Set([400, 403, 404, 408, 429, 500, 502, 503, 504]);
const AUTH_TIMEOUT_MS = 5_000;
const UPSTREAM_TIMEOUT_MS = 12_000;
const GEMINI_ATTEMPT_TIMEOUT_MS = 5_000;
const SHARED_GEMINI_CASCADE_BUDGET_MS = 18_000;
const REQUEST_PRE_STREAM_BUDGET_MS = 20_000;
const FIRST_VISIBLE_DELTA_DEADLINE_MS = 12_000;
const LLM_PROXY_FIRST_DELTA_DEADLINE_MS = 22_000;
const LLM_PROXY_TOTAL_FIRST_DELTA_BUDGET_MS = 34_000;
const STREAM_CHUNK_IDLE_TIMEOUT_MS = 18_000;
const USER_PROJECT_ID_PATTERN = /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/;
const MAX_REQUEST_BODY_BYTES = 262_144;
const SHARED_GEMINI_ALL_LIMITED_MSG =
  'All shared free-tier Gemini models are temporarily busy or rate-limited. Wait 60 seconds and retry, or open Chaos settings (gear icon) to connect your own free Google AI Studio key.';
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const INDEX_CACHE_TTL_MS = 10 * 60_000;
const ipWindows = new Map();
const assetIndexCache = new WeakMap();
let cachedIndex = null;
let cachedIndexFetchedAt = 0;
let inFlightProdIndex = null;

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

async function fetchWithTimeout(url, init = {}, timeoutMs) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(new Error('Upstream connect timeout'));
  }, timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (timedOut) {
      throw new Error('Upstream connect timeout', { cause: err });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function isTimeoutError(err) {
  return Boolean(
    err &&
      (err.name === 'AbortError' ||
        err.name === 'TimeoutError' ||
        err.message === 'Upstream connect timeout' ||
        err.code === 'ETIMEDOUT'),
  );
}

function formatUpstreamErrorDetail(rawText, scrubFn) {
  let detail = rawText;
  try {
    const parsed = JSON.parse(rawText);
    if (typeof parsed?.error?.message === 'string' && parsed.error.message) {
      detail = parsed.error.message;
    }
  } catch {
    /* plain text or empty */
  }
  return scrubFn(detail).trim().slice(0, 200);
}

async function readUpstreamErrorDetail(res, scrubFn) {
  const rawText = await res.clone().text().catch(() => '');
  return formatUpstreamErrorDetail(rawText, scrubFn);
}

function preflightOriginAndRateLimit(request, env, headers) {
  if (request.method === 'OPTIONS') {
    return { response: new Response(null, { status: 204, headers }) };
  }
  if (request.method !== 'POST') {
    return { response: jsonApiResponse({ error: 'Method Not Allowed' }, 405, headers) };
  }
  const origin = request.headers.get('Origin') || '';
  if (!isOriginAllowed(origin, env)) {
    return { response: jsonApiResponse({ error: 'Forbidden Origin' }, 403, headers) };
  }
  const clientIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  if (!checkRateLimit(clientIp)) {
    return { response: jsonApiResponse({ error: 'Rate limit exceeded. Try again in 60 seconds.' }, 429, headers) };
  }
  return { clientIp };
}

async function parseAndValidateJson(request, headers, validator) {
  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader !== null && /^\d+$/.test(contentLengthHeader.trim())) {
    if (Number(contentLengthHeader.trim()) > MAX_REQUEST_BODY_BYTES) {
      await request.body?.cancel().catch(() => {});
      return { response: jsonApiResponse({ error: 'Request body too large.' }, 413, headers) };
    }
  }
  let rawText = '';
  if (request.body) {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let totalBytes = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > MAX_REQUEST_BODY_BYTES) {
          void reader.cancel().catch(() => {});
          return { response: jsonApiResponse({ error: 'Request body too large.' }, 413, headers) };
        }
        rawText += decoder.decode(value, { stream: true });
      }
      rawText += decoder.decode();
    } catch {
      return { response: jsonApiResponse({ error: 'Malformed JSON body.' }, 400, headers) };
    } finally {
      reader.releaseLock();
    }
  }
  let rawBody;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return { response: jsonApiResponse({ error: 'Malformed JSON body.' }, 400, headers) };
  }
  const validated = validator(rawBody);
  if (!validated.ok) {
    return { response: jsonApiResponse({ error: validated.error }, validated.status, headers) };
  }
  return { value: validated.value };
}

async function hashRateLimitKey(raw) {
  const bytes = new TextEncoder().encode(String(raw || ''));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
}

function createSseStreamResponse({ headers, startPayload, sources, processLine, upstreamBody, firstDeltaDeadline = 0 }) {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstreamBody.getReader();
  let fullAnswer = '';
  let sseBuffer = '';
  let sentErrorEvent = false;
  let clientCancelled = false;
  let streamErrored = false;
  let streamIdleTimedOut = false;
  let firstDeltaTimedOut = false;
  let sawVisibleDelta = false;
  let readerDone = false;
  let activeReadTimer = null;
  let firstDeltaTimer = null;

  const clearActiveReadTimer = () => {
    if (activeReadTimer !== null) {
      clearTimeout(activeReadTimer);
      activeReadTimer = null;
    }
  };
  const clearFirstDeltaTimer = () => {
    if (firstDeltaTimer !== null) {
      clearTimeout(firstDeltaTimer);
      firstDeltaTimer = null;
    }
  };

  const helpers = {
    emitError(controller, error) {
      sentErrorEvent = true;
      clearFirstDeltaTimer();
      clearActiveReadTimer();
      if (!readerDone) {
        void reader.cancel().catch(() => {});
      }
      controller.enqueue(encoder.encode(`event: error\ndata: ${JSON.stringify({ error })}\n\n`));
    },
    emitStatus(controller, phase) {
      controller.enqueue(encoder.encode(`event: status\ndata: ${JSON.stringify({ phase })}\n\n`));
    },
    emitDelta(controller, text) {
      if (!sawVisibleDelta && String(text || '').trim().length > 0) {
        sawVisibleDelta = true;
        clearFirstDeltaTimer();
      }
      fullAnswer += text;
      controller.enqueue(encoder.encode(`event: delta\ndata: ${JSON.stringify({ text })}\n\n`));
    },
  };

  const stream = new TransformStream({
    start(controller) {
      const publicSources = sources.map(({ text, ...meta }) => ({ ...meta, excerpt: String(text || '').slice(0, 220) }));
      controller.enqueue(
        encoder.encode(`event: sources\ndata: ${JSON.stringify({ ...startPayload, sources: publicSources })}\n\n`),
      );
    },
    transform(chunk, controller) {
      if (sentErrorEvent || clientCancelled || firstDeltaTimedOut) return;
      sseBuffer += decoder.decode(chunk, { stream: true });
      const lines = sseBuffer.split('\n');
      sseBuffer = lines.pop() || '';
      for (const line of lines) {
        if (sentErrorEvent || clientCancelled || firstDeltaTimedOut) return;
        processLine(line.trim(), controller, helpers);
      }
      if (!sawVisibleDelta && !sentErrorEvent && firstDeltaDeadline > 0 && Date.now() >= firstDeltaDeadline) {
        firstDeltaTimedOut = true;
        helpers.emitError(controller, 'Upstream model timed out before emitting answer text. Please retry.');
      }
    },
    flush(controller) {
      clearFirstDeltaTimer();
      clearActiveReadTimer();
      if (clientCancelled) return;
      sseBuffer += decoder.decode();
      if (!sentErrorEvent && !firstDeltaTimedOut && !streamIdleTimedOut && !streamErrored && sseBuffer.trim()) {
        for (const line of sseBuffer.split('\n')) {
          if (sentErrorEvent || clientCancelled) return;
          processLine(line.trim(), controller, helpers);
        }
      }
      if (sentErrorEvent || clientCancelled) return;
      if (firstDeltaTimedOut) {
        controller.enqueue(
          encoder.encode(
            'event: error\ndata: {"error":"Upstream model timed out before emitting answer text. Please retry."}\n\n',
          ),
        );
        return;
      }
      if (streamIdleTimedOut) {
        controller.enqueue(
          encoder.encode('event: error\ndata: {"error":"Upstream stream timed out waiting for data. Please retry."}\n\n'),
        );
        return;
      }
      if (streamErrored) {
        controller.enqueue(
          encoder.encode('event: error\ndata: {"error":"Upstream stream interrupted. Please retry."}\n\n'),
        );
        return;
      }
      const validRefs = new Set(sources.map((s) => s.ref));
      const citedRefs = Array.from(new Set(Array.from(fullAnswer.matchAll(/\[S(\d+)\]/g), (m) => `S${m[1]}`))).filter(
        (r) => validRefs.has(r),
      );
      controller.enqueue(
        encoder.encode(
          `event: done\ndata: ${JSON.stringify({ ...startPayload, citedRefs, grounded: sources.length > 0 })}\n\n`,
        ),
      );
    },
    cancel() {
      clientCancelled = true;
      clearFirstDeltaTimer();
      clearActiveReadTimer();
      void reader.cancel().catch(() => {});
    },
  });

  (async () => {
    const writer = stream.writable.getWriter();
    void writer.closed.catch(() => {
      clientCancelled = true;
      clearFirstDeltaTimer();
      clearActiveReadTimer();
      void reader.cancel().catch(() => {});
    });
    if (firstDeltaDeadline > 0 && !sawVisibleDelta) {
      const remainingFirstDelta = Math.max(0, firstDeltaDeadline - Date.now());
      firstDeltaTimer = setTimeout(() => {
        firstDeltaTimer = null;
        if (!sawVisibleDelta && !sentErrorEvent && !clientCancelled) {
          firstDeltaTimedOut = true;
          clearActiveReadTimer();
          void reader.cancel().catch(() => {});
        }
      }, remainingFirstDelta);
    }
    const readWithIdleTimeout = () =>
      new Promise((resolve, reject) => {
        activeReadTimer = setTimeout(() => {
          activeReadTimer = null;
          if (!clientCancelled) streamIdleTimedOut = true;
          void reader.cancel().catch(() => {});
          reject(new Error('Upstream stream idle timeout'));
        }, STREAM_CHUNK_IDLE_TIMEOUT_MS);
        reader.read().then(
          (result) => {
            clearActiveReadTimer();
            resolve(result);
          },
          (err) => {
            clearActiveReadTimer();
            reject(err);
          },
        );
      });
    try {
      while (!sentErrorEvent && !clientCancelled && !firstDeltaTimedOut) {
        const { value, done } = await readWithIdleTimeout();
        if (done) {
          readerDone = true;
          break;
        }
        if (sentErrorEvent || clientCancelled || firstDeltaTimedOut) break;
        if (value) {
          try {
            await writer.write(value);
          } catch {
            clientCancelled = true;
            break;
          }
        }
      }
    } catch {
      if (!clientCancelled && !streamIdleTimedOut && !firstDeltaTimedOut) streamErrored = true;
    } finally {
      clearFirstDeltaTimer();
      clearActiveReadTimer();
      if (!readerDone) {
        void reader.cancel().catch(() => {});
      }
      if (!clientCancelled) {
        try {
          await writer.close();
        } catch {
          /* writable already closed */
        }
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
      return fetchWithTimeout('https://api.openai.com/v1/models', { method: 'GET', headers }, UPSTREAM_TIMEOUT_MS);
    case 'claude':
      return fetchWithTimeout(
        'https://api.anthropic.com/v1/models?limit=100',
        { method: 'GET', headers },
        UPSTREAM_TIMEOUT_MS,
      );
    case 'grok':
      return fetchWithTimeout('https://api.x.ai/v1/models', { method: 'GET', headers }, UPSTREAM_TIMEOUT_MS);
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}

function fetchProviderChatStream(provider, userKey, bodyObj, timeoutMs = UPSTREAM_TIMEOUT_MS) {
  const headers = buildStatelessProviderHeaders(provider, userKey, true);
  const body = JSON.stringify(bodyObj);
  switch (provider) {
    case 'openai':
      return fetchWithTimeout(
        'https://api.openai.com/v1/chat/completions',
        { method: 'POST', headers, body },
        timeoutMs,
      );
    case 'claude':
      return fetchWithTimeout(
        'https://api.anthropic.com/v1/messages',
        { method: 'POST', headers, body },
        timeoutMs,
      );
    case 'grok':
      return fetchWithTimeout(
        'https://api.x.ai/v1/chat/completions',
        { method: 'POST', headers, body },
        timeoutMs,
      );
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}

function getAllowedOAuthClientIds(env) {
  return new Set(
    String(env?.GOOGLE_OAUTH_CLIENT_ID || '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
  );
}

export function parseTokenInfoExpiresIn(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  if (typeof raw === 'string' && !raw.trim()) return null;
  const expiresIn = Number(raw);
  return Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : null;
}

export async function verifyGoogleIdentity(bearerAuth, env) {
  const rawToken = String(bearerAuth || '').replace(/^Bearer\s+/i, '').trim();
  if (!rawToken) return null;
  const rawClientIdConfig = String(env?.GOOGLE_OAUTH_CLIENT_ID || '');
  const allowedClientIds = getAllowedOAuthClientIds(env);
  const requireAudience = env?.REQUIRE_OAUTH_AUDIENCE === 'true' && env?.ENVIRONMENT !== 'development';
  if (rawClientIdConfig.length > 0 && allowedClientIds.size === 0) return null;
  if (allowedClientIds.size === 0 && requireAudience) return null;
  try {
    if (allowedClientIds.size > 0) {
      const tokenInfoRes = await fetchWithTimeout(
        'https://oauth2.googleapis.com/tokeninfo',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ access_token: rawToken }),
        },
        AUTH_TIMEOUT_MS,
      );
      if (!tokenInfoRes.ok) {
        await tokenInfoRes.body?.cancel().catch(() => {});
        return null;
      }
      const tokenInfo = await tokenInfoRes.json().catch(() => null);
      if (!tokenInfo || typeof tokenInfo !== 'object') return null;
      if (tokenInfo.expires_in !== undefined) {
        if (parseTokenInfoExpiresIn(tokenInfo.expires_in) === null) return null;
      } else if (requireAudience) {
        return null;
      }
      const aud = typeof tokenInfo.aud === 'string' ? tokenInfo.aud.trim() : '';
      const azp = typeof tokenInfo.azp === 'string' ? tokenInfo.azp.trim() : '';
      if (tokenInfo.aud !== undefined && !aud) return null;
      if (tokenInfo.azp !== undefined && !azp) return null;
      if (!aud && !azp) return null;
      if (aud && !allowedClientIds.has(aud)) return null;
      if (azp && !allowedClientIds.has(azp)) return null;
      const tokenSub = typeof tokenInfo.sub === 'string' ? tokenInfo.sub.trim() : '';
      if (tokenSub) {
        return {
          sub: tokenSub,
          email: typeof tokenInfo.email === 'string' ? tokenInfo.email : '',
        };
      }
    }

    const res = await fetchWithTimeout(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        method: 'GET',
        headers: { Authorization: bearerAuth },
      },
      AUTH_TIMEOUT_MS,
    );
    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      return null;
    }
    const info = await res.json().catch(() => null);
    const sub = typeof info?.sub === 'string' ? info.sub.trim() : '';
    return sub ? { sub, email: typeof info.email === 'string' ? info.email : '' } : null;
  } catch {
    return null;
  }
}

async function verifyTurnstile(token, ip, secret) {
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetchWithTimeout(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ secret, response: token, remoteip: ip || '' }),
      },
      AUTH_TIMEOUT_MS,
    );
    if (!res.ok) {
      await res.body?.cancel().catch(() => {});
      return false;
    }
    const data = await res.json().catch(() => null);
    return Boolean(data?.success);
  } catch {
    return false;
  }
}

async function fetchIndexJson(requestUrl, env) {
  const origin = new URL(requestUrl).origin;
  const assetRes = env?.ASSETS
    ? await env.ASSETS.fetch(new Request(`${origin}/chaos-index.json`))
    : await fetchWithTimeout(`${ALLOWED_PROD_ORIGIN}/chaos-index.json`, {}, UPSTREAM_TIMEOUT_MS)
        .then((r) => {
          if (r.ok) return r;
          void r.body?.cancel().catch(() => {});
          return fetchWithTimeout(`${LEGACY_PROD_ORIGIN}/chaos-index.json`, {}, UPSTREAM_TIMEOUT_MS);
        })
        .catch(() => fetchWithTimeout(`${LEGACY_PROD_ORIGIN}/chaos-index.json`, {}, UPSTREAM_TIMEOUT_MS));
  if (!assetRes.ok) {
    await assetRes.body?.cancel().catch(() => {});
    throw new Error(`Unable to load chaos-index.json (${assetRes.status})`);
  }
  const parsed = await assetRes.json();
  if (!Array.isArray(parsed) && !Array.isArray(parsed?.chunks)) {
    throw new Error('Invalid chaos-index.json payload');
  }
  return parsed;
}

async function loadIndex(requestUrl, env) {
  if (env?.ASSETS && typeof env.ASSETS === 'object') {
    let pending = assetIndexCache.get(env.ASSETS);
    if (!pending) {
      pending = fetchIndexJson(requestUrl, env).catch((err) => {
        assetIndexCache.delete(env.ASSETS);
        throw err;
      });
      assetIndexCache.set(env.ASSETS, pending);
    }
    return pending;
  }
  if (cachedIndex && Date.now() - cachedIndexFetchedAt < INDEX_CACHE_TTL_MS) {
    return cachedIndex;
  }
  if (!inFlightProdIndex) {
    inFlightProdIndex = fetchIndexJson(requestUrl, env)
      .then((parsed) => {
        if (!Array.isArray(parsed)) {
          cachedIndex = parsed;
          cachedIndexFetchedAt = Date.now();
        }
        return parsed;
      })
      .catch((err) => {
        if (cachedIndex) return cachedIndex;
        throw err;
      })
      .finally(() => {
        inFlightProdIndex = null;
      });
  }
  return inFlightProdIndex;
}

const MAX_ACCEPT_HEADER_LEN = 4096;
const RFC9110_QVALUE_RE = /^(?:0(?:\.[0-9]{1,3})?|1(?:\.0{1,3})?)$/;

export function prefersMarkdownAccept(acceptHeader) {
  const raw = String(acceptHeader || '').trim();
  if (!raw || raw.length > MAX_ACCEPT_HEADER_LEN) return false;
  let markdownQ = -1;
  let htmlQ = -1;
  let textWildcardQ = -1;
  let anyWildcardQ = -1;
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const segments = trimmed.split(';').map((s) => s.trim());
    const mediaType = segments[0].toLowerCase();
    let q = 1;
    let invalidQ = false;
    for (let i = 1; i < segments.length; i += 1) {
      const m = segments[i].match(/^q\s*=\s*(.*)$/i);
      if (m) {
        const val = m[1].trim();
        if (!RFC9110_QVALUE_RE.test(val)) {
          invalidQ = true;
          q = 0;
          break;
        }
        q = Number(val);
      }
    }
    if (invalidQ) continue;
    if (mediaType === 'text/markdown' || mediaType === 'text/x-markdown') {
      if (q > markdownQ) markdownQ = q;
    } else if (mediaType === 'text/html' || mediaType === 'application/xhtml+xml') {
      if (q > htmlQ) htmlQ = q;
    } else if (mediaType === 'text/*') {
      if (q > textWildcardQ) textWildcardQ = q;
    } else if (mediaType === '*/*') {
      if (q > anyWildcardQ) anyWildcardQ = q;
    }
  }
  const effectiveHtmlQ = htmlQ >= 0 ? htmlQ : (textWildcardQ >= 0 ? textWildcardQ : anyWildcardQ);
  return markdownQ > 0 && markdownQ >= effectiveHtmlQ;
}

export function resolveMarkdownMirrorPath(pathname) {
  const raw = String(pathname || '');
  if (!raw.startsWith('/') || raw.includes('\\') || raw.includes('\0') || ASSET_EXT_RE.test(raw)) {
    return null;
  }
  const normalized = raw.replace(/\/+$/, '');
  if (
    normalized !== '/chaos' &&
    !normalized.startsWith('/chaos/') &&
    normalized !== '/shaft' &&
    !normalized.startsWith('/shaft/') &&
    normalized !== '/docs/maintainers' &&
    !normalized.startsWith('/docs/maintainers/')
  ) {
    return null;
  }
  const segments = normalized.slice(1).split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..' || !SAFE_ROUTE_SEGMENT_RE.test(seg)) {
      return null;
    }
  }
  return `/md/${segments.join('/')}.md`;
}

function appendVaryHeader(headers, token) {
  const existing = headers.get('Vary') || '';
  const tokens = existing
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!tokens.some((t) => t.toLowerCase() === token.toLowerCase())) {
    tokens.push(token);
  }
  headers.set('Vary', tokens.join(', '));
}

function withLlmsDiscoveryHeaders(response, { isMarkdown = false } = {}) {
  const outHeaders = new Headers(response.headers);
  outHeaders.set('Link', LLMS_LINK_HEADER);
  outHeaders.set('X-Llms-Txt', X_LLMS_TXT_HEADER);
  appendVaryHeader(outHeaders, 'Accept');
  if (isMarkdown) {
    outHeaders.set('Content-Type', 'text/markdown; charset=utf-8');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: outHeaders,
  });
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
      const requestStartedAt = Date.now();
      const preflight = preflightOriginAndRateLimit(request, env, headers);
      if (preflight.response) return preflight.response;
      const { clientIp } = preflight;

      const bearerMatch = (request.headers.get('Authorization') || '').trim().match(/^Bearer\s+(\S+)$/i);
      const userKey = bearerMatch ? bearerMatch[1].trim() : '';
      if (!userKey) {
        return jsonApiResponse({ error: 'Missing user session API key in Authorization Bearer header.' }, 401, headers);
      }

      const parsed = await parseAndValidateJson(request, headers, validateLlmProxyRequest);
      if (parsed.response) return parsed.response;
      const reqValue = parsed.value;

      const turnstileOk = await verifyTurnstile(reqValue.turnstileToken, clientIp, env?.TURNSTILE_SECRET_KEY);
      if (!turnstileOk) {
        return jsonApiResponse({ error: 'Turnstile verification failed.' }, 403, headers);
      }

      const { provider, action } = reqValue;
      const scrubUserKey = (s) => scrubSecret(s, userKey);
      const upstreamFailureResponse = (err) => {
        const timeout = isTimeoutError(err);
        const rawMsg =
          err instanceof Error && err.message ? err.message : timeout ? 'Upstream timeout' : 'Upstream request failed';
        return jsonApiResponse({ error: scrubUserKey(rawMsg).slice(0, 200) }, timeout ? 504 : 502, headers);
      };

      if (action === 'models') {
        let upstream;
        try {
          upstream = await fetchProviderModels(provider, userKey);
        } catch (err) {
          return upstreamFailureResponse(err);
        }
        if (!upstream.ok) {
          const detail = await readUpstreamErrorDetail(upstream, scrubUserKey);
          await upstream.body?.cancel().catch(() => {});
          const status =
            upstream.status === 401 || upstream.status === 403 || upstream.status === 429 ? upstream.status : 502;
          return jsonApiResponse({ error: detail || `Upstream ${provider} HTTP ${upstream.status}` }, status, headers);
        }
        let modelsPayload;
        try {
          modelsPayload = await upstream.json();
        } catch {
          return jsonApiResponse({ error: `Upstream ${provider} returned malformed JSON.` }, 502, headers);
        }
        const models = filterAndRankProviderModels(provider, modelsPayload);
        return jsonApiResponse({ provider, models }, 200, headers);
      }

      let indexData;
      try {
        indexData = await loadIndex(request.url, env);
      } catch {
        return jsonApiResponse({ error: 'Documentation index unavailable.' }, 503, headers);
      }
      const chunks = Array.isArray(indexData) ? indexData : indexData.chunks || [];
      const sources = retrieveChaosEvidence(chunks, reqValue);
      const { model, body } = buildProviderChatPayload({
        provider,
        modelId: reqValue.modelId,
        request: reqValue,
        sources,
      });

      const llmPreStreamDeadline = requestStartedAt + REQUEST_PRE_STREAM_BUDGET_MS;
      let upstream;
      try {
        const remainingMs = llmPreStreamDeadline - Date.now();
        if (remainingMs <= 0) {
          return jsonApiResponse({ error: 'Upstream timeout' }, 504, headers);
        }
        upstream = await fetchProviderChatStream(provider, userKey, body, Math.min(UPSTREAM_TIMEOUT_MS, remainingMs));
        if (provider === 'openai' && upstream.status === 400) {
          const errText = await upstream.clone().text().catch(() => '');
          if (/max_completion_tokens/i.test(errText)) {
            await upstream.body?.cancel().catch(() => {});
            const retryRemainingMs = llmPreStreamDeadline - Date.now();
            if (retryRemainingMs <= 0) {
              return jsonApiResponse({ error: 'Upstream timeout' }, 504, headers);
            }
            const legacy = buildProviderChatPayload({
              provider,
              modelId: reqValue.modelId,
              request: reqValue,
              sources,
              useLegacyMaxTokens: true,
            });
            upstream = await fetchProviderChatStream(
              provider,
              userKey,
              legacy.body,
              Math.min(UPSTREAM_TIMEOUT_MS, retryRemainingMs),
            );
          }
        }
      } catch (err) {
        return upstreamFailureResponse(err);
      }

      if (!upstream.ok || !upstream.body) {
        const detail = await readUpstreamErrorDetail(upstream, scrubUserKey);
        await upstream.body?.cancel().catch(() => {});
        const status =
          upstream.status === 400 || upstream.status === 401 || upstream.status === 403 || upstream.status === 429
            ? upstream.status
            : 502;
        return jsonApiResponse({ error: detail || `Upstream ${provider} HTTP ${upstream.status}` }, status, headers);
      }

      return createSseStreamResponse({
        headers,
        startPayload: { provider, model },
        sources,
        upstreamBody: upstream.body,
        firstDeltaDeadline: Math.min(
          requestStartedAt + LLM_PROXY_TOTAL_FIRST_DELTA_BUDGET_MS,
          Date.now() + LLM_PROXY_FIRST_DELTA_DEADLINE_MS,
        ),
        processLine: (line, controller, { emitError, emitStatus, emitDelta }) => {
          if (!line.startsWith('data:')) return;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') return;
          try {
            const parsedLine = JSON.parse(jsonStr);
            const { visibleText, sawThought, errorMessage } = extractProviderStreamDelta(provider, parsedLine);
            if (errorMessage) {
              emitError(controller, scrubUserKey(errorMessage));
              return;
            }
            if (sawThought && !visibleText) {
              emitStatus(controller, 'reasoning');
            }
            if (visibleText) {
              emitDelta(controller, visibleText);
            }
          } catch {
            // Ignore keepalive comments and non-JSON SSE control frames
          }
        },
      });
    }

    if (url.pathname === '/api/chaos-chat' || url.pathname === '/api/gemini-proxy') {
      const requestStartedAt = Date.now();
      const preflight = preflightOriginAndRateLimit(request, env, headers);
      if (preflight.response) return preflight.response;
      const { clientIp } = preflight;

      const parsed = await parseAndValidateJson(request, headers, validateChaosRequest);
      if (parsed.response) return parsed.response;
      const reqValue = parsed.value;

      const turnstileOk = await verifyTurnstile(reqValue.turnstileToken, clientIp, env?.TURNSTILE_SECRET_KEY);
      if (!turnstileOk) {
        return jsonApiResponse({ error: 'Turnstile verification failed.' }, 403, headers);
      }

      const bearerAuth = (request.headers.get('Authorization') || '').trim();
      const userProject = (request.headers.get('X-Goog-User-Project') || '').trim();
      const hasBearer = /^Bearer\s+\S+$/i.test(bearerAuth);
      const useUserProjectBearer = hasBearer && USER_PROJECT_ID_PATTERN.test(userProject);

      if (!hasBearer) {
        return jsonApiResponse({ error: 'Sign in with Google or supply a Google OAuth Bearer token.' }, 401, headers);
      }

      const rawBearerToken = bearerAuth.replace(/^Bearer\s+/i, '').trim();
      if (!useUserProjectBearer) {
        const identity = await verifyGoogleIdentity(bearerAuth, env);
        if (!identity) {
          return jsonApiResponse({ error: 'Invalid or expired Google sign-in token. Sign in again.' }, 401, headers);
        }
        if (!checkRateLimit(`user:${identity.sub}`)) {
          return jsonApiResponse({ error: 'User rate limit exceeded. Try again in 60 seconds.' }, 429, headers);
        }
      } else {
        const bearerKey = await hashRateLimitKey(rawBearerToken);
        if (!checkRateLimit(`tok:${bearerKey}`)) {
          return jsonApiResponse({ error: 'User rate limit exceeded. Try again in 60 seconds.' }, 429, headers);
        }
      }

      if (!useUserProjectBearer && !env?.GEMINI_API_KEY) {
        return jsonApiResponse({ error: 'GEMINI_API_KEY is not configured.' }, 503, headers);
      }

      let indexData;
      try {
        indexData = await loadIndex(request.url, env);
      } catch {
        return jsonApiResponse({ error: 'Documentation index unavailable.' }, 503, headers);
      }
      const chunks = Array.isArray(indexData) ? indexData : indexData.chunks || [];
      const sources = retrieveChaosEvidence(chunks, reqValue);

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

      const callUpstream = (targetModel, targetBody, timeoutMs = GEMINI_ATTEMPT_TIMEOUT_MS) =>
        fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:streamGenerateContent?alt=sse`,
          {
            method: 'POST',
            headers: buildUpstreamHeaders(),
            body: JSON.stringify(targetBody),
          },
          timeoutMs,
        );

      let upstream = null;
      let model = SHARED_FREE_TIER_GEMINI_MODELS[0];
      let all429 = true;
      let lastStatus = 502;
      let lastErrDetail = '';
      const failedAttempts = [];
      const cascadeDeadline = Math.min(
        requestStartedAt + REQUEST_PRE_STREAM_BUDGET_MS,
        Date.now() + SHARED_GEMINI_CASCADE_BUDGET_MS,
      );

      for (const candidateModel of SHARED_FREE_TIER_GEMINI_MODELS) {
        const remainingMs = cascadeDeadline - Date.now();
        if (remainingMs <= 0) {
          lastStatus = 504;
          all429 = false;
          lastErrDetail = lastErrDetail || 'Cascade budget exceeded';
          failedAttempts.push('budget:exceeded');
          break;
        }
        let candidate = buildSharedGeminiCandidatePayload({
          modelId: candidateModel,
          request: reqValue,
          sources,
        });

        let res;
        try {
          res = await callUpstream(candidate.model, candidate.body, Math.min(GEMINI_ATTEMPT_TIMEOUT_MS, remainingMs));
        } catch (err) {
          const timeout = isTimeoutError(err);
          lastStatus = timeout ? 504 : 502;
          all429 = false;
          lastErrDetail = scrubAllSecrets(
            err instanceof Error ? err.message : timeout ? 'Upstream timeout' : 'Upstream network error',
          ).slice(0, 120);
          failedAttempts.push(`${candidate.model}:${timeout ? 'timeout' : 'network'}`);
          continue;
        }

        let prefetchedErrText = null;
        if (res.status === 400 && candidate.body.generationConfig?.thinkingConfig) {
          prefetchedErrText = await res.clone().text().catch(() => '');
          if (/thinkingConfig|thinkingLevel|thinking is not supported/i.test(prefetchedErrText)) {
            await res.body?.cancel().catch(() => {});
            const retryRemainingMs = cascadeDeadline - Date.now();
            if (retryRemainingMs <= 0) {
              lastStatus = 504;
              all429 = false;
              lastErrDetail = lastErrDetail || 'Cascade budget exceeded';
              failedAttempts.push(`${candidate.model}:400`, 'budget:exceeded');
              break;
            }
            prefetchedErrText = null;
            candidate = buildSharedGeminiCandidatePayload({
              modelId: candidateModel,
              request: reqValue,
              sources,
              stripThinking: true,
            });
            try {
              res = await callUpstream(
                candidate.model,
                candidate.body,
                Math.min(GEMINI_ATTEMPT_TIMEOUT_MS, retryRemainingMs),
              );
            } catch (err) {
              const timeout = isTimeoutError(err);
              lastStatus = timeout ? 504 : 502;
              all429 = false;
              lastErrDetail = scrubAllSecrets(
                err instanceof Error ? err.message : timeout ? 'Upstream timeout' : 'Upstream network error',
              ).slice(0, 120);
              failedAttempts.push(`${candidate.model}:400`, `${candidate.model}:${timeout ? 'timeout' : 'network'}`);
              continue;
            }
          }
        }

        if (res.ok && res.body) {
          upstream = res;
          model = candidate.model;
          break;
        }

        lastStatus = res.ok ? 502 : res.status || 502;
        if (lastStatus !== 429) all429 = false;
        const snippet =
          prefetchedErrText !== null
            ? formatUpstreamErrorDetail(prefetchedErrText, scrubAllSecrets)
            : await readUpstreamErrorDetail(res, scrubAllSecrets);
        if (snippet) lastErrDetail = snippet;
        failedAttempts.push(`${candidate.model}:${lastStatus}`);
        await res.body?.cancel().catch(() => {});

        if (res.status === 401) break;
        if (RETRYABLE_GEMINI_STATUSES.has(res.status)) continue;
        break;
      }

      if (!upstream || !upstream.body) {
        const status =
          lastStatus === 401
            ? 401
            : (!useUserProjectBearer && all429) || (useUserProjectBearer && lastStatus === 429)
              ? 429
              : lastStatus === 403 || lastStatus === 504 || lastStatus === 400
                ? lastStatus
                : 502;
        const msg =
          !useUserProjectBearer && all429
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

      return createSseStreamResponse({
        headers,
        startPayload: { model },
        sources,
        upstreamBody: upstream.body,
        firstDeltaDeadline: Math.min(
          requestStartedAt + REQUEST_PRE_STREAM_BUDGET_MS + FIRST_VISIBLE_DELTA_DEADLINE_MS,
          Date.now() + FIRST_VISIBLE_DELTA_DEADLINE_MS,
        ),
        processLine: (line, controller, { emitError, emitStatus, emitDelta }) => {
          if (!line.startsWith('data:')) return;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') return;
          try {
            const parsedLine = JSON.parse(jsonStr);
            if (typeof parsedLine?.error?.message === 'string' && parsedLine.error.message) {
              emitError(controller, scrubAllSecrets(parsedLine.error.message));
              return;
            }
            const candidate = parsedLine?.candidates?.[0];
            const { visibleText, sawThought } = extractNonThoughtTextFromCandidate(candidate);
            if (sawThought && !visibleText) {
              emitStatus(controller, 'reasoning');
            }
            if (visibleText) {
              emitDelta(controller, visibleText);
            }
          } catch {
            // Ignore partial non-JSON keepalive comments
          }
        },
      });
    }

    if ((request.method === 'GET' || request.method === 'HEAD') && (url.pathname === '/install' || url.pathname === '/install.sh')) {
      if (env?.ASSETS) {
        const instReq = new Request(new URL('/install', url.origin).toString(), { method: request.method, headers: request.headers });
        const instRes = await env.ASSETS.fetch(instReq);
        if (instRes.ok) {
          const h = new Headers(instRes.headers);
          h.set('Content-Type', 'text/plain; charset=utf-8');
          h.set('Cache-Control', 'public, max-age=300');
          h.set('X-Content-Type-Options', 'nosniff');
          return new Response(request.method === 'HEAD' ? null : instRes.body, { status: 200, headers: h });
        }
      }
      return Response.redirect('https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install', 302);
    }

    if (!env?.ASSETS) {
      return new Response('Not Found', { status: 404 });
    }
    if (request.method === 'GET' || request.method === 'HEAD') {
      const mirrorPath = resolveMarkdownMirrorPath(url.pathname);
      if (mirrorPath && prefersMarkdownAccept(request.headers.get('Accept'))) {
        const mdUrl = new URL(mirrorPath, url.origin);
        const mdRes = await env.ASSETS.fetch(
          new Request(mdUrl.toString(), { method: request.method, headers: request.headers }),
        );
        if (mdRes.status === 304) {
          return withLlmsDiscoveryHeaders(mdRes);
        }
        const mdContentType = (mdRes.headers.get('Content-Type') || '').toLowerCase();
        if (mdRes.ok && !mdContentType.includes('text/html')) {
          return withLlmsDiscoveryHeaders(mdRes, { isMarkdown: true });
        }
        await mdRes.body?.cancel().catch(() => {});
      }
      const assetRes = await env.ASSETS.fetch(request);
      const contentType = (assetRes.headers.get('Content-Type') || '').toLowerCase();
      if ((mirrorPath || url.pathname === '/' || url.pathname === '/index.html') && contentType.includes('text/html')) {
        return withLlmsDiscoveryHeaders(assetRes);
      }
      return assetRes;
    }
    return env.ASSETS.fetch(request);
  },
};
