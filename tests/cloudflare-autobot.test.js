import {onRequest} from '../functions/api/gemini-proxy.js';
import worker from '../worker/index.js';

const GUIDE_ORIGIN = 'https://shafthq.github.io';
const WORKER_ORIGIN = 'https://shaft-engine.mohab-mohieeldeen.workers.dev';
const API_URL = `${WORKER_ORIGIN}/api/gemini-proxy`;

const response = await onRequest({
  request: new Request(API_URL, {
    method: 'GET',
  }),
  env: {},
});

if (response.status !== 405) {
  throw new Error(`Expected Cloudflare AutoBot route to reject GET with 405, got ${response.status}.`);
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
    ASSETS: {
      fetch: async () => new Response(JSON.stringify([]), {
        headers: { 'Content-Type': 'application/json' },
      }),
    },
  },
  {},
);

if (workerPostResponse.status !== 503) {
  throw new Error(`Expected Worker AutoBot POST without GEMINI_API_KEY or user Bearer token to return 503, got ${workerPostResponse.status}.`);
}

if (workerPostResponse.headers.get('Access-Control-Allow-Origin') !== GUIDE_ORIGIN) {
  throw new Error('Expected Worker AutoBot POST responses to allow the GitHub Pages origin.');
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
    calls.push({ url: String(url), headers: init?.headers || {} });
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
  if (!calls[1].url.includes('/models/gemini-2.5-flash:streamGenerateContent')) {
    throw new Error(`Expected 404 fallback to target gemini-2.5-flash, got ${calls[1].url}.`);
  }

  globalThis.fetch = async () => new Response('quota exceeded', { status: 429 });
  const rateLimitedRes = await worker.fetch(
    new Request(API_URL, {
      method: 'POST',
      headers: {
        Origin: GUIDE_ORIGIN,
        'Content-Type': 'application/json',
        Authorization: 'Bearer ya29.test_user_token',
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
} finally {
  globalThis.fetch = originalFetch;
}

console.log('Cloudflare AutoBot route checks passed.');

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
