import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import type { ApiErrorEnvelope } from '../src/http/envelope';
import { createLogger } from '../src/log';
import type { HealthService } from '../src/services/healthService';
import { escapeHtml, injectHeadMeta } from '../src/spa/headInjector';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const realWebIndexHtml = readFileSync(
  path.resolve(testDir, '../../web/index.html'),
  'utf8',
);

const stubHealthService: HealthService = {
  getLiveness: () => ({
    status: 'alive',
    service: 'xilvoraink-server',
    timestamp: '2026-05-01T00:00:00.000Z',
  }),
  getReadiness: async () => ({
    ready: true,
    status: 'ready',
    database: 'connected',
    migrationsApplied: 1,
    timestamp: '2026-05-01T00:00:00.000Z',
  }),
};

const silentLogger = createLogger({
  stdout: { write: () => {} },
  stderr: { write: () => {} },
});

describe('escapeHtml & injectHeadMeta', () => {
  it('escapes all 5 HTML metacharacters cleanly', () => {
    expect(escapeHtml(`<script src="x.js" data-a='1'>a & b</script>`)).toBe(
      '&lt;script src=&quot;x.js&quot; data-a=&#39;1&#39;&gt;a &amp; b&lt;/script&gt;',
    );
  });

  it('rewrites hardcoded demo.xilvora.ink canonical and og:url even when no custom meta is supplied', () => {
    const html = injectHeadMeta(
      realWebIndexHtml,
      'https://xilvoraink.ideasfreshly.store/',
    );

    expect(html).not.toContain('demo.xilvora.ink');
    expect(html).toContain(
      '<meta property="og:url" content="https://xilvoraink.ideasfreshly.store/" />',
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://xilvoraink.ideasfreshly.store/" />',
    );
  });

  it('escapes XSS payloads, preserves $ replacement tokens, and injects Google Scholar citation_* tags', () => {
    const html = injectHeadMeta(
      realWebIndexHtml,
      'https://xilvoraink.ideasfreshly.store',
      {
        title: 'Pricing $100 & $& Bonds </title><script>alert("xss")</script>',
        description: 'Monograph on "risk" & \'liquidity\' <img src=x onerror=alert(1)>',
        canonicalPath: '/books/pricing-bonds',
        ogType: 'book',
        ogImageUrl: 'https://xilvoraink.ideasfreshly.store/covers/bonds.png?w=1200&h=630',
        extraMeta: [
          {
            name: 'citation_title',
            content: 'Pricing $100 & $& Bonds <script>evil()</script>',
          },
          {
            name: 'citation_author',
            content: "Dr. Elena O'Connor & Prof. K. Rao",
          },
          {
            name: 'citation_doi',
            content: '10.5555/xilvora.2026.001',
          },
        ],
      },
    );

    expect(html).not.toContain('<script>alert("xss")</script>');
    expect(html).not.toContain('<script>evil()</script>');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');

    expect(html).toContain(
      '<title>Pricing $100 &amp; $&amp; Bonds &lt;/title&gt;&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</title>',
    );
    expect(html).toContain(
      '<meta property="og:type" content="book" />',
    );
    expect(html).toContain(
      '<meta property="og:url" content="https://xilvoraink.ideasfreshly.store/books/pricing-bonds" />',
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://xilvoraink.ideasfreshly.store/books/pricing-bonds" />',
    );
    expect(html).toContain(
      '<meta property="og:image" content="https://xilvoraink.ideasfreshly.store/covers/bonds.png?w=1200&amp;h=630" />',
    );
    expect(html).toContain(
      '<meta name="citation_title" content="Pricing $100 &amp; $&amp; Bonds &lt;script&gt;evil()&lt;/script&gt;" />',
    );
    expect(html).toContain(
      '<meta name="citation_author" content="Dr. Elena O&#39;Connor &amp; Prof. K. Rao" />',
    );
    expect(html).toContain(
      '<meta name="citation_doi" content="10.5555/xilvora.2026.001" />',
    );
  });
});

describe('SPA static asset & HTML fallback handler', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('serves /assets/* as immutable, returns 404 for missing assets and unknown /api/* routes, and renders SPA HTML on GET/HEAD', async () => {
    const webDistDir = mkdtempSync(path.join(tmpdir(), 'xilvora-spa-'));
    tempDirs.push(webDistDir);

    mkdirSync(path.join(webDistDir, 'assets'), { recursive: true });
    writeFileSync(path.join(webDistDir, 'index.html'), realWebIndexHtml, 'utf8');
    writeFileSync(
      path.join(webDistDir, 'assets', 'main-abc123.js'),
      'console.log("xilvora-spa");\n',
      'utf8',
    );

    const app = createApp({
      healthService: stubHealthService,
      webDistDir,
      publicOrigin: 'https://xilvoraink.ideasfreshly.store',
      logger: silentLogger,
      headMetaResolver: async (reqPath) => {
        if (reqPath === '/articles/neural-symbolic-proofs') {
          return {
            title: 'Neural-Symbolic Proofs — Xilvora Ink',
            description: 'Peer-reviewed journal article.',
            ogType: 'article',
            extraMeta: [
              { name: 'citation_journal_title', content: 'Journal of Formal AI' },
            ],
          };
        }
        return undefined;
      },
    });

    // 1. Existing hashed static asset -> 200 + immutable Cache-Control
    const assetRes = await app.request('/assets/main-abc123.js');
    expect(assetRes.status).toBe(200);
    expect(assetRes.headers.get('Cache-Control')).toBe(
      'public, max-age=31536000, immutable',
    );
    expect(await assetRes.text()).toContain('console.log("xilvora-spa")');

    // 2. Missing static asset -> 404 JSON error (NEVER falls back to index.html)
    const missingAssetRes = await app.request('/assets/does-not-exist.js');
    expect(missingAssetRes.status).toBe(404);
    expect(missingAssetRes.headers.get('Content-Type')).toContain(
      'application/json',
    );
    const missingAssetJson = (await missingAssetRes.json()) as ApiErrorEnvelope;
    expect(missingAssetJson.error.code).toBe('NOT_FOUND');

    // 3. Unknown /api and /api/* -> 404 JSON error envelope
    const unknownApiRoot = await app.request('/api');
    expect(unknownApiRoot.status).toBe(404);
    expect(((await unknownApiRoot.json()) as ApiErrorEnvelope).error.code).toBe(
      'NOT_FOUND',
    );

    const unknownApiSub = await app.request('/api/v1/nonexistent');
    expect(unknownApiSub.status).toBe(404);
    expect(((await unknownApiSub.json()) as ApiErrorEnvelope).error.code).toBe(
      'NOT_FOUND',
    );

    // 4. SPA browser route with headMetaResolver -> 200 text/html + no-cache + injected meta
    const articlePageRes = await app.request('/articles/neural-symbolic-proofs');
    expect(articlePageRes.status).toBe(200);
    expect(articlePageRes.headers.get('Content-Type')).toBe(
      'text/html; charset=utf-8',
    );
    expect(articlePageRes.headers.get('Cache-Control')).toBe('no-cache');
    const renderedHtml = await articlePageRes.text();
    expect(renderedHtml).toContain(
      '<title>Neural-Symbolic Proofs — Xilvora Ink</title>',
    );
    expect(renderedHtml).toContain(
      '<link rel="canonical" href="https://xilvoraink.ideasfreshly.store/articles/neural-symbolic-proofs" />',
    );
    expect(renderedHtml).toContain(
      '<meta name="citation_journal_title" content="Journal of Formal AI" />',
    );

    // 5. HEAD request on SPA route -> 200 + Content-Length + empty body
    const headRes = await app.request('/articles/neural-symbolic-proofs', {
      method: 'HEAD',
    });
    expect(headRes.status).toBe(200);
    expect(Number(headRes.headers.get('Content-Length'))).toBeGreaterThan(200);
    expect(await headRes.text()).toBe('');
  });

  it('returns 404 JSON envelope when webDistDir is not built', async () => {
    const app = createApp({
      healthService: stubHealthService,
      logger: silentLogger,
    });

    const res = await app.request('/catalogue');
    expect(res.status).toBe(404);
    expect(((await res.json()) as ApiErrorEnvelope).error.code).toBe(
      'NOT_FOUND',
    );
  });
});
