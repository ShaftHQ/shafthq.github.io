import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { onRequest, onRequestGet, onRequestHead } from '../functions/install.js';
import { onRequestGet as onPs1Get } from '../functions/install.ps1.js';

test('functions/install.js serves LF-normalized 200 response with SHA-256 ETag and security headers', async () => {
  const origFetch = globalThis.fetch;
  const sampleScript = '#!/bin/sh\r\necho "ChaosEngine"\r\n';
  const expectedNormalized = '#!/bin/sh\necho "ChaosEngine"\n';
  const expectedHash = crypto.createHash('sha256').update(expectedNormalized, 'utf8').digest('hex');

  try {
    let seenUrl = '';
    globalThis.fetch = async (url) => {
      seenUrl = String(url);
      return new Response(sampleScript, { status: 200, headers: { 'Content-Type': 'text/plain' } });
    };

    const res = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(seenUrl, 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Type'), 'text/plain; charset=utf-8');
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(res.headers.get('Cache-Control'), 'no-store, max-age=0');
    assert.equal(res.headers.get('ETag'), `"sha256-${expectedHash}"`);
    assert.equal(res.headers.get('X-Installer-SHA256'), expectedHash);
    assert.equal(await res.text(), expectedNormalized);

    // HEAD returns empty body with matching ETag
    const headRes = await onRequestHead({
      request: new Request('https://docs.automatest.org/install', { method: 'HEAD' }),
    });
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get('ETag'), `"sha256-${expectedHash}"`);
    assert.equal(await headRes.text(), '');

    // If-None-Match matching computed SHA-256 ETag returns 304
    const notModRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', {
        method: 'GET',
        headers: { 'If-None-Match': `"sha256-${expectedHash}"` },
      }),
    });
    assert.equal(notModRes.status, 304);
    assert.equal(notModRes.headers.get('ETag'), `"sha256-${expectedHash}"`);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('functions/install.js honors upstream 304, rejects POST with 405, and fails closed on 404/5xx/abort', async () => {
  const origFetch = globalThis.fetch;
  try {
    const postRes = await onRequest({
      request: new Request('https://docs.automatest.org/install', { method: 'POST' }),
    });
    assert.equal(postRes.status, 405);
    assert.equal(postRes.headers.get('Allow'), 'GET, HEAD');

    globalThis.fetch = async () => new Response(null, { status: 304, headers: { ETag: '"upstream-etag"' } });
    const upstream304 = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', {
        method: 'GET',
        headers: { 'If-None-Match': '"upstream-etag"' },
      }),
    });
    assert.equal(upstream304.status, 304);
    assert.equal(upstream304.headers.get('ETag'), '"upstream-etag"');

    globalThis.fetch = async () => new Response('Server Error', { status: 503 });
    const upstream5xx = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(upstream5xx.status, 502);
    assert.match(await upstream5xx.text(), /HTTP 503.*Fail-closed/);

    globalThis.fetch = async () => {
      const err = new Error('aborted');
      err.name = 'AbortError';
      throw err;
    };
    const timeoutRes = await onRequestGet({
      request: new Request('https://docs.automatest.org/install', { method: 'GET' }),
    });
    assert.equal(timeoutRes.status, 504);

    // install.ps1 parity shim targets main/install.ps1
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
  } finally {
    globalThis.fetch = origFetch;
  }
});
