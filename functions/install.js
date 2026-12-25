/**
 * Cloudflare Pages Edge Function: GET/HEAD https://docs.automatest.org/install
 * Proxies AutomatestHQ/chaos-engine main/install (polyglot POSIX + PowerShell launcher)
 * with strict LF normalization, SHA-256 ETag, nosniff, and fail-closed upstream checks.
 */
const UPSTREAM_INSTALL_URL = 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install';
const UPSTREAM_TIMEOUT_MS = 10_000;

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function baseHeaders(extra = {}) {
  return {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...extra,
  };
}

export async function handleInstallRequest(request, upstreamUrl = UPSTREAM_INSTALL_URL) {
  const method = (request.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed. Use GET or HEAD.\n', {
      status: 405,
      headers: baseHeaders({ Allow: 'GET, HEAD' }),
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  const ifNoneMatch = request.headers.get('If-None-Match');

  let upstreamRes;
  try {
    upstreamRes = await fetch(upstreamUrl, {
      method: 'GET',
      headers: {
        Accept: 'text/plain',
        ...(ifNoneMatch ? { 'If-None-Match': ifNoneMatch } : {}),
      },
      signal: controller.signal,
    });
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    return new Response(
      isTimeout
        ? 'Upstream ChaosEngine installer timed out. Retry in a moment.\n'
        : 'Upstream ChaosEngine installer is unreachable. Fail-closed.\n',
      {
        status: isTimeout ? 504 : 502,
        headers: baseHeaders(),
      },
    );
  } finally {
    clearTimeout(timer);
  }

  if (upstreamRes.status === 304) {
    const etag = upstreamRes.headers.get('ETag') || ifNoneMatch || '';
    return new Response(null, {
      status: 304,
      headers: baseHeaders(etag ? { ETag: etag } : {}),
    });
  }

  if (!upstreamRes.ok) {
    return new Response(
      `Upstream ChaosEngine installer returned HTTP ${upstreamRes.status}. Fail-closed.\n`,
      {
        status: 502,
        headers: baseHeaders(),
      },
    );
  }

  const rawBody = await upstreamRes.text();
  const normalized = rawBody.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!normalized.trim()) {
    return new Response('Upstream ChaosEngine installer returned empty body. Fail-closed.\n', {
      status: 502,
      headers: baseHeaders(),
    });
  }

  const digest = await sha256Hex(normalized);
  const etag = `"sha256-${digest}"`;
  if (ifNoneMatch && ifNoneMatch.trim() === etag) {
    return new Response(null, {
      status: 304,
      headers: baseHeaders({ ETag: etag }),
    });
  }

  return new Response(method === 'HEAD' ? null : normalized, {
    status: 200,
    headers: baseHeaders({
      ETag: etag,
      'X-Installer-SHA256': digest,
    }),
  });
}

export async function onRequest(context) {
  return handleInstallRequest(context.request, UPSTREAM_INSTALL_URL);
}

export async function onRequestGet(context) {
  return handleInstallRequest(context.request, UPSTREAM_INSTALL_URL);
}

export async function onRequestHead(context) {
  return handleInstallRequest(context.request, UPSTREAM_INSTALL_URL);
}
