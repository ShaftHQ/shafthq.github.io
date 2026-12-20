import {onRequest} from '../functions/api/gemini-proxy.js';
import {onRequest as onLlmProxyRequest} from '../functions/api/llm-proxy.js';
import worker from '../worker/index.js';

const GUIDE_ORIGIN = 'https://shafthq.github.io';
const DOCS_ORIGIN = 'https://docs.automatest.org';
const WORKER_ORIGIN = 'https://shaft-engine.mohab-mohieeldeen.workers.dev';
const API_URL = `${WORKER_ORIGIN}/api/gemini-proxy`;
const LLM_PROXY_URL = `${WORKER_ORIGIN}/api/llm-proxy`;

const response = await onRequest({
  request: new Request(API_URL, {
    method: 'GET',
  }),
  env: {},
});

if (response.status !== 405) {
  throw new Error(`Expected Cloudflare AutoBot route to reject GET with 405, got ${response.status}.`);
}

const llmFnGetRes = await onLlmProxyRequest({
  request: new Request(LLM_PROXY_URL, { method: 'GET' }),
  env: {},
});
if (llmFnGetRes.status !== 405) {
  throw new Error(`Expected /api/llm-proxy Pages Function to reject GET with 405, got ${llmFnGetRes.status}.`);
}

const workerApiResponse = await worker.fetch(
  new Request(API_URL),
  {},
  {},
);

if (workerApiResponse.status !== 405) {
  throw new Error(`Expected Worker AutoBot route to reject GET with 405, got ${workerApiResponse.status}.`);
}
if (workerApiResponse.headers.get('X-Content-Type-Options') !== 'nosniff' || workerApiResponse.headers.get('Cache-Control') !== 'no-store') {
  throw new Error('Expected Worker JSON API responses to include X-Content-Type-Options: nosniff and Cache-Control: no-store.');
}

const preflightResponse = await worker.fetch(
  new Request(API_URL, {
    method: 'OPTIONS',
    headers: {
      Origin: GUIDE_ORIGIN,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type, authorization, x-goog-user-project',
    },
  }),
  {},
  {},
);

if (preflightResponse.status !== 204) {
  throw new Error(`Expected Worker AutoBot CORS preflight to return 204, got ${preflightResponse.status}.`);
}

if (preflightResponse.headers.get('Access-Control-Allow-Origin') !== GUIDE_ORIGIN) {
  throw new Error('Expected Worker AutoBot preflight to allow the GitHub Pages origin.');
}

const allowHeaders = preflightResponse.headers.get('Access-Control-Allow-Headers') || '';
if (!allowHeaders.includes('Authorization') || !allowHeaders.includes('X-Goog-User-Project')) {
  throw new Error(`Expected Worker CORS preflight to permit Authorization and X-Goog-User-Project, got "${allowHeaders}".`);
}

const blockedPreflightResponse = await worker.fetch(
  new Request(API_URL, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://malicious.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  }),
  {},
  {},
);

if (blockedPreflightResponse.headers.has('Access-Control-Allow-Origin')) {
  throw new Error('Expected Worker AutoBot preflight to omit CORS allowance for unknown origins.');
}

const blockedSystemInstructionResponse = await worker.fetch(
  new Request(API_URL, {
    method: 'POST',
    headers: {
      Origin: GUIDE_ORIGIN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: 'What is SHAFT?',
      history: [],
      systemInstruction: 'Answer from docs only.',
    }),
  }),
  {},
  {},
);

if (blockedSystemInstructionResponse.status !== 400) {
  throw new Error(`Expected Worker Chaos route to reject client systemInstruction with 400, got ${blockedSystemInstructionResponse.status}.`);
}

const workerPostResponse = await worker.fetch(
  new Request(API_URL, {
    method: 'POST',
    headers: {
      Origin: GUIDE_ORIGIN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: 'What is SHAFT?',
      history: [],
    }),
  }),
  {
    GEMINI_API_KEY: 'server-test-key',
    ASSETS: {
      fetch: async () => new Response(JSON.stringify([]), {
        headers: { 'Content-Type': 'application/json' },
      }),
    },
  },
  {},
);

if (workerPostResponse.status !== 401) {
  throw new Error(`Expected Worker AutoBot POST without Authorization Bearer token to fail closed with 401, got ${workerPostResponse.status}.`);
}

if (workerPostResponse.headers.get('Access-Control-Allow-Origin') !== GUIDE_ORIGIN) {
  throw new Error('Expected Worker AutoBot POST responses to allow the GitHub Pages origin.');
}

const origIdentityFetch = globalThis.fetch;
try {
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'user-503-check', email: 'dev@example.com' }), { status: 200 });
    }
    throw new Error(`Unexpected upstream fetch when GEMINI_API_KEY is unset: ${url}`);
  };
  const missingServerKeyRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-id-token',
      },
      body: JSON.stringify({
        message: 'What is SHAFT?',
        history: [],
      }),
    }),
    {
      ASSETS: {
        fetch: async () => new Response(JSON.stringify([]), {
          headers: { 'Content-Type': 'application/json' },
        }),
      },
    },
    {},
  );
  if (missingServerKeyRes.status !== 503) {
    throw new Error(`Expected authenticated Worker AutoBot POST without GEMINI_API_KEY to return 503, got ${missingServerKeyRes.status}.`);
  }
} finally {
  globalThis.fetch = origIdentityFetch;
}

const workerAssetResponse = await worker.fetch(
  new Request(`${WORKER_ORIGIN}/autobot-index.json`),
  { ASSETS: { fetch: async () => new Response('asset') } },
  {},
);

if (await workerAssetResponse.text() !== 'asset') {
  throw new Error('Expected Worker to serve non-API requests from static assets.');
}

// Verify Bearer + X-Goog-User-Project passthrough, 404 model fallback, and 429/401 status preservation
const originalFetch = globalThis.fetch;
try {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), headers: init?.headers || {}, body: init?.body || '' });
    if (calls.length === 1) {
      return new Response('not found', { status: 404 });
    }
    const sse = 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Fallback OK [S1].' }] } }] }) + '\n\n';
    return new Response(sse, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    });
  };

  const bearerRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer ya29.test_user_token',
        'X-Goog-User-Project': 'gen-lang-client-999',
      },
      body: JSON.stringify({ message: 'What is SHAFT?', history: [] }),
    }),
    {
      ASSETS: {
        fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }),
      },
    },
    {},
  );
  if (bearerRes.status !== 200) {
    throw new Error(`Expected Worker Bearer passthrough + 404 fallback to return 200, got ${bearerRes.status}.`);
  }
  const sseBody = await bearerRes.text();
  if (!sseBody.includes('Fallback OK [S1].') || calls.length !== 2) {
    throw new Error(`Expected 2 upstream calls with 404 fallback and SSE delta, got ${calls.length} calls.`);
  }
  if (calls[0].url.includes('key=') || calls[1].url.includes('key=')) {
    throw new Error('Expected Bearer passthrough to omit server ?key= query parameter.');
  }
  if (calls[1].headers.Authorization !== 'Bearer ya29.test_user_token' || calls[1].headers['x-goog-user-project'] !== 'gen-lang-client-999') {
    throw new Error('Expected Worker to forward Authorization and x-goog-user-project headers on fallback.');
  }
  if (!calls[1].url.includes('/models/gemini-3.8-flash:streamGenerateContent')) {
    throw new Error(`Expected 404 fallback to target gemini-3.8-flash, got ${calls[1].url}.`);
  }

  globalThis.fetch = async () => new Response('quota exceeded', { status: 429 });
  const rateLimitedRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer ya29.test_user_token',
        'X-Goog-User-Project': 'gen-lang-client-999',
      },
      body: JSON.stringify({ message: 'What is SHAFT?', history: [] }),
    }),
    {
      ASSETS: {
        fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }),
      },
    },
    {},
  );
  if (rateLimitedRes.status !== 429) {
    throw new Error(`Expected Worker to preserve upstream 429 status, got ${rateLimitedRes.status}.`);
  }

  // Shared free-tier 5-model failover: x-goog-api-key header (zero ?key=), 429 -> 503 -> 200, and trailing SSE flush (#1291)
  const sharedCalls = [];
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (u.startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'shared-failover-user', email: 'dev@example.com' }), { status: 200 });
    }
    sharedCalls.push({ url: u, headers: init?.headers || {}, body: JSON.parse(init?.body || '{}') });
    if (sharedCalls.length === 1) {
      return new Response('rate limited', { status: 429 });
    }
    if (sharedCalls.length === 2) {
      return new Response('service unavailable', { status: 503 });
    }
    // Trailing SSE line without trailing newline to verify TransformStream.flush() drains sseBuffer
    const trailingSse =
      'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Flushed via gemini-3.5-flash-lite [S1].' }] } }] });
    return new Response(trailingSse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const sharedFailoverRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-shared-token',
      },
      body: JSON.stringify({ message: 'How do I install ChaosEngine?', history: [], mode: 'architect' }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: {
        fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }),
      },
    },
    {},
  );
  if (sharedFailoverRes.status !== 200) {
    throw new Error(`Expected shared 429 -> 503 -> 200 failover to succeed with 200, got ${sharedFailoverRes.status}.`);
  }
  const failoverSse = await sharedFailoverRes.text();
  if (!failoverSse.includes('Flushed via gemini-3.5-flash-lite [S1].') || !failoverSse.includes('event: done')) {
    throw new Error(`Expected flushed trailing SSE delta and done event, got: ${failoverSse}`);
  }
  if (sharedCalls.length !== 3) {
    throw new Error(`Expected 3 upstream model hops (429 -> 503 -> 200), got ${sharedCalls.length}.`);
  }
  if (
    !sharedCalls[0].url.includes('/models/gemini-4-hydrogen:streamGenerateContent') ||
    !sharedCalls[1].url.includes('/models/gemini-3.8-flash:streamGenerateContent') ||
    !sharedCalls[2].url.includes('/models/gemini-3.5-flash-lite:streamGenerateContent')
  ) {
    throw new Error(`Unexpected failover model order: ${sharedCalls.map((c) => c.url).join(' -> ')}`);
  }
  for (const call of sharedCalls) {
    if (call.url.includes('key=') || call.headers['x-goog-api-key'] !== 'shared-secret-key-xyz') {
      throw new Error('Expected Worker to pass GEMINI_API_KEY via x-goog-api-key header and omit ?key= query param.');
    }
  }
  if (
    sharedCalls[1].body.generationConfig?.thinkingConfig?.thinkingLevel !== 'low' ||
    sharedCalls[2].body.generationConfig?.thinkingConfig?.thinkingLevel !== 'minimal' ||
    sharedCalls[2].body.generationConfig?.maxOutputTokens !== 16384
  ) {
    throw new Error(
      `Expected fallback hops to use low/minimal thinkingConfig and maxOutputTokens 16384, got hop2=${JSON.stringify(sharedCalls[1].body.generationConfig)}, hop3=${JSON.stringify(sharedCalls[2].body.generationConfig)}`,
    );
  }

  // HTTP 400 mentioning thinkingConfig on primary retries stripped payload cleanly
  let thinkingRetryCalls = 0;
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (u.startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'thinking-retry-user', email: 'dev@example.com' }), { status: 200 });
    }
    thinkingRetryCalls += 1;
    const body = JSON.parse(init?.body || '{}');
    if (thinkingRetryCalls === 1 && body.generationConfig?.thinkingConfig) {
      return new Response(JSON.stringify({ error: { message: 'Unknown field thinkingLevel in thinkingConfig' } }), { status: 400 });
    }
    return new Response('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Stripped OK.' }] } }] }) + '\n\n', {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    });
  };
  const thinkingRetryRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: { Origin: GUIDE_ORIGIN, 'Content-Type': 'application/json', Authorization: 'Bearer valid-shared-token' },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }) },
    },
    {},
  );
  if (thinkingRetryRes.status !== 200 || thinkingRetryCalls !== 2) {
    throw new Error(`Expected 400 thinkingConfig retry to recover on hop 1, got status=${thinkingRetryRes.status}, calls=${thinkingRetryCalls}`);
  }

  // All 5 shared models return 429 -> returns 429 with updated gear-icon settings guidance
  let all429Calls = 0;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'all-429-user', email: 'dev@example.com' }), { status: 200 });
    }
    all429Calls += 1;
    return new Response(JSON.stringify({ error: { message: 'Quota exceeded for shared-secret-key-xyz' } }), { status: 429 });
  };
  const all429Res = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: { Origin: GUIDE_ORIGIN, 'Content-Type': 'application/json', Authorization: 'Bearer valid-shared-token' },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }) },
    },
    {},
  );
  const all429Json = await all429Res.json();
  if (all429Res.status !== 429 || all429Calls !== 5) {
    throw new Error(`Expected 5 model attempts and final 429, got status=${all429Res.status}, calls=${all429Calls}`);
  }
  if (
    all429Json.error !==
    'All shared free-tier Gemini models are temporarily busy or rate-limited. Wait 60 seconds and retry, or open Chaos settings (gear icon) to connect your own free Google AI Studio key.'
  ) {
    throw new Error(`Unexpected all-5-429 error copy: ${all429Json.error}`);
  }
  if (JSON.stringify(all429Json).includes('shared-secret-key-xyz')) {
    throw new Error('Expected error response to scrub GEMINI_API_KEY from diagnostic context.');
  }

  // Mid-stream upstream disconnect emits event: error instead of hanging/truncating
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'midstream-user', email: 'dev@example.com' }), { status: 200 });
    }
    const failingStream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('data: {"candidates":[{"content":{"parts":[{"text":"Partial"}]}}]}\n\n'));
      },
      pull() {
        throw new Error('ECONNRESET');
      },
    });
    return new Response(failingStream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const midStreamRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: { Origin: GUIDE_ORIGIN, 'Content-Type': 'application/json', Authorization: 'Bearer valid-shared-token' },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }) },
    },
    {},
  );
  const midStreamText = await midStreamRes.text();
  if (!midStreamText.includes('event: error') || !midStreamText.includes('Upstream stream interrupted. Please retry.')) {
    throw new Error(`Expected mid-stream disconnect to emit event: error, got: ${midStreamText}`);
  }

  // Raw Bearer token echoed by upstream is scrubbed and 401 takes precedence after prior 429
  const rawToken = 'ya29.secret_user_bearer_token';
  let seqCalls = 0;
  globalThis.fetch = async () => {
    seqCalls += 1;
    if (seqCalls === 1) {
      return new Response(JSON.stringify({ error: { message: 'Rate limited' } }), { status: 429 });
    }
    return new Response(JSON.stringify({ error: { message: `Invalid token ${rawToken}` } }), { status: 401 });
  };
  const authBreakRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: `Bearer ${rawToken}`,
        'X-Goog-User-Project': 'gen-lang-client-999',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    { ASSETS: { fetch: async () => new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } }) } },
    {},
  );
  const authBreakJson = await authBreakRes.json();
  if (authBreakRes.status !== 401 || seqCalls !== 2 || JSON.stringify(authBreakJson).includes(rawToken)) {
    throw new Error(`Expected immediate 401 break and scrubbed raw Bearer token, got status=${authBreakRes.status}, calls=${seqCalls}, body=${JSON.stringify(authBreakJson)}`);
  }

  // Stateless /api/llm-proxy security & multi-provider contract checks
  const llmPreflight = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'OPTIONS',
      headers: {
        Origin: DOCS_ORIGIN,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type, authorization',
      },
    }),
    {},
    {},
  );
  if (llmPreflight.status !== 204 || llmPreflight.headers.get('Access-Control-Allow-Origin') !== DOCS_ORIGIN) {
    throw new Error('Expected /api/llm-proxy OPTIONS preflight to return 204 for https://docs.automatest.org.');
  }

  const missingBearerLlm = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: { Origin: DOCS_ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'openai', action: 'models' }),
    }),
    { OPENAI_API_KEY: 'server-secret-must-never-be-used', GEMINI_API_KEY: 'server-secret-2' },
    {},
  );
  if (missingBearerLlm.status !== 401) {
    throw new Error(`Expected /api/llm-proxy without user Bearer key to return 401 (never server env fallback), got ${missingBearerLlm.status}.`);
  }

  const secretKey = 'sk-proj-volatile-secret-12345';
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { message: `Incorrect API key provided: ${secretKey}.` } }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  const redactedErrRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secretKey}`,
      },
      body: JSON.stringify({ provider: 'openai', action: 'models' }),
    }),
    {},
    {},
  );
  const redactedJson = await redactedErrRes.json();
  if (redactedErrRes.status !== 401 || String(redactedJson.error).includes(secretKey) || !String(redactedJson.error).includes('[REDACTED]')) {
    throw new Error(`Expected /api/llm-proxy 401 response to redact echoed user secret, got: ${JSON.stringify(redactedJson)}`);
  }

  // Claude models + streaming chat
  const claudeCalls = [];
  globalThis.fetch = async (url, init) => {
    claudeCalls.push({ url: String(url), headers: init?.headers || {}, body: init?.body || '' });
    if (String(url).includes('/v1/models')) {
      return Response.json({
        data: [{ id: 'claude-sonnet-4-5', display_name: 'Claude Sonnet 4.5' }],
      });
    }
    const sse = [
      'event: content_block_delta',
      'data: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'thinking_delta', thinking: 'secret thought' } }),
      '',
      'event: content_block_delta',
      'data: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'Run `install.sh` [S1].' } }),
      '',
      'event: message_delta',
      'data: ' + JSON.stringify({ type: 'message_delta', delta: { stop_reason: 'end_turn' } }),
      '',
    ].join('\n');
    return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };

  const claudeModelsRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-ant-test-key',
      },
      body: JSON.stringify({ provider: 'claude', action: 'models' }),
    }),
    {},
    {},
  );
  const claudeModelsJson = await claudeModelsRes.json();
  if (claudeModelsRes.status !== 200 || claudeModelsJson.models?.[0]?.id !== 'claude-sonnet-4-5') {
    throw new Error('Expected /api/llm-proxy Claude models discovery to return ranked Claude models.');
  }
  if (claudeCalls[0].headers['x-api-key'] !== 'sk-ant-test-key' || claudeCalls[0].headers['anthropic-version'] !== '2023-06-01') {
    throw new Error('Expected /api/llm-proxy Claude adapter to translate Bearer header into x-api-key + anthropic-version.');
  }

  const claudeChatRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-ant-test-key',
      },
      body: JSON.stringify({
        provider: 'claude',
        action: 'chat',
        modelId: 'claude-sonnet-4-5',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    {
      ASSETS: {
        fetch: async () =>
          Response.json([
            {
              id: 'ce-1',
              product: 'chaosengine',
              surface: 'cli',
              status: 'current',
              title: 'Quickstart',
              heading: 'Install',
              route: '/chaos/install/quickstart',
              anchor: 'unix',
              mdUrl: '/md/chaos/install/quickstart.md',
              keywords: ['install'],
              text: 'Run install.sh',
            },
          ]),
      },
    },
    {},
  );
  const claudeSse = await claudeChatRes.text();
  if (!claudeSse.includes('event: sources') || !claudeSse.includes('Run `install.sh` [S1].') || claudeSse.includes('secret thought')) {
    throw new Error(`Expected Claude SSE stream to include sources + text delta and strip thinking_delta, got: ${claudeSse}`);
  }

  // Grok streaming chat via api.x.ai
  const grokCalls = [];
  globalThis.fetch = async (url, init) => {
    grokCalls.push({ url: String(url), headers: init?.headers || {} });
    const sse =
      'data: ' +
      JSON.stringify({ choices: [{ delta: { reasoning_content: 'grok thought' } }] }) +
      '\n\ndata: ' +
      JSON.stringify({ choices: [{ delta: { content: 'Grok verified [S1].' }, finish_reason: 'stop' }] }) +
      '\n\ndata: [DONE]\n\n';
    return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const grokChatRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer xai-test-key',
      },
      body: JSON.stringify({
        provider: 'grok',
        action: 'chat',
        modelId: 'grok-4',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    {
      ASSETS: {
        fetch: async () => Response.json([]),
      },
    },
    {},
  );
  const grokSse = await grokChatRes.text();
  if (
    grokCalls[0].url !== 'https://api.x.ai/v1/chat/completions' ||
    grokCalls[0].headers.Authorization !== 'Bearer xai-test-key' ||
    !grokSse.includes('Grok verified [S1].') ||
    grokSse.includes('grok thought')
  ) {
    throw new Error('Expected /api/llm-proxy Grok route to target api.x.ai/v1/chat/completions and stream clean deltas.');
  }

  // 1. /api/llm-proxy mid-stream disconnect emits event: error and does NOT emit event: done
  globalThis.fetch = async () => {
    const failingStream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(`data: ${JSON.stringify({ choices: [{ delta: { content: 'Partial' } }] })}\n\n`),
        );
      },
      pull() {
        throw new Error('ECONNRESET');
      },
    });
    return new Response(failingStream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const llmMidStreamRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-llm-midstream',
        'CF-Connecting-IP': '198.51.100.1',
      },
      body: JSON.stringify({
        provider: 'openai',
        action: 'chat',
        modelId: 'gpt-4o-mini',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    { ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  const llmMidStreamText = await llmMidStreamRes.text();
  if (
    !llmMidStreamText.includes('event: error') ||
    !llmMidStreamText.includes('Upstream stream interrupted. Please retry.') ||
    llmMidStreamText.includes('event: done')
  ) {
    throw new Error(`Expected /api/llm-proxy mid-stream disconnect to emit error without done, got: ${llmMidStreamText}`);
  }

  // 2. /api/llm-proxy upstream fetch rejection/timeout returns clean JSON 502/504 with userKey redacted
  const leakedKey = 'sk-proj-upstream-reject-99999';
  globalThis.fetch = async () => {
    throw new Error(`connect ECONNREFUSED using ${leakedKey}`);
  };
  const llmNetFailRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: `Bearer ${leakedKey}`,
        'CF-Connecting-IP': '198.51.100.2',
      },
      body: JSON.stringify({ provider: 'openai', action: 'models' }),
    }),
    {},
    {},
  );
  const llmNetFailJson = await llmNetFailRes.json();
  if (
    llmNetFailRes.status !== 502 ||
    JSON.stringify(llmNetFailJson).includes(leakedKey) ||
    !String(llmNetFailJson.error).includes('[REDACTED]')
  ) {
    throw new Error(`Expected /api/llm-proxy network failure to return redacted 502 JSON, got ${llmNetFailRes.status}: ${JSON.stringify(llmNetFailJson)}`);
  }

  globalThis.fetch = async () => {
    const timeoutErr = new Error(`Timed out authenticating ${leakedKey}`);
    timeoutErr.name = 'AbortError';
    throw timeoutErr;
  };
  const llmTimeoutRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: `Bearer ${leakedKey}`,
        'CF-Connecting-IP': '198.51.100.3',
      },
      body: JSON.stringify({
        provider: 'openai',
        action: 'chat',
        modelId: 'gpt-4o-mini',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    { ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  const llmTimeoutJson = await llmTimeoutRes.json();
  if (
    llmTimeoutRes.status !== 504 ||
    JSON.stringify(llmTimeoutJson).includes(leakedKey) ||
    !String(llmTimeoutJson.error).includes('[REDACTED]')
  ) {
    throw new Error(`Expected /api/llm-proxy timeout to return redacted 504 JSON, got ${llmTimeoutRes.status}: ${JSON.stringify(llmTimeoutJson)}`);
  }

  // 3. /api/llm-proxy trailing multi-line SSE without final newline flushes all deltas cleanly
  globalThis.fetch = async () => {
    const trailingMultiLine = [
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'Line1 ' } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'Line2' } }] })}`,
      'data: [DONE]',
    ].join('\n');
    return new Response(trailingMultiLine, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const trailingRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-llm-trailing',
        'CF-Connecting-IP': '198.51.100.4',
      },
      body: JSON.stringify({
        provider: 'openai',
        action: 'chat',
        modelId: 'gpt-4o-mini',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    { ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  const trailingSse = await trailingRes.text();
  if (!trailingSse.includes('Line1 ') || !trailingSse.includes('Line2') || !trailingSse.includes('event: done')) {
    throw new Error(`Expected trailing multi-line SSE flush to emit all deltas and done, got: ${trailingSse}`);
  }

  // 4. citedRefs extracts [S1] and ignores CSS3 / ES2024 false positives (S3 exists in sources)
  const threeSourceChunks = [1, 2, 3].map((n) => ({
    id: `ce-cite-${n}`,
    product: 'chaosengine',
    surface: 'cli',
    status: 'current',
    title: `Install guide ${n}`,
    heading: 'Install',
    route: `/chaos/install/guide-${n}`,
    anchor: `sec-${n}`,
    mdUrl: `/md/chaos/install/guide-${n}.md`,
    keywords: ['install'],
    text: `Install step ${n}`,
  }));
  globalThis.fetch = async () => {
    const sse =
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'Use CSS3, ES2024, and HTTPS443 [S1].' } }] })}\n\ndata: [DONE]\n\n`;
    return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const citedRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-llm-cite',
        'CF-Connecting-IP': '198.51.100.5',
      },
      body: JSON.stringify({
        provider: 'openai',
        action: 'chat',
        modelId: 'gpt-4o-mini',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    { ASSETS: { fetch: async () => Response.json(threeSourceChunks) } },
    {},
  );
  const citedSse = await citedRes.text();
  const doneMatch = citedSse.match(/event: done\ndata: (.+)\n\n/);
  const donePayload = doneMatch ? JSON.parse(doneMatch[1]) : null;
  if (!donePayload || JSON.stringify(donePayload.citedRefs) !== '["S1"]') {
    throw new Error(`Expected citedRefs to be ["S1"] without CSS3/ES2024 false positives, got: ${citedSse}`);
  }

  // 5. verifyTurnstile upstream network error fails closed with 403 (never throws)
  globalThis.fetch = async () => {
    throw new Error('turnstile unreachable');
  };
  const turnstileErrRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-llm-turnstile',
        'CF-Connecting-IP': '198.51.100.6',
      },
      body: JSON.stringify({
        provider: 'openai',
        action: 'models',
        turnstileToken: 'test-token',
      }),
    }),
    { TURNSTILE_SECRET_KEY: 'ts-secret' },
    {},
  );
  const turnstileErrJson = await turnstileErrRes.json();
  if (turnstileErrRes.status !== 403 || !String(turnstileErrJson.error).includes('Turnstile')) {
    throw new Error(`Expected Turnstile network error to fail closed with 403, got ${turnstileErrRes.status}: ${JSON.stringify(turnstileErrJson)}`);
  }

  // 6. loadIndex caches array index per env.ASSETS instance (2 calls invoke ASSETS.fetch once)
  let assetsFetchCount = 0;
  const sharedAssets = {
    fetch: async () => {
      assetsFetchCount += 1;
      return Response.json(threeSourceChunks);
    },
  };
  globalThis.fetch = async () =>
    new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: 'OK [S1].' } }] })}\n\ndata: [DONE]\n\n`, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    });
  for (let i = 0; i < 2; i += 1) {
    const cacheRes = await worker.fetch(
      new Request(LLM_PROXY_URL, {
        method: 'POST',
        headers: {
          Origin: DOCS_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: 'Bearer sk-llm-cache',
          'CF-Connecting-IP': '198.51.100.7',
        },
        body: JSON.stringify({
          provider: 'openai',
          action: 'chat',
          modelId: 'gpt-4o-mini',
          message: 'How do I install ChaosEngine?',
          history: [],
        }),
      }),
      { ASSETS: sharedAssets },
      {},
    );
    await cacheRes.text();
  }
  if (assetsFetchCount !== 1) {
    throw new Error(`Expected loadIndex to cache array index per env.ASSETS instance (1 fetch), got ${assetsFetchCount}`);
  }

  // 7. Upstream SSE error JSON followed by stream throw preserves original error without overwrite
  globalThis.fetch = async () => {
    const failingAfterError = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(`data: ${JSON.stringify({ error: { message: 'Original upstream boom' } })}\n\n`),
        );
      },
      pull() {
        throw new Error('ECONNRESET');
      },
    });
    return new Response(failingAfterError, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const errThenThrowRes = await worker.fetch(
    new Request(LLM_PROXY_URL, {
      method: 'POST',
      headers: {
        Origin: DOCS_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk-llm-err-then-throw',
        'CF-Connecting-IP': '198.51.100.10',
      },
      body: JSON.stringify({
        provider: 'openai',
        action: 'chat',
        modelId: 'gpt-4o-mini',
        message: 'How do I install ChaosEngine?',
        history: [],
      }),
    }),
    { ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  const errThenThrowText = await errThenThrowRes.text();
  if (
    !errThenThrowText.includes('Original upstream boom') ||
    errThenThrowText.includes('Upstream stream interrupted') ||
    errThenThrowText.includes('event: done')
  ) {
    throw new Error(`Expected original upstream error without overwrite, got: ${errThenThrowText}`);
  }

  // 8. loadIndex null payload or HTTP 500 returns 503 with CORS and does not poison cache
  for (const [label, ip, badResponse] of [
    ['null', '198.51.100.11', () => new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } })],
    ['500', '198.51.100.12', () => new Response('boom', { status: 500 })],
  ]) {
    let calls = 0;
    const flakyAssets = {
      fetch: async () => {
        calls += 1;
        return calls === 1 ? badResponse() : Response.json([]);
      },
    };
    globalThis.fetch = async () =>
      new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: 'Recovered.' } }] })}\n\ndata: [DONE]\n\n`, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      });
    const first = await worker.fetch(
      new Request(LLM_PROXY_URL, {
        method: 'POST',
        headers: {
          Origin: DOCS_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: 'Bearer sk-llm-index-retry',
          'CF-Connecting-IP': ip,
        },
        body: JSON.stringify({
          provider: 'openai',
          action: 'chat',
          modelId: 'gpt-4o-mini',
          message: 'Hi',
          history: [],
        }),
      }),
      { ASSETS: flakyAssets },
      {},
    );
    if (first.status !== 503 || first.headers.get('Access-Control-Allow-Origin') !== DOCS_ORIGIN) {
      throw new Error(`Expected ${label} index failure to return 503 with CORS, got ${first.status}`);
    }
    const second = await worker.fetch(
      new Request(LLM_PROXY_URL, {
        method: 'POST',
        headers: {
          Origin: DOCS_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: 'Bearer sk-llm-index-retry',
          'CF-Connecting-IP': ip,
        },
        body: JSON.stringify({
          provider: 'openai',
          action: 'chat',
          modelId: 'gpt-4o-mini',
          message: 'Hi',
          history: [],
        }),
      }),
      { ASSETS: flakyAssets },
      {},
    );
    const secondText = await second.text();
    if (second.status !== 200 || !secondText.includes('Recovered.') || calls !== 2) {
      throw new Error(`Expected ${label} index failure not to poison cache, got status=${second.status}, calls=${calls}`);
    }
  }

  // 9. /api/gemini-proxy 429 -> 403 returns 403 (not 429), and all-504 returns 504 (not 502)
  let hop403 = 0;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'status-403-user', email: 'dev@example.com' }), { status: 200 });
    }
    hop403 += 1;
    if (hop403 === 1) return new Response(JSON.stringify({ error: { message: 'rate limited' } }), { status: 429 });
    return new Response(JSON.stringify({ error: { message: 'forbidden' } }), { status: 403 });
  };
  const res429to403 = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-shared-token',
        'CF-Connecting-IP': '198.51.100.13',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => Response.json([]) },
    },
    {},
  );
  if (res429to403.status !== 403) {
    throw new Error(`Expected 429 -> 403 to return 403, got ${res429to403.status}`);
  }

  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'status-504-user', email: 'dev@example.com' }), { status: 200 });
    }
    throw new Error('Upstream connect timeout');
  };
  const resAll504 = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-shared-token',
        'CF-Connecting-IP': '198.51.100.14',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => Response.json([]) },
    },
    {},
  );
  if (resAll504.status !== 504) {
    throw new Error(`Expected all-504 timeouts to return 504, got ${resAll504.status}`);
  }

  // 10. Invalid X-Goog-User-Project does not bypass verifyGoogleIdentity (returns 401 when userinfo fails)
  let userinfoChecked = false;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      userinfoChecked = true;
      return new Response('unauthorized', { status: 401 });
    }
    throw new Error(`Unexpected upstream call with invalid X-Goog-User-Project: ${url}`);
  };
  const badProjectRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer forged-token',
        'X-Goog-User-Project': 'bad project!',
        'CF-Connecting-IP': '198.51.100.15',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => Response.json([]) },
    },
    {},
  );
  if (!userinfoChecked || badProjectRes.status !== 401) {
    throw new Error(`Expected invalid X-Goog-User-Project to enforce verifyGoogleIdentity and return 401, got checked=${userinfoChecked}, status=${badProjectRes.status}`);
  }

  // 11. Mixed 403 -> 429 on shared tier does NOT claim all models are rate-limited (returns 502 with 403 & 429 detail)
  let mixedHop = 0;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'mixed-403-429-user', email: 'dev@example.com' }), { status: 200 });
    }
    mixedHop += 1;
    if (mixedHop === 1) return new Response(JSON.stringify({ error: { message: 'forbidden' } }), { status: 403 });
    return new Response(JSON.stringify({ error: { message: 'rate limited' } }), { status: 429 });
  };
  const mixedRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-shared-token',
        'CF-Connecting-IP': '198.51.100.16',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => Response.json([]) },
    },
    {},
  );
  const mixedJson = await mixedRes.json();
  if (
    mixedRes.status !== 502 ||
    mixedJson.error ===
      'All shared free-tier Gemini models are temporarily busy or rate-limited. Wait 60 seconds and retry, or open Chaos settings (gear icon) to connect your own free Google AI Studio key.' ||
    !String(mixedJson.error).includes('Upstream model HTTP 429') ||
    !String(mixedJson.detail).includes(':403') ||
    !String(mixedJson.detail).includes(':429')
  ) {
    throw new Error(`Expected mixed 403 -> 429 on shared tier to return 502 with 403/429 detail, got status=${mixedRes.status}, body=${JSON.stringify(mixedJson)}`);
  }

  // 12. Non-timeout ECONNREFUSED on /api/gemini-proxy returns 502 with :network (not 504 / :timeout)
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'network-err-user', email: 'dev@example.com' }), { status: 200 });
    }
    throw new Error('connect ECONNREFUSED');
  };
  const netErrRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-shared-token',
        'CF-Connecting-IP': '198.51.100.17',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => Response.json([]) },
    },
    {},
  );
  const netErrJson = await netErrRes.json();
  if (
    netErrRes.status !== 502 ||
    !String(netErrJson.detail).includes(':network') ||
    String(netErrJson.detail).includes(':timeout')
  ) {
    throw new Error(`Expected ECONNREFUSED on /api/gemini-proxy to return 502 with :network, got status=${netErrRes.status}, body=${JSON.stringify(netErrJson)}`);
  }

  // 13. Upstream SSE event: error followed by a delta chunk suppresses the trailing delta
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      return new Response(JSON.stringify({ sub: 'sse-suppress-user', email: 'dev@example.com' }), { status: 200 });
    }
    const enc = new TextEncoder();
    const chunks = [
      'data: ' +
        JSON.stringify({ error: { message: 'Stream exploded' } }) +
        '\n\ndata: ' +
        JSON.stringify({ candidates: [{ content: { parts: [{ text: 'MUST_NOT_APPEAR_SAME_CHUNK' }] } }] }) +
        '\n\n',
      'data: ' +
        JSON.stringify({ candidates: [{ content: { parts: [{ text: 'MUST_NOT_APPEAR_NEXT_CHUNK' }] } }] }) +
        '\n\n',
    ];
    let idx = 0;
    const stream = new ReadableStream({
      pull(controller) {
        if (idx < chunks.length) {
          controller.enqueue(enc.encode(chunks[idx]));
          idx += 1;
        } else {
          controller.close();
        }
      },
    });
    return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const suppressRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-shared-token',
        'CF-Connecting-IP': '198.51.100.18',
      },
      body: JSON.stringify({ message: 'Hi', history: [] }),
    }),
    {
      GEMINI_API_KEY: 'shared-secret-key-xyz',
      ASSETS: { fetch: async () => Response.json([]) },
    },
    {},
  );
  const suppressText = await suppressRes.text();
  if (
    !suppressText.includes('event: error') ||
    !suppressText.includes('Stream exploded') ||
    suppressText.includes('MUST_NOT_APPEAR') ||
    suppressText.includes('event: done')
  ) {
    throw new Error(`Expected trailing deltas after event: error to be suppressed, got: ${suppressText}`);
  }

  // 14. GOOGLE_OAUTH_CLIENT_ID enforces aud/azp matching via POST oauth2.googleapis.com/tokeninfo (no query-string token)
  const postOAuth = async (ip, token, envExtra = {}) =>
    worker.fetch(
      new Request(API_URL, {
        method: 'POST',
        headers: {
          Origin: GUIDE_ORIGIN,
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'CF-Connecting-IP': ip,
        },
        body: JSON.stringify({ message: 'Hi', history: [] }),
      }),
      {
        GEMINI_API_KEY: 'shared-secret-key-xyz',
        ASSETS: { fetch: async () => Response.json([]) },
        ...envExtra,
      },
      {},
    );

  const clientA = 'client-a.apps.googleusercontent.com';
  const clientB = 'client-b.apps.googleusercontent.com';
  let sawPostTokenInfo = false;
  let tokenInfoBody = '';
  let tokenInfoUrl = '';
  let userInfoFallbackCalls = 0;

  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    if (u.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      sawPostTokenInfo = init.method === 'POST';
      tokenInfoUrl = u;
      tokenInfoBody = String(init.body || '');
      const tok = new URLSearchParams(tokenInfoBody).get('access_token');
      if (tok === 'tok-match-sub') return Response.json({ aud: clientA, azp: clientA, sub: 'u-1', email: 'a@example.com', expires_in: '3599' });
      if (tok === 'tok-match-second') return Response.json({ aud: clientB, sub: 'u-2', expires_in: '3599' });
      if (tok === 'tok-match-azp-only') return Response.json({ azp: clientA, sub: 'u-azp', expires_in: '3599' });
      if (tok === 'tok-match-no-sub') return Response.json({ aud: clientA, expires_in: '3599' });
      if (tok === 'tok-bad-aud') return Response.json({ aud: 'evil.apps.googleusercontent.com', azp: clientA, sub: 'u-3', expires_in: '3599' });
      if (tok === 'tok-bad-azp') return Response.json({ aud: clientA, azp: 'evil.apps.googleusercontent.com', sub: 'u-4', expires_in: '3599' });
      if (tok === 'tok-arr-aud') return Response.json({ aud: ['evil.apps.googleusercontent.com'], azp: clientA, sub: 'u-arr', expires_in: '3599' });
      if (tok === 'tok-empty-aud') return Response.json({ aud: '', azp: clientA, sub: 'u-emp', expires_in: '3599' });
      if (tok === 'tok-arr-azp') return Response.json({ aud: clientA, azp: ['evil.apps.googleusercontent.com'], sub: 'u-azp-arr', expires_in: '3599' });
      if (tok === 'tok-bool-exp') return Response.json({ aud: clientA, sub: 'u-bool', expires_in: true });
      if (tok === 'tok-empty-exp') return Response.json({ aud: clientA, sub: 'u-emp-exp', expires_in: '   ' });
      if (tok === 'tok-no-aud-azp') return Response.json({ sub: 'u-5', expires_in: '3599' });
      if (tok === 'tok-expired') return Response.json({ aud: clientA, sub: 'u-6', expires_in: '0' });
      return new Response('invalid_token', { status: 400 });
    }
    if (u.startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
      userInfoFallbackCalls += 1;
      return Response.json({ sub: 'u-fallback', email: 'fb@example.com' });
    }
    if (u.includes('generativelanguage.googleapis.com')) {
      return new Response('data: {"candidates":[{"content":{"parts":[{"text":"ok"}]}}]}\n\n', {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      });
    }
    throw new Error(`Unexpected fetch in OAuth aud/azp tests: ${u}`);
  };

  const allowlistEnv = { GOOGLE_OAUTH_CLIENT_ID: `${clientA}, ${clientB}` };
  const okMatch = await postOAuth('198.51.100.20', 'tok-match-sub', allowlistEnv);
  if (okMatch.status !== 200 || !sawPostTokenInfo || tokenInfoUrl.includes('access_token') || !tokenInfoBody.includes('access_token=tok-match-sub') || userInfoFallbackCalls !== 0) {
    throw new Error(`Expected matching aud/azp POST tokeninfo without query token or userinfo fallback, got status=${okMatch.status}, post=${sawPostTokenInfo}, url=${tokenInfoUrl}, fallback=${userInfoFallbackCalls}`);
  }
  await okMatch.text();

  const okSecond = await postOAuth('198.51.100.21', 'tok-match-second', allowlistEnv);
  if (okSecond.status !== 200) throw new Error(`Expected second allowlisted client ID to succeed, got ${okSecond.status}`);
  await okSecond.text();

  const okAzpOnly = await postOAuth('198.51.100.30', 'tok-match-azp-only', allowlistEnv);
  if (okAzpOnly.status !== 200) throw new Error(`Expected azp-only allowlisted token to succeed, got ${okAzpOnly.status}`);
  await okAzpOnly.text();

  const okNoSub = await postOAuth('198.51.100.22', 'tok-match-no-sub', allowlistEnv);
  if (okNoSub.status !== 200 || userInfoFallbackCalls !== 1) {
    throw new Error(`Expected tokeninfo without sub to fall back to userinfo once, got status=${okNoSub.status}, fallback=${userInfoFallbackCalls}`);
  }
  await okNoSub.text();

  for (const [ip, badEnvVal, label] of [
    ['198.51.100.31', ' , , ', 'punctuation-only'],
    ['198.51.100.40', '   ', 'whitespace-only'],
  ]) {
    const badCfgRes = await postOAuth(ip, 'tok-match-sub', { GOOGLE_OAUTH_CLIENT_ID: badEnvVal });
    if (badCfgRes.status !== 401 || userInfoFallbackCalls !== 1) {
      throw new Error(`Expected ${label} GOOGLE_OAUTH_CLIENT_ID to fail closed with 401 and 0 userinfo fallbacks, got status=${badCfgRes.status}, fallback=${userInfoFallbackCalls}`);
    }
  }

  for (const [ip, tok, label] of [
    ['198.51.100.23', 'tok-bad-aud', 'mismatched aud'],
    ['198.51.100.24', 'tok-bad-azp', 'mismatched azp'],
    ['198.51.100.32', 'tok-arr-aud', 'non-string array aud'],
    ['198.51.100.33', 'tok-empty-aud', 'empty string aud'],
    ['198.51.100.34', 'tok-arr-azp', 'non-string array azp'],
    ['198.51.100.35', 'tok-bool-exp', 'boolean expires_in'],
    ['198.51.100.36', 'tok-empty-exp', 'whitespace expires_in'],
    ['198.51.100.25', 'tok-no-aud-azp', 'missing aud and azp'],
    ['198.51.100.26', 'tok-expired', 'expired tokeninfo'],
    ['198.51.100.37', 'tok-tokeninfo-400', 'tokeninfo non-200'],
  ]) {
    const r = await postOAuth(ip, tok, allowlistEnv);
    if (r.status !== 401 || userInfoFallbackCalls !== 1) {
      throw new Error(`Expected ${label} to return 401 with zero extra userinfo calls, got status=${r.status}, fallback=${userInfoFallbackCalls}`);
    }
  }

  // 15. Oversized request body returns 413 at exact 262,144/262,145 boundary, Content-Length, and spoofed chunked stream
  const exactPrefix = '{"message":"';
  const exactSuffix = '","history":[]}';
  const atCapStr = exactPrefix + 'a'.repeat(262_144 - exactPrefix.length - exactSuffix.length) + exactSuffix;
  const overCapStr = atCapStr.slice(0, -1) + ' }';
  const atCapRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
        'CF-Connecting-IP': '198.51.100.38',
      },
      body: atCapStr,
    }),
    { GEMINI_API_KEY: 'k', ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  if (atCapRes.status !== 400) throw new Error(`Expected exact 262,144-byte JSON body to reach validator (400), got ${atCapRes.status}`);

  const overCapRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
        'CF-Connecting-IP': '198.51.100.39',
      },
      body: overCapStr,
    }),
    { GEMINI_API_KEY: 'k', ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  if (overCapRes.status !== 413) throw new Error(`Expected 262,145-byte JSON body to return 413, got ${overCapRes.status}`);

  const oversizedStr = JSON.stringify({ message: 'x'.repeat(270_000), history: [] });
  const oversizedClRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        'Content-Length': String(Buffer.byteLength(oversizedStr)),
        Authorization: 'Bearer valid-token',
        'CF-Connecting-IP': '198.51.100.27',
      },
      body: oversizedStr,
    }),
    { GEMINI_API_KEY: 'k', ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  if (oversizedClRes.status !== 413) throw new Error(`Expected oversized Content-Length request to return 413, got ${oversizedClRes.status}`);

  const enc = new TextEncoder();
  let oversizedStreamCancelled = false;
  const oversizedStream = new ReadableStream({
    start(c) {
      c.enqueue(enc.encode('{"message":"' + 'y'.repeat(150_000)));
      c.enqueue(enc.encode('z'.repeat(150_000) + '","history":[]}'));
    },
    cancel() {
      oversizedStreamCancelled = true;
    },
  });
  const oversizedStreamRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        'Content-Length': '10',
        Authorization: 'Bearer valid-token',
        'CF-Connecting-IP': '198.51.100.28',
      },
      body: oversizedStream,
      duplex: 'half',
    }),
    { GEMINI_API_KEY: 'k', ASSETS: { fetch: async () => Response.json([]) } },
    {},
  );
  await new Promise((r) => setTimeout(r, 10));
  if (oversizedStreamRes.status !== 413 || !oversizedStreamCancelled) {
    throw new Error(`Expected spoofed oversized stream request to return 413 and cancel stream, got status=${oversizedStreamRes.status}, cancelled=${oversizedStreamCancelled}`);
  }

  // 16. Cancelling SSE response body promptly cancels upstream reader
  let upstreamCancelled = false;
  globalThis.fetch = async (url) => {
    if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      return Response.json({ aud: clientA, azp: clientA, sub: 'u-cancel', expires_in: '3599' });
    }
    const stream = new ReadableStream({
      pull() {
        return new Promise(() => {});
      },
      cancel() {
        upstreamCancelled = true;
      },
    });
    return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const cancelRes = await postOAuth('198.51.100.29', 'tok-match-sub', allowlistEnv);
  const sseReader = cancelRes.body.getReader();
  await sseReader.read();
  await sseReader.cancel('client gone');
  await new Promise((r) => setTimeout(r, 20));
  if (!upstreamCancelled) throw new Error('Expected client SSE cancel to cancel upstream reader.');

  // 17. SHARED_GEMINI_CASCADE_BUDGET_MS (18s) & REQUEST_PRE_STREAM_BUDGET_MS (20s) cap per-attempt timeout at 5s and clamp remaining budget
  const origDateNow = Date.now;
  const origSetTimeout = globalThis.setTimeout;
  try {
    let fakeNow = 1_700_000_000_000;
    const capturedDelays = [];
    Date.now = () => fakeNow;
    globalThis.setTimeout = (fn, ms, ...args) => {
      capturedDelays.push(ms);
      return origSetTimeout(fn, ms, ...args);
    };
    let budgetCalls = 0;
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-budget', expires_in: '3599' });
      }
      budgetCalls += 1;
      fakeNow += 7_000;
      return new Response(JSON.stringify({ error: { message: 'slow 429' } }), { status: 429 });
    };
    const budgetRes = await postOAuth('198.51.100.41', 'tok-match-sub', allowlistEnv);
    const budgetJson = await budgetRes.json();
    // Filter out tokeninfo 5s timer (first timer) cleanly by checking tail of gemini attempt timers
    const attemptDelays = capturedDelays.slice(1);
    if (
      budgetRes.status !== 504 ||
      budgetCalls !== 3 ||
      !String(budgetJson.detail).includes('budget:exceeded') ||
      attemptDelays.length !== 3 ||
      attemptDelays[0] !== 5_000 ||
      attemptDelays[1] !== 5_000 ||
      attemptDelays[2] !== 4_000
    ) {
      throw new Error(
        `Expected cascade budget to clamp hop 3 to 4s and stop with 504 budget:exceeded, got status=${budgetRes.status}, calls=${budgetCalls}, delays=${JSON.stringify(attemptDelays)}, body=${JSON.stringify(budgetJson)}`,
      );
    }

    // Slow auth consumes request-entry 20s pre-stream budget, leaving 4s for cascade
    fakeNow = 1_700_000_020_000;
    capturedDelays.length = 0;
    let slowAuthCalls = 0;
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        fakeNow += 16_000;
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-slow-auth', expires_in: '3599' });
      }
      slowAuthCalls += 1;
      fakeNow += 5_000;
      return new Response(JSON.stringify({ error: { message: 'slow after auth' } }), { status: 429 });
    };
    const slowAuthRes = await postOAuth('198.51.100.46', 'tok-match-sub', allowlistEnv);
    const slowAuthDelays = capturedDelays.slice(1);
    if (
      slowAuthRes.status !== 504 ||
      slowAuthCalls !== 1 ||
      slowAuthDelays.length !== 1 ||
      slowAuthDelays[0] !== 4_000
    ) {
      throw new Error(
        `Expected slow auth (16s) to anchor cascadeDeadline at requestStartedAt + 20s leaving 4s, got status=${slowAuthRes.status}, calls=${slowAuthCalls}, delays=${JSON.stringify(slowAuthDelays)}`,
      );
    }

    // stripThinking retry clamps timeout when 0 < retryRemainingMs < 5_000
    fakeNow = 1_700_000_050_000;
    capturedDelays.length = 0;
    let clampRetryCalls = 0;
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-budget-clamp', expires_in: '3599' });
      }
      clampRetryCalls += 1;
      if (clampRetryCalls === 1) {
        fakeNow += 14_000;
        return new Response(JSON.stringify({ error: { message: 'Unknown field thinkingLevel in thinkingConfig' } }), { status: 400 });
      }
      return new Response('data: {"candidates":[{"content":{"parts":[{"text":"clamped-ok"}]}}]}\n\n', {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      });
    };
    const clampRetryRes = await postOAuth('198.51.100.45', 'tok-match-sub', allowlistEnv);
    const clampRetryDelays = capturedDelays.slice(1).filter((d) => d > 0 && d !== 12_000 && d !== 18_000);
    await clampRetryRes.text();
    if (
      clampRetryRes.status !== 200 ||
      clampRetryCalls !== 2 ||
      clampRetryDelays.length !== 2 ||
      clampRetryDelays[0] !== 5_000 ||
      clampRetryDelays[1] !== 4_000
    ) {
      throw new Error(
        `Expected stripThinking retry to clamp timeout to 4s, got status=${clampRetryRes.status}, calls=${clampRetryCalls}, delays=${JSON.stringify(clampRetryDelays)}`,
      );
    }

    // stripThinking retry also checks cascadeDeadline before issuing a second request on the same hop
    fakeNow = 1_700_000_100_000;
    let thinkingBudgetCalls = 0;
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-budget-think', expires_in: '3599' });
      }
      thinkingBudgetCalls += 1;
      fakeNow += 18_500;
      return new Response(JSON.stringify({ error: { message: 'Unknown field thinkingLevel in thinkingConfig' } }), { status: 400 });
    };
    const thinkingBudgetRes = await postOAuth('198.51.100.42', 'tok-match-sub', allowlistEnv);
    const thinkingBudgetJson = await thinkingBudgetRes.json();
    const thinkingDetail = String(thinkingBudgetJson.detail || '');
    const status400Idx = thinkingDetail.indexOf(':400');
    const budgetIdx = thinkingDetail.indexOf('budget:exceeded');
    if (
      thinkingBudgetRes.status !== 504 ||
      thinkingBudgetCalls !== 1 ||
      status400Idx === -1 ||
      budgetIdx === -1 ||
      status400Idx >= budgetIdx
    ) {
      throw new Error(
        `Expected stripThinking retry to abort with 504 :400 before budget:exceeded when deadline elapsed, got status=${thinkingBudgetRes.status}, calls=${thinkingBudgetCalls}, body=${JSON.stringify(thinkingBudgetJson)}`,
      );
    }
  } finally {
    Date.now = origDateNow;
    globalThis.setTimeout = origSetTimeout;
  }

  // 17b. FIRST_VISIBLE_DELTA_DEADLINE_MS (12s) cancels reasoning-only SSE stream and emits event: error without done
  const origSetTimeoutDelta = globalThis.setTimeout;
  let reasoningCancelled = false;
  let sawFirstDeltaDelay = false;
  try {
    globalThis.setTimeout = (fn, ms, ...args) => {
      if (ms > 11_000 && ms <= 12_000) {
        sawFirstDeltaDelay = true;
        return origSetTimeoutDelta(fn, 45, ...args);
      }
      return origSetTimeoutDelta(fn, ms, ...args);
    };
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-reasoning-cap', expires_in: '3599' });
      }
      const enc = new TextEncoder();
      let intervalId = null;
      const thoughtOnlyStream = new ReadableStream({
        start(controller) {
          controller.enqueue(enc.encode('data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"thinking"}]}}]}\n\n'));
          intervalId = origSetTimeoutDelta(() => {
            try {
              controller.enqueue(enc.encode('data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"still thinking"}]}}]}\n\n'));
            } catch {
              /* cancelled */
            }
          }, 15);
        },
        cancel() {
          reasoningCancelled = true;
          if (intervalId) clearTimeout(intervalId);
        },
      });
      return new Response(thoughtOnlyStream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    };
    const reasoningCapRes = await postOAuth('198.51.100.47', 'tok-match-sub', allowlistEnv);
    const reasoningCapSse = await reasoningCapRes.text();
    if (
      !sawFirstDeltaDelay ||
      !reasoningCancelled ||
      !reasoningCapSse.includes('event: status') ||
      !reasoningCapSse.includes('event: error') ||
      !reasoningCapSse.includes('Upstream model timed out before emitting answer text. Please retry.') ||
      reasoningCapSse.includes('event: done')
    ) {
      throw new Error(
        `Expected first-delta reasoning cap (12s) to cancel stream and emit event: error without done, got sawDelay=${sawFirstDeltaDelay}, cancelled=${reasoningCancelled}, sse=${reasoningCapSse}`,
      );
    }
  } finally {
    globalThis.setTimeout = origSetTimeoutDelta;
  }

  // 17c. useUserProjectBearer rejects malformed project IDs (e.g. "----") and rate-limits by hashed bearer+project
  {
    let hyphenUserinfo = false;
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
        hyphenUserinfo = true;
        return new Response('unauthorized', { status: 401 });
      }
      return new Response('data: {"candidates":[{"content":{"parts":[{"text":"ok"}]}}]}\n\n', {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      });
    };
    const badHyphenRes = await worker.fetch(
      new Request(API_URL, {
        method: 'POST',
        headers: {
          Origin: GUIDE_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.48',
          Authorization: 'Bearer arbitrary-token-1',
          'X-Goog-User-Project': '----',
        },
        body: JSON.stringify({ message: 'Hi', history: [] }),
      }),
      { ASSETS: { fetch: async () => Response.json([]) } },
      {},
    );
    if (!hyphenUserinfo || badHyphenRes.status !== 401) {
      throw new Error(`Expected malformed X-Goog-User-Project "----" to fail closed via verifyGoogleIdentity, got userinfo=${hyphenUserinfo}, status=${badHyphenRes.status}`);
    }

    const upperRes = await worker.fetch(
      new Request(API_URL, {
        method: 'POST',
        headers: {
          Origin: GUIDE_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.49',
          Authorization: 'Bearer arbitrary-token-2',
          'X-Goog-User-Project': 'Gen-lang-client-rate',
        },
        body: JSON.stringify({ message: 'Hi', history: [] }),
      }),
      { ASSETS: { fetch: async () => Response.json([]) } },
      {},
    );
    if (upperRes.status !== 401) {
      throw new Error(`Expected uppercase X-Goog-User-Project "Gen-lang-client-rate" to fail closed with 401, got ${upperRes.status}`);
    }

    let projStatuses = [];
    for (let i = 0; i < 21; i += 1) {
      const r = await worker.fetch(
        new Request(API_URL, {
          method: 'POST',
          headers: {
            Origin: GUIDE_ORIGIN,
            'Content-Type': 'application/json',
            'CF-Connecting-IP': `198.51.101.${i + 1}`,
            Authorization: 'Bearer ya29.rate_limited_proj_bearer',
            'X-Goog-User-Project': `gen-lang-client-r${i}`,
          },
          body: JSON.stringify({ message: 'Hi', history: [] }),
        }),
        { ASSETS: { fetch: async () => Response.json([]) } },
        {},
      );
      projStatuses.push(r.status);
      await r.body?.cancel().catch(() => {});
    }
    if (projStatuses.slice(0, 20).some((s) => s !== 200) || projStatuses[20] !== 429) {
      throw new Error(`Expected useUserProjectBearer to rate-limit 21st request across rotating project IDs and IPs with 429, got ${JSON.stringify(projStatuses)}`);
    }
  }

  // 17d. Unflushed sseBuffer visible line must NOT be emitted when firstDeltaTimedOut fires
  {
    const origSetTimeoutFlush = globalThis.setTimeout;
    try {
      globalThis.setTimeout = (fn, ms, ...args) => {
        if (ms > 11_000 && ms <= 12_000) return origSetTimeoutFlush(fn, 25, ...args);
        return origSetTimeoutFlush(fn, ms, ...args);
      };
      globalThis.fetch = async (url) => {
        if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
          return Response.json({ aud: clientA, azp: clientA, sub: 'u-buffer-timeout', expires_in: '3599' });
        }
        const enc = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(enc.encode('data: {"candidates":[{"content":{"parts":[{"text":"stale buffered"}]}}]}'));
          },
          pull() {
            return new Promise(() => {});
          },
        });
        return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
      };
      const bufTimeoutRes = await postOAuth('198.51.100.51', 'tok-match-sub', allowlistEnv);
      const bufTimeoutSse = await bufTimeoutRes.text();
      if (bufTimeoutSse.includes('event: delta') || !bufTimeoutSse.includes('event: error')) {
        throw new Error(`Expected firstDeltaTimedOut to skip draining unflushed sseBuffer, got: ${bufTimeoutSse}`);
      }
    } finally {
      globalThis.setTimeout = origSetTimeoutFlush;
    }
  }

  // 17e. /api/llm-proxy OpenAI 400 max_completion_tokens retry, JSON-parsed event: sources stripping, and 22s firstDeltaDeadline
  {
    let openaiAttempts = 0;
    const sampleChunk = {
      id: 'ce-src-1',
      product: 'chaosengine',
      surface: 'cli',
      status: 'current',
      title: 'Quickstart',
      heading: 'Install',
      route: '/chaos/install/quickstart',
      anchor: 'unix',
      mdUrl: '/md/chaos/install/quickstart.md',
      keywords: ['install'],
      text: 'RAW_INTERNAL_SOURCE_BODY_XYZ',
    };
    globalThis.fetch = async (_url, init) => {
      openaiAttempts += 1;
      const body = JSON.parse(init?.body || '{}');
      if (openaiAttempts === 1) {
        if (!('max_completion_tokens' in body)) throw new Error('Expected first OpenAI call to send max_completion_tokens');
        return new Response(JSON.stringify({ error: { message: 'Unsupported parameter: max_completion_tokens' } }), { status: 400 });
      }
      if (!('max_tokens' in body)) throw new Error('Expected legacy retry to send max_tokens');
      return new Response(
        'data: ' + JSON.stringify({ choices: [{ delta: { content: 'Legacy OK [S1].' }, finish_reason: 'stop' }] }) + '\n\n',
        { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
      );
    };
    const openaiRes = await worker.fetch(
      new Request(LLM_PROXY_URL, {
        method: 'POST',
        headers: { Origin: DOCS_ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.52', Authorization: 'Bearer sk-openai-test' },
        body: JSON.stringify({ provider: 'openai', action: 'chat', modelId: 'gpt-4o', message: 'install', history: [] }),
      }),
      { ASSETS: { fetch: async () => Response.json([sampleChunk]) } },
      {},
    );
    const openaiSse = await openaiRes.text();
    const sourcesMatch = openaiSse.match(/event: sources\ndata: (.+)\n/);
    const sourcesPayload = sourcesMatch ? JSON.parse(sourcesMatch[1]) : null;
    if (
      openaiRes.status !== 200 ||
      openaiAttempts !== 2 ||
      !sourcesPayload ||
      sourcesPayload.provider !== 'openai' ||
      sourcesPayload.model !== 'gpt-4o' ||
      !Array.isArray(sourcesPayload.sources) ||
      sourcesPayload.sources.length !== 1 ||
      'text' in sourcesPayload.sources[0] ||
      sourcesPayload.sources[0].excerpt !== 'RAW_INTERNAL_SOURCE_BODY_XYZ' ||
      !openaiSse.includes('Legacy OK [S1].')
    ) {
      throw new Error(`Expected OpenAI 400 retry + stripped JSON event: sources, got attempts=${openaiAttempts}, payload=${JSON.stringify(sourcesPayload)}, sse=${openaiSse}`);
    }

    const origSetTimeoutLlm = globalThis.setTimeout;
    let sawLlmFirstDeltaDelay = false;
    try {
      globalThis.setTimeout = (fn, ms, ...args) => {
        if (ms > 18_000 && ms <= 22_000) {
          sawLlmFirstDeltaDelay = true;
          return origSetTimeoutLlm(fn, 25, ...args);
        }
        return origSetTimeoutLlm(fn, ms, ...args);
      };
      globalThis.fetch = async () => {
        const enc = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(enc.encode('data: {"choices":[{"delta":{"reasoning_content":"hmm"}}]}\n\n'));
          },
          pull() {
            return new Promise(() => {});
          },
        });
        return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
      };
      const llmCapRes = await worker.fetch(
        new Request(LLM_PROXY_URL, {
          method: 'POST',
          headers: { Origin: DOCS_ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.53', Authorization: 'Bearer sk-openai-test' },
          body: JSON.stringify({ provider: 'grok', action: 'chat', modelId: 'grok-4', message: 'install', history: [] }),
        }),
        { ASSETS: { fetch: async () => Response.json([sampleChunk]) } },
        {},
      );
      const llmCapSse = await llmCapRes.text();
      if (
        !sawLlmFirstDeltaDelay ||
        !llmCapSse.includes('event: error') ||
        !llmCapSse.includes('Upstream model timed out before emitting answer text. Please retry.') ||
        llmCapSse.includes('event: done')
      ) {
        throw new Error(`Expected /api/llm-proxy 22s firstDeltaDeadline to emit exact timeout error without done, got sawDelay=${sawLlmFirstDeltaDelay}, sse=${llmCapSse}`);
      }
    } finally {
      globalThis.setTimeout = origSetTimeoutLlm;
    }
  }

  // 17f. Stripped thinking retry error records :400 before :timeout/:network in failedAttempts
  {
    let retryErrCalls = 0;
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-retry-err', expires_in: '3599' });
      }
      retryErrCalls += 1;
      if (retryErrCalls === 1) {
        return new Response(JSON.stringify({ error: { message: 'Thinking is not supported for this model' } }), { status: 400 });
      }
      throw new Error('Upstream connect timeout');
    };
    const retryErrRes = await postOAuth('198.51.100.54', 'tok-match-sub', allowlistEnv);
    const retryErrJson = await retryErrRes.json();
    if (!String(retryErrJson.detail || '').includes('gemini-4-hydrogen:400, gemini-4-hydrogen:timeout')) {
      throw new Error(`Expected :400 recorded before :timeout on stripped retry error, got ${JSON.stringify(retryErrJson)}`);
    }
  }

  // 18. STREAM_CHUNK_IDLE_TIMEOUT_MS cancels hung upstream SSE reader and emits event: error
  const origSetTimeoutIdle = globalThis.setTimeout;
  let idleReaderCancelled = false;
  let sawIdleTimeoutDelay = false;
  try {
    globalThis.setTimeout = (fn, ms, ...args) => {
      if (ms === 18_000) {
        sawIdleTimeoutDelay = true;
        return origSetTimeoutIdle(fn, 25, ...args);
      }
      return origSetTimeoutIdle(fn, ms, ...args);
    };
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-idle', expires_in: '3599' });
      }
      const hungStream = new ReadableStream({
        pull() {
          return new Promise(() => {});
        },
        cancel() {
          idleReaderCancelled = true;
        },
      });
      return new Response(hungStream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    };
    const idleRes = await postOAuth('198.51.100.43', 'tok-match-sub', allowlistEnv);
    const idleSse = await idleRes.text();
    if (
      !sawIdleTimeoutDelay ||
      !idleReaderCancelled ||
      !idleSse.includes('event: error') ||
      !idleSse.includes('Upstream stream timed out waiting for data. Please retry.') ||
      idleSse.includes('event: done')
    ) {
      throw new Error(
        `Expected SSE idle timeout (18s) to cancel reader and emit event: error without done, got sawDelay=${sawIdleTimeoutDelay}, cancelled=${idleReaderCancelled}, sse=${idleSse}`,
      );
    }
  } finally {
    globalThis.setTimeout = origSetTimeoutIdle;
  }

  // 19. emitError eagerly cancels upstream reader without waiting for next chunk or idle timeout
  const origSetTimeoutEmit = globalThis.setTimeout;
  let emitErrorCancelled = false;
  let emitIdleTimeoutFired = false;
  try {
    globalThis.setTimeout = (fn, ms, ...args) => {
      if (ms === 18_000) {
        return origSetTimeoutEmit(() => {
          emitIdleTimeoutFired = true;
          fn(...args);
        }, 1_500);
      }
      return origSetTimeoutEmit(fn, ms, ...args);
    };
    const emitStart = Date.now();
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-emit-cancel', expires_in: '3599' });
      }
      const encErr = new TextEncoder();
      let sent = false;
      const errorThenHang = new ReadableStream({
        pull(controller) {
          if (!sent) {
            sent = true;
            controller.enqueue(encErr.encode(`data: ${JSON.stringify({ error: { message: 'Immediate upstream error' } })}\n\n`));
            return;
          }
          return new Promise(() => {});
        },
        cancel() {
          emitErrorCancelled = true;
        },
      });
      return new Response(errorThenHang, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    };
    const emitErrRes = await postOAuth('198.51.100.44', 'tok-match-sub', allowlistEnv);
    const emitErrSse = await emitErrRes.text();
    const emitElapsedMs = Date.now() - emitStart;
    if (
      !emitErrorCancelled ||
      emitIdleTimeoutFired ||
      emitElapsedMs >= 1_000 ||
      !emitErrSse.includes('Immediate upstream error') ||
      emitErrSse.includes('event: done')
    ) {
      throw new Error(
        `Expected emitError to cancel upstream reader immediately without idle timeout or done, got cancelled=${emitErrorCancelled}, idleFired=${emitIdleTimeoutFired}, elapsedMs=${emitElapsedMs}, sse=${emitErrSse}`,
      );
    }
  } finally {
    globalThis.setTimeout = origSetTimeoutEmit;
  }

  // 20. Non-ASSETS loadIndex caches for INDEX_CACHE_TTL_MS, dedupes concurrent refreshes, refreshes after expiry, and falls back to stale cache on error
  {
    const { default: ttlWorker } = await import(`../worker/index.js?ttl-test=${Date.now()}`);
    const origNow = Date.now;
    let fakeNow = 1_800_000_000_000;
    let indexFetchCount = 0;
    let indexMode = 'v1';
    let releaseSlowFetch;
    Date.now = () => fakeNow;
    try {
      globalThis.fetch = async (url) => {
        const u = String(url);
        if (u.includes('/chaos-index.json')) {
          indexFetchCount += 1;
          if (indexMode === 'v1') {
            return Response.json({
              schemaVersion: '2.0.0',
              chunks: [{
                id: 'c-v1',
                product: 'shaft_engine',
                surface: 'web',
                status: 'current',
                title: 'V1 Index',
                heading: 'Overview',
                route: '/shaft/',
                anchor: 'overview',
                mdUrl: '/md/shaft/index.md',
                keywords: ['alpha', 'marker'],
                text: 'SHAFT index version alpha marker',
              }],
            });
          }
          if (indexMode === 'v2-slow') {
            await new Promise((resolve) => { releaseSlowFetch = resolve; });
            return Response.json({
              schemaVersion: '2.0.0',
              chunks: [{
                id: 'c-v2',
                product: 'shaft_engine',
                surface: 'web',
                status: 'current',
                title: 'V2 Index',
                heading: 'Overview',
                route: '/shaft/',
                anchor: 'overview',
                mdUrl: '/md/shaft/index.md',
                keywords: ['beta', 'marker'],
                text: 'SHAFT index version beta marker',
              }],
            });
          }
          if (indexMode === 'v3') {
            return Response.json({
              schemaVersion: '2.0.0',
              chunks: [{
                id: 'c-v3',
                product: 'shaft_engine',
                surface: 'web',
                status: 'current',
                title: 'V3 Index',
                heading: 'Overview',
                route: '/shaft/',
                anchor: 'overview',
                mdUrl: '/md/shaft/index.md',
                keywords: ['gamma', 'marker'],
                text: 'SHAFT index version gamma marker',
              }],
            });
          }
          return new Response('upstream unavailable', { status: 503 });
        }
        if (u.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
          return Response.json({ aud: clientA, azp: clientA, sub: 'u-ttl', expires_in: '3599' });
        }
        const enc = new TextEncoder();
        return new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(enc.encode(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: 'ok [S1]' }] } }] })}\n\n`));
              controller.close();
            },
          }),
          { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
        );
      };

      const askTtl = (ip, question) =>
        ttlWorker.fetch(
          new Request('https://shaft-engine.mohab-mohieeldeen.workers.dev/api/gemini-proxy', {
            method: 'POST',
            headers: {
              Origin: 'https://docs.automatest.org',
              'Content-Type': 'application/json',
              'CF-Connecting-IP': ip,
              Authorization: 'Bearer tok-ttl',
            },
            body: JSON.stringify({ message: question, history: [], currentRoute: '/shaft/', productScope: 'shaft_engine' }),
          }),
          { GOOGLE_OAUTH_CLIENT_ID: clientA, GEMINI_API_KEY: 'test-ttl-key' },
        );

      const r1 = await askTtl('198.51.100.60', 'alpha marker');
      const t1 = await r1.text();
      if (r1.status !== 200 || indexFetchCount !== 1 || !t1.includes('V1 Index')) {
        throw new Error(`Expected initial non-ASSETS loadIndex to fetch v1 once, got status=${r1.status}, count=${indexFetchCount}, body=${t1}`);
      }

      // Within TTL: reuses cached index without another upstream fetch
      fakeNow += 9 * 60_000;
      const r2 = await askTtl('198.51.100.61', 'alpha marker');
      await r2.text();
      if (r2.status !== 200 || indexFetchCount !== 1) {
        throw new Error(`Expected cachedIndex hit inside TTL, got status=${r2.status}, count=${indexFetchCount}`);
      }

      // Past TTL: concurrent requests share one in-flight refresh and update to v2
      fakeNow += 2 * 60_000;
      indexMode = 'v2-slow';
      const p3 = askTtl('198.51.100.62', 'beta marker');
      const p4 = askTtl('198.51.100.63', 'beta marker');
      for (let i = 0; i < 50 && !releaseSlowFetch; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      if (!releaseSlowFetch || indexFetchCount !== 2) {
        throw new Error(`Expected single deduped refresh fetch on concurrent expiry, got count=${indexFetchCount}, started=${Boolean(releaseSlowFetch)}`);
      }
      releaseSlowFetch();
      const [r3, r4] = await Promise.all([p3, p4]);
      const [t3, t4] = await Promise.all([r3.text(), r4.text()]);
      if (r3.status !== 200 || r4.status !== 200 || !t3.includes('V2 Index') || !t4.includes('V2 Index')) {
        throw new Error(`Expected refreshed v2 index for concurrent callers, got ${r3.status}/${r4.status}`);
      }

      // Past TTL again + upstream 503: falls back cleanly to stale v2 cached payload
      fakeNow += 11 * 60_000;
      indexMode = 'error';
      const r5 = await askTtl('198.51.100.64', 'beta marker');
      const t5 = await r5.text();
      if (r5.status !== 200 || !t5.includes('V2 Index') || indexFetchCount <= 2) {
        throw new Error(`Expected stale-on-error fallback to v2 after TTL expiry, got status=${r5.status}, count=${indexFetchCount}, body=${t5}`);
      }

      // Immediately after failed refresh (same fakeNow): cachedIndexFetchedAt must NOT have advanced, so next call retries and gets v3
      const afterErrCount = indexFetchCount;
      indexMode = 'v3';
      const r6 = await askTtl('198.51.100.65', 'gamma marker');
      const t6 = await r6.text();
      if (r6.status !== 200 || !t6.includes('V3 Index') || indexFetchCount !== afterErrCount + 1) {
        throw new Error(`Expected immediate retry without advancing cachedIndexFetchedAt, got status=${r6.status}, count=${indexFetchCount} (was ${afterErrCount}), body=${t6}`);
      }
    } finally {
      Date.now = origNow;
    }
  }

  // 21. #1300 safe prep: parseTokenInfoExpiresIn and opt-in REQUIRE_OAUTH_AUDIENCE fail-closed guard (production default unchanged)
  {
    const { parseTokenInfoExpiresIn, verifyGoogleIdentity } = await import('../worker/index.js');
    if (
      parseTokenInfoExpiresIn('3599') !== 3599 ||
      parseTokenInfoExpiresIn(120) !== 120 ||
      parseTokenInfoExpiresIn('0') !== null ||
      parseTokenInfoExpiresIn(-5) !== null ||
      parseTokenInfoExpiresIn('   ') !== null ||
      parseTokenInfoExpiresIn('NaN') !== null ||
      parseTokenInfoExpiresIn(null) !== null ||
      parseTokenInfoExpiresIn(undefined) !== null ||
      parseTokenInfoExpiresIn({}) !== null
    ) {
      throw new Error('parseTokenInfoExpiresIn failed boundary validation');
    }

    let userinfoCalls = 0;
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-no-exp' });
      }
      if (u.startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
        userinfoCalls += 1;
        return Response.json({ sub: 'u-fallback', email: 'dev@example.org' });
      }
      throw new Error(`Unexpected fetch URL in test 21: ${u}`);
    };

    // Default (REQUIRE_OAUTH_AUDIENCE unset): preserves existing userinfo fallback when client ID is unset
    const defaultIdentity = await verifyGoogleIdentity('Bearer tok-default', {});
    if (!defaultIdentity || defaultIdentity.sub !== 'u-fallback' || userinfoCalls !== 1) {
      throw new Error(`Expected default unset env to preserve userinfo fallback, got ${JSON.stringify(defaultIdentity)}`);
    }

    // Opt-in REQUIRE_OAUTH_AUDIENCE='true': unset client ID fails closed outside development
    const strictUnset = await verifyGoogleIdentity('Bearer tok-strict', { REQUIRE_OAUTH_AUDIENCE: 'true' });
    if (strictUnset !== null || userinfoCalls !== 1) {
      throw new Error(`Expected REQUIRE_OAUTH_AUDIENCE=true with unset client ID to fail closed without calling userinfo, got ${JSON.stringify(strictUnset)}, userinfoCalls=${userinfoCalls}`);
    }

    // Opt-in REQUIRE_OAUTH_AUDIENCE='true' inside development: allows dev fallback
    const strictDev = await verifyGoogleIdentity('Bearer tok-dev', { REQUIRE_OAUTH_AUDIENCE: 'true', ENVIRONMENT: 'development' });
    if (!strictDev || strictDev.sub !== 'u-fallback' || userinfoCalls !== 2) {
      throw new Error(`Expected development environment to allow userinfo fallback, got ${JSON.stringify(strictDev)}`);
    }

    // Opt-in REQUIRE_OAUTH_AUDIENCE='true' with allowlist: rejects tokeninfo missing expires_in
    const strictNoExp = await verifyGoogleIdentity('Bearer tok-no-exp', { REQUIRE_OAUTH_AUDIENCE: 'true', GOOGLE_OAUTH_CLIENT_ID: clientA });
    if (strictNoExp !== null) {
      throw new Error(`Expected REQUIRE_OAUTH_AUDIENCE=true to reject tokeninfo missing expires_in, got ${JSON.stringify(strictNoExp)}`);
    }

    // Default (REQUIRE_OAUTH_AUDIENCE unset) with allowlist: preserves existing behavior when expires_in is omitted
    const defaultNoExp = await verifyGoogleIdentity('Bearer tok-no-exp', { GOOGLE_OAUTH_CLIENT_ID: clientA });
    if (!defaultNoExp || defaultNoExp.sub !== 'u-no-exp') {
      throw new Error(`Expected default mode to preserve existing optional expires_in behavior, got ${JSON.stringify(defaultNoExp)}`);
    }

    // Opt-in REQUIRE_OAUTH_AUDIENCE='true' inside development with allowlist: preserves optional expires_in
    const devAllowNoExp = await verifyGoogleIdentity('Bearer tok-no-exp', {
      REQUIRE_OAUTH_AUDIENCE: 'true',
      ENVIRONMENT: 'development',
      GOOGLE_OAUTH_CLIENT_ID: clientA,
    });
    if (!devAllowNoExp || devAllowNoExp.sub !== 'u-no-exp') {
      throw new Error(`Expected development mode to waive strict expires_in, got ${JSON.stringify(devAllowNoExp)}`);
    }

    // Opt-in REQUIRE_OAUTH_AUDIENCE='true' with valid expires_in: succeeds
    globalThis.fetch = async (url) => {
      if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
        return Response.json({ aud: clientA, azp: clientA, sub: 'u-with-exp', expires_in: '3599' });
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    };
    const strictWithExp = await verifyGoogleIdentity('Bearer tok-with-exp', {
      REQUIRE_OAUTH_AUDIENCE: 'true',
      GOOGLE_OAUTH_CLIENT_ID: clientA,
    });
    if (!strictWithExp || strictWithExp.sub !== 'u-with-exp') {
      throw new Error(`Expected REQUIRE_OAUTH_AUDIENCE=true with valid expires_in to pass, got ${JSON.stringify(strictWithExp)}`);
    }

    // End-to-end /api/gemini-proxy returns HTTP 401 with zero upstream fetch calls when REQUIRE_OAUTH_AUDIENCE='true' and GOOGLE_OAUTH_CLIENT_ID is unset
    let strictRouteFetchCalls = 0;
    globalThis.fetch = async (url) => {
      strictRouteFetchCalls += 1;
      if (String(url).startsWith('https://openidconnect.googleapis.com/v1/userinfo')) {
        return Response.json({ sub: 'u-must-not-accept', email: 'bad@example.org' });
      }
      return Response.json({ aud: clientA, azp: clientA, sub: 'u-with-exp', expires_in: '3599' });
    };
    const strictProxyRes = await worker.fetch(
      new Request('https://shaft-engine.mohab-mohieeldeen.workers.dev/api/gemini-proxy', {
        method: 'POST',
        headers: {
          Origin: 'https://docs.automatest.org',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.77',
          Authorization: 'Bearer tok-strict-route',
        },
        body: JSON.stringify({ message: 'test', history: [], currentRoute: '/shaft/', productScope: 'shaft_engine' }),
      }),
      { REQUIRE_OAUTH_AUDIENCE: 'true', GEMINI_API_KEY: 'test-key' },
    );
    if (strictProxyRes.status !== 401 || strictRouteFetchCalls !== 0) {
      throw new Error(`Expected /api/gemini-proxy to fail closed with 401 and 0 fetches, got status=${strictProxyRes.status}, fetches=${strictRouteFetchCalls}`);
    }
  }
} finally {
  globalThis.fetch = originalFetch;
}

console.log('Cloudflare AutoBot and multi-provider /api/llm-proxy route checks passed.');

const docsDomainPreflight = await worker.fetch(
  new Request(API_URL, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://docs.automatest.org',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type, authorization',
    },
  }),
  {},
  {},
);
if (docsDomainPreflight.status !== 204 || docsDomainPreflight.headers.get('Access-Control-Allow-Origin') !== 'https://docs.automatest.org') {
  throw new Error('Expected Worker AutoBot preflight to allow https://docs.automatest.org.');
}
