import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  ALLOWED_UPSTREAM_URLS,
  MAX_INSTALLER_BYTES,
  handleInstallRequest,
  onRequest,
  onRequestGet,
  onRequestHead,
} from '../functions/install.js';
import { onRequestGet as onPs1Get } from '../functions/install.ps1.js';

test('ALLOWED_UPSTREAM_URLS is an immutable frozen array', () => {
  assert.equal(Array.isArray(ALLOWED_UPSTREAM_URLS), true);
  assert.equal(Object.isFrozen(ALLOWED_UPSTREAM_URLS), true);
  assert.deepEqual(ALLOWED_UPSTREAM_URLS, [
    'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install',
    'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1',
  ]);
  assert.throws(() => {
    ALLOWED_UPSTREAM_URLS.push('https://evil.example/install');
  }, TypeError);
});

test('functions/install.js serves LF-normalized 200 response with redirect:error, SHA-256 ETag, exact 512 KiB pass, and strict local 304', async () => {
  const origFetch = globalThis.fetch;
  const sampleScript = '#!/bin/sh\r\necho "ChaosEngine"\r\n';
  const expectedNormalized = '#!/bin/sh\necho "ChaosEngine"\n';
  const expectedHash = crypto.createHash('sha256').update(expectedNormalized, 'utf8').digest('hex');
  const expectedEtag = `"sha256-${expectedHash}"`;

  try {
    const fetchCalls = [];
    globalThis.fetch = async (url, init = {}) => {
      fetchCalls.push({ url: String(url), init });
      return new Response(sampleScript, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    };

    const res = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(fetchCalls[0].url, 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install');
    assert.equal(fetchCalls[0].init.redirect, 'error');
    assert.equal(fetchCalls[0].init.headers['If-None-Match'], undefined);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Type'), 'text/plain; charset=utf-8');
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(res.headers.get('Cache-Control'), 'no-store, max-age=0');
    assert.equal(res.headers.get('ETag'), expectedEtag);
    assert.equal(res.headers.get('X-Installer-SHA256'), expectedHash);
    assert.equal(res.headers.get('Vary'), 'Accept');
    assert.equal(await res.text(), expectedNormalized);

    // Exact 512 KiB payload passes
    const exactMaxScript = `#!/bin/sh\n${'a'.repeat(MAX_INSTALLER_BYTES - 10)}`;
    assert.equal(Buffer.byteLength(exactMaxScript, 'utf8'), MAX_INSTALLER_BYTES);
    globalThis.fetch = async () =>
      new Response(exactMaxScript, {
        status: 200,
        headers: { 'Content-Length': String(MAX_INSTALLER_BYTES) },
      });
    const exactMaxRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(exactMaxRes.status, 200);
    assert.equal((await exactMaxRes.text()).length, MAX_INSTALLER_BYTES);

    // Restore sampleScript mock for HEAD & 304 checks
    globalThis.fetch = async (url, init = {}) => {
      fetchCalls.push({ url: String(url), init });
      return new Response(sampleScript, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    };

    // HEAD returns empty body with matching ETag and digest header
    const headRes = await onRequestHead({
      request: new Request('https://docs.automatest.org/install', { method: 'HEAD' }),
    });
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get('ETag'), expectedEtag);
    assert.equal(headRes.headers.get('X-Installer-SHA256'), expectedHash);
    assert.equal(await headRes.text(), '');

    // Exact matching strict SHA-256 If-None-Match returns local 304 without forwarding header upstream
    const notModRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', {
        method: 'GET',
        headers: { 'If-None-Match': expectedEtag },
      }),
    });
    assert.equal(fetchCalls.at(-1).init.headers['If-None-Match'], undefined);
    assert.equal(notModRes.status, 304);
    assert.equal(notModRes.headers.get('ETag'), expectedEtag);
    assert.equal(notModRes.headers.get('X-Installer-SHA256'), expectedHash);

    // Spoofed/malformed If-None-Match is never forwarded upstream and never reflected
    for (const spoofed of ['"evil-etag"', `W/${expectedEtag}`, '*', `${expectedEtag}, "other"`]) {
      const spoofRes = await onRequestGet({
        request: new Request('https://docs.automatest.org/install', {
          method: 'GET',
          headers: { 'If-None-Match': spoofed },
        }),
      });
      assert.equal(fetchCalls.at(-1).init.headers['If-None-Match'], undefined);
      assert.equal(spoofRes.status, 200);
      assert.equal(spoofRes.headers.get('ETag'), expectedEtag);
    }
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('functions/install.js rejects disallowed upstreamUrl, redirects, non-200, oversized bodies, BOM/uppercase HTML 200, streaming timeouts, and unsupported methods', async () => {
  const origFetch = globalThis.fetch;
  try {
    // Disallowed method -> 405
    const postRes = await onRequest({
      request: new Request('https://docs.automatest.org/install', { method: 'POST' }),
    });
    assert.equal(postRes.status, 405);
    assert.equal(postRes.headers.get('Allow'), 'GET, HEAD');

    // Disallowed upstreamUrl -> 500 without calling fetch
    let calledOnInvalid = false;
    globalThis.fetch = async () => {
      calledOnInvalid = true;
      return new Response('ok', { status: 200 });
    };
    const badUpstream = await handleInstallRequest(
      new Request('https://docs.automatest.org/install', { method: 'GET' }),
      'https://evil.example/install',
    );
    assert.equal(badUpstream.status, 500);
    assert.equal(calledOnInvalid, false);

    // Redirect rejected under redirect:'error' -> 502
    globalThis.fetch = async (_url, init) => {
      assert.equal(init.redirect, 'error');
      throw new TypeError('Failed to fetch: redirect mode is error');
    };
    const redirectRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(redirectRes.status, 502);

    // Non-200 upstream statuses (including 204, 206, 304, 404, 503) -> cancel body & fail closed 502
    for (const status of [204, 206, 304, 404, 503]) {
      let bodyCancelled = false;
      const body =
        status === 204 || status === 304
          ? null
          : new ReadableStream({
              start(controller) {
                controller.enqueue(new TextEncoder().encode('err'));
              },
              cancel() {
                bodyCancelled = true;
              },
            });
      globalThis.fetch = async () => new Response(body, { status });
      const res = await onRequestGet({
        request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
      });
      assert.equal(res.status, 502, `Expected 502 for upstream status ${status}, got ${res.status}`);
      if (body !== null) {
        assert.equal(bodyCancelled, true, `Expected non-200 (${status}) body stream to be cancelled`);
      }
      assert.match(await res.text(), new RegExp(`HTTP ${status}.*Fail-closed`));
    }

    // Oversized Content-Length -> cancel body & fail closed 502
    let clCancelled = false;
    globalThis.fetch = async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode('tiny'));
          },
          cancel() {
            clCancelled = true;
          },
        }),
        {
          status: 200,
          headers: { 'Content-Length': String(MAX_INSTALLER_BYTES + 1) },
        },
      );
    const oversizedHeaderRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(oversizedHeaderRes.status, 502);
    assert.equal(clCancelled, true);
    assert.match(await oversizedHeaderRes.text(), /exceeds .* byte limit/);

    // Oversized streamed body without Content-Length -> cancels stream & fails closed 502
    let streamCancelled = false;
    globalThis.fetch = async () => {
      const chunk = new Uint8Array(128 * 1024).fill(65);
      let emitted = 0;
      const body = new ReadableStream({
        pull(controller) {
          emitted += 1;
          controller.enqueue(chunk);
          if (emitted >= 8) controller.close();
        },
        cancel() {
          streamCancelled = true;
        },
      });
      return new Response(body, { status: 200 });
    };
    const oversizedStreamRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(oversizedStreamRes.status, 502);
    assert.equal(streamCancelled, true);

    // HTML 200 error pages including UTF-8 BOM and uppercase tags -> fail closed 502
    for (const htmlBody of [
      '<!DOCTYPE html><html><body>Error</body></html>',
      '  <html lang="en"><body>Oops</body></html>',
      '\uFEFF<!DOCTYPE HTML><HTML><BODY>Gateway Error</BODY></HTML>',
      '\uFEFF  <HTML><BODY>Oops</BODY></HTML>',
    ]) {
      globalThis.fetch = async () => new Response(htmlBody, { status: 200 });
      const htmlRes = await onRequestGet({
        request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
      });
      assert.equal(htmlRes.status, 502);
      assert.match(await htmlRes.text(), /HTML instead of script text/);
    }

    // Fetch timeout AbortError -> 504
    globalThis.fetch = async () => {
      const err = new Error('aborted');
      err.name = 'AbortError';
      throw err;
    };
    const timeoutRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(timeoutRes.status, 504);

    // Slowloris / stalled 200 streaming body -> hits outer timeout, cancels reader, returns 504
    let stalledCancelled = false;
    globalThis.fetch = async () => {
      let sentFirst = false;
      const body = new ReadableStream({
        pull(controller) {
          if (!sentFirst) {
            sentFirst = true;
            controller.enqueue(new TextEncoder().encode('#!/bin/sh\n'));
            return undefined;
          }
          // Stall indefinitely until cancelled by AbortController timer
          return new Promise(() => {});
        },
        cancel() {
          stalledCancelled = true;
        },
      });
      return new Response(body, { status: 200 });
    };
    const stalledRes = await handleInstallRequest(
      new Request('https://docs.automatest.org/install', { method: 'GET' }),
      ALLOWED_UPSTREAM_URLS[0],
      { timeoutMs: 40 },
    );
    assert.equal(stalledRes.status, 504);
    assert.equal(stalledCancelled, true);
    assert.match(await stalledRes.text(), /timed out/);

    // install.ps1 parity shim targets allowlisted main/install.ps1
    let ps1Url = '';
    globalThis.fetch = async (url) => {
      ps1Url = String(url);
      return new Response('Write-Host "ChaosEngine"\n', { status: 200 });
    };
    const ps1Res = await onPs1Get({
      request: new Request('https://docs.automatest.org/install.ps1', { method: 'GET' }),
    });
    assert.equal(ps1Url, 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1');
    assert.equal(ps1Res.status, 200);

    // Browser HTML navigation to /install redirects 302 -> /chaos/install/quickstart without fetching upstream
    let fetchedOnHtml = false;
    globalThis.fetch = async () => {
      fetchedOnHtml = true;
      return new Response('#!/bin/sh\n', { status: 200 });
    };
    for (const method of ['GET', 'HEAD']) {
      const htmlNavRes = await handleInstallRequest(
        new Request('https://docs.automatest.org/install', {
          method,
          headers: { Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
        }),
      );
      assert.equal(htmlNavRes.status, 302);
      assert.equal(htmlNavRes.headers.get('Location'), '/chaos/install/quickstart');
      assert.equal(htmlNavRes.headers.get('Vary'), 'Accept');
      assert.equal(fetchedOnHtml, false);
      assert.equal(await htmlNavRes.text(), '');
    }

    // CLI Accept: */*, RFC 9110 q=0/lower-priority/malformed Accept, and /install.ps1 keep serving script text (200 + Vary: Accept)
    globalThis.fetch = async () => new Response('#!/bin/sh\necho ok\n', { status: 200 });
    for (const accept of [
      '*/*',
      'text/html;q=0',
      'application/json, text/html;q=0',
      'text/plain;q=1.0, text/html;q=0.5',
      'text/html;q=0.9, */*;q=1.0',
      'application/text/html',
      'text/html, text/plain',
      'text/html;q=invalid',
      'text/html;q=0.9, text/plain;q=0.5, text/plain;q=1.0',
      'text/html;q=0, text/html;q=1',
      'text/html;q=1, text/html;q=0',
      'text/html;q=1.5',
      'text/html;q=0x1',
      'text/html;foo="a,b";q=0',
      'text/html;q=0.8, text/html;level=1;q=0',
    ]) {
      const cliRes = await onRequestGet({
        request: new Request('https://docs.automatest.org/install', {
          method: 'GET',
          headers: { Accept: accept },
        }),
      });
      assert.equal(cliRes.status, 200, `Expected 200 for Accept: ${accept}`);
      assert.equal(cliRes.headers.get('Vary'), 'Accept', `Expected Vary: Accept for ${accept}`);
    }
    const postVaryRes = await onRequest({
      request: new Request('https://docs.automatest.org/install', { method: 'POST' }),
    });
    assert.equal(postVaryRes.status, 405);
    assert.equal(postVaryRes.headers.get('Vary'), 'Accept');
    const ps1HtmlRes = await onPs1Get({
      request: new Request('https://docs.automatest.org/install.ps1', {
        method: 'GET',
        headers: { Accept: 'text/html' },
      }),
    });
    assert.equal(ps1HtmlRes.status, 200);
    assert.equal(ps1HtmlRes.headers.get('Vary'), 'Accept');
  } finally {
    globalThis.fetch = origFetch;
  }
});
