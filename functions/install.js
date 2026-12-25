/**
 * Cloudflare Pages Edge Function: GET/HEAD https://docs.automatest.org/install
 * Proxies AutomatestHQ/chaos-engine main/install (polyglot POSIX + PowerShell launcher)
 * with strict upstream URL allowlist, redirect denial, 512 KiB streaming ceiling,
 * HTML rejection, LF normalization, validated SHA-256 ETag, nosniff, and fail-closed diagnostics.
 */
const UPSTREAM_INSTALL_URL = 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install';
const UPSTREAM_INSTALL_PS1_URL = 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1';
export const ALLOWED_UPSTREAM_URLS = Object.freeze(
  new Set([UPSTREAM_INSTALL_URL, UPSTREAM_INSTALL_PS1_URL]),
);
export const MAX_INSTALLER_BYTES = 512 * 1024;
const UPSTREAM_TIMEOUT_MS = 5_000;
const STRICT_SHA256_ETAG_RE = /^"sha256-[0-9a-f]{64}"$/;
const HTML_DOC_RE = /^<\s*(?:!doctype|html)\b/i;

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

async function readBoundedText(response, maxBytes) {
  const clHeader = response.headers.get('Content-Length');
  if (clHeader !== null) {
    const parsedLen = Number(clHeader.trim());
    if (!Number.isFinite(parsedLen) || parsedLen < 0 || parsedLen > maxBytes) {
      return { ok: false, reason: 'oversized' };
    }
  }

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        const buf = value instanceof Uint8Array ? value : new Uint8Array(value);
        total += buf.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, reason: 'oversized' };
        }
        chunks.push(buf);
      }
    } finally {
      reader.releaseLock();
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, text: new TextDecoder('utf-8', { fatal: false }).decode(merged) };
  }

  const ab = await response.arrayBuffer();
  if (ab.byteLength > maxBytes) {
    return { ok: false, reason: 'oversized' };
  }
  return { ok: true, text: new TextDecoder('utf-8', { fatal: false }).decode(ab) };
}

export async function handleInstallRequest(request, upstreamUrl = UPSTREAM_INSTALL_URL) {
  const method = (request.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed. Use GET or HEAD.\n', {
      status: 405,
      headers: baseHeaders({ Allow: 'GET, HEAD' }),
    });
  }

  if (typeof upstreamUrl !== 'string' || !ALLOWED_UPSTREAM_URLS.has(upstreamUrl)) {
    return new Response('Invalid upstream installer target. Fail-closed.\n', {
      status: 500,
      headers: baseHeaders(),
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  let upstreamRes;
  try {
    upstreamRes = await fetch(upstreamUrl, {
      method: 'GET',
      redirect: 'error',
      headers: { Accept: 'text/plain' },
      signal: controller.signal,
    });
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    return new Response(
      isTimeout
        ? 'Upstream ChaosEngine installer timed out. Retry in a moment.\n'
        : 'Upstream ChaosEngine installer is unreachable or redirected. Fail-closed.\n',
      {
        status: isTimeout ? 504 : 502,
        headers: baseHeaders(),
      },
    );
  } finally {
    clearTimeout(timer);
  }

  if (upstreamRes.status !== 200) {
    return new Response(
      `Upstream ChaosEngine installer returned HTTP ${upstreamRes.status}. Fail-closed.\n`,
      {
        status: 502,
        headers: baseHeaders(),
      },
    );
  }

  let bounded;
  try {
    bounded = await readBoundedText(upstreamRes, MAX_INSTALLER_BYTES);
  } catch {
    return new Response('Failed to read upstream ChaosEngine installer stream. Fail-closed.\n', {
      status: 502,
      headers: baseHeaders(),
    });
  }

  if (!bounded.ok) {
    return new Response(
      `Upstream ChaosEngine installer exceeds ${MAX_INSTALLER_BYTES} byte limit. Fail-closed.\n`,
      {
        status: 502,
        headers: baseHeaders(),
      },
    );
  }

  const normalized = bounded.text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const trimmedStart = normalized.trimStart();
  if (!trimmedStart) {
    return new Response('Upstream ChaosEngine installer returned empty body. Fail-closed.\n', {
      status: 502,
      headers: baseHeaders(),
    });
  }
  if (HTML_DOC_RE.test(trimmedStart)) {
    return new Response('Upstream ChaosEngine installer returned HTML instead of script text. Fail-closed.\n', {
      status: 502,
      headers: baseHeaders(),
    });
  }

  const digest = await sha256Hex(normalized);
  const etag = `"sha256-${digest}"`;
  const incomingIfNoneMatch = (request.headers.get('If-None-Match') || '').trim();
  if (STRICT_SHA256_ETAG_RE.test(incomingIfNoneMatch) && incomingIfNoneMatch === etag) {
    return new Response(null, {
      status: 304,
      headers: baseHeaders({
        ETag: etag,
        'X-Installer-SHA256': digest,
      }),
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
