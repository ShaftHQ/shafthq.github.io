/**
 * Cloudflare Pages Edge Function: GET/HEAD https://docs.automatest.org/install
 * Proxies AutomatestHQ/chaos-engine main/install (polyglot POSIX + PowerShell launcher)
 * with strict upstream URL allowlist, redirect denial, 512 KiB streaming ceiling,
 * end-to-end fetch+body timeout, HTML rejection, LF normalization, validated SHA-256 ETag,
 * nosniff, and fail-closed diagnostics.
 */
const UPSTREAM_INSTALL_URL = 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install';
const UPSTREAM_INSTALL_PS1_URL = 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1';
const ALLOWED_UPSTREAM_SET = new Set([UPSTREAM_INSTALL_URL, UPSTREAM_INSTALL_PS1_URL]);
export const ALLOWED_UPSTREAM_URLS = Object.freeze([...ALLOWED_UPSTREAM_SET]);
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
    Vary: 'Accept',
    ...extra,
  };
}

function prefersHtmlAccept(acceptHeader) {
  if (!acceptHeader) return false;
  let htmlQ = 0;
  let htmlSpec = -1;
  let plainQ = 0;
  let plainSpec = -1;
  for (const rawEntry of acceptHeader.split(',')) {
    const parts = rawEntry.split(';').map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) continue;
    const range = parts[0].toLowerCase();
    let q = 1;
    for (const param of parts.slice(1)) {
      const eq = param.indexOf('=');
      if (eq === -1) continue;
      if (param.slice(0, eq).trim().toLowerCase() === 'q') {
        const parsed = Number(param.slice(eq + 1).trim());
        q = Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0;
      }
    }
    if (range === 'text/html' && 2 > htmlSpec) {
      htmlSpec = 2;
      htmlQ = q;
    } else if (range === 'text/*' && 1 > htmlSpec) {
      htmlSpec = 1;
      htmlQ = q;
    } else if (range === '*/*' && 0 > htmlSpec) {
      htmlSpec = 0;
      htmlQ = q;
    }
    if (range === 'text/plain' && 2 > plainSpec) {
      plainSpec = 2;
      plainQ = q;
    } else if (range === 'text/*' && 1 > plainSpec) {
      plainSpec = 1;
      plainQ = q;
    } else if (range === '*/*' && 0 > plainSpec) {
      plainSpec = 0;
      plainQ = q;
    }
  }
  return htmlSpec === 2 && htmlQ > 0 && htmlQ > plainQ;
}

function makeAbortError() {
  const err = new Error('Upstream installer read aborted due to timeout');
  err.name = 'AbortError';
  return err;
}

async function readBoundedText(response, maxBytes, signal) {
  const clHeader = response.headers.get('Content-Length');
  if (clHeader !== null) {
    const parsedLen = Number(clHeader.trim());
    if (!Number.isFinite(parsedLen) || parsedLen < 0 || parsedLen > maxBytes) {
      await response.body?.cancel?.().catch(() => {});
      return { ok: false, reason: 'oversized' };
    }
  }

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    const onAbort = () => {
      reader.cancel().catch(() => {});
    };
    if (signal) {
      if (signal.aborted) {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
        throw makeAbortError();
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    try {
      while (true) {
        const readPromise = reader.read();
        const { done, value } = signal
          ? await Promise.race([
              readPromise,
              new Promise((_, reject) => {
                if (signal.aborted) {
                  reject(makeAbortError());
                } else {
                  signal.addEventListener('abort', () => reject(makeAbortError()), { once: true });
                }
              }),
            ])
          : await readPromise;
        if (signal?.aborted) {
          await reader.cancel().catch(() => {});
          throw makeAbortError();
        }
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
    } catch (err) {
      await reader.cancel().catch(() => {});
      throw signal?.aborted ? makeAbortError() : err;
    } finally {
      if (signal) signal.removeEventListener('abort', onAbort);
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

  if (signal?.aborted) {
    throw makeAbortError();
  }
  const ab = await response.arrayBuffer();
  if (signal?.aborted) {
    throw makeAbortError();
  }
  if (ab.byteLength > maxBytes) {
    return { ok: false, reason: 'oversized' };
  }
  return { ok: true, text: new TextDecoder('utf-8', { fatal: false }).decode(ab) };
}

export async function handleInstallRequest(
  request,
  upstreamUrl = UPSTREAM_INSTALL_URL,
  options = {},
) {
  const method = (request.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed. Use GET or HEAD.\n', {
      status: 405,
      headers: baseHeaders({ Allow: 'GET, HEAD' }),
    });
  }

  if (typeof upstreamUrl !== 'string' || !ALLOWED_UPSTREAM_SET.has(upstreamUrl)) {
    return new Response('Invalid upstream installer target. Fail-closed.\n', {
      status: 500,
      headers: baseHeaders(),
    });
  }

  const acceptHeader = request.headers.get('Accept') || '';
  if (upstreamUrl === UPSTREAM_INSTALL_URL && prefersHtmlAccept(acceptHeader)) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: '/chaos/install/quickstart',
        Vary: 'Accept',
        'Cache-Control': 'no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }

  const rawTimeout = options?.timeoutMs;
  const timeoutMs =
    typeof rawTimeout === 'number' && Number.isFinite(rawTimeout) && rawTimeout > 0
      ? Math.min(rawTimeout, UPSTREAM_TIMEOUT_MS)
      : UPSTREAM_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let bounded;
  try {
    let upstreamRes;
    try {
      upstreamRes = await fetch(upstreamUrl, {
        method: 'GET',
        redirect: 'error',
        headers: { Accept: 'text/plain' },
        signal: controller.signal,
      });
    } catch (err) {
      const isTimeout = err?.name === 'AbortError' || controller.signal.aborted;
      return new Response(
        isTimeout
          ? 'Upstream ChaosEngine installer timed out. Retry in a moment.\n'
          : 'Upstream ChaosEngine installer is unreachable or redirected. Fail-closed.\n',
        {
          status: isTimeout ? 504 : 502,
          headers: baseHeaders(),
        },
      );
    }

    if (upstreamRes.status !== 200) {
      await upstreamRes.body?.cancel?.().catch(() => {});
      return new Response(
        `Upstream ChaosEngine installer returned HTTP ${upstreamRes.status}. Fail-closed.\n`,
        {
          status: 502,
          headers: baseHeaders(),
        },
      );
    }

    try {
      bounded = await readBoundedText(upstreamRes, MAX_INSTALLER_BYTES, controller.signal);
    } catch (err) {
      const isTimeout = err?.name === 'AbortError' || controller.signal.aborted;
      return new Response(
        isTimeout
          ? 'Upstream ChaosEngine installer timed out. Retry in a moment.\n'
          : 'Failed to read upstream ChaosEngine installer stream. Fail-closed.\n',
        {
          status: isTimeout ? 504 : 502,
          headers: baseHeaders(),
        },
      );
    }
  } finally {
    clearTimeout(timer);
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
  const trimmedNoBom = normalized.replace(/^\uFEFF+/, '').trimStart();
  if (!trimmedNoBom) {
    return new Response('Upstream ChaosEngine installer returned empty body. Fail-closed.\n', {
      status: 502,
      headers: baseHeaders(),
    });
  }
  if (HTML_DOC_RE.test(trimmedNoBom)) {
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
