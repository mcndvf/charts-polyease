import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

for (const page of ['v3', 'pro', 'macro', 'portfolio', 'data', 'markets', 'ai']) {
 test(`${page} paints the shared shell before its presentation module loads`, () => {
  const html = readFileSync(new URL(`../public/${page}/index.html`, import.meta.url), 'utf8');
  const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
  assert.ok(header, 'header exists in initial HTML');
  assert.match(header, /class="research-brand"/);
  assert.match(header, /class="research-back"/);
  assert.match(header, /id="research-theme"/);
  assert.match(html, new RegExp(`data-research-text="${page}Help"`));
  assert.equal((html.match(/class="research-brand"/g) || []).length, 1);
  assert.equal((html.match(/id="research-theme"/g) || []).length, 1);
 });
}
