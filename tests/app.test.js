import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP_INFO, initApp } from '../src/main.js';

test('app scaffold exports metadata and initializes safely without DOM', () => {
  assert.equal(APP_INFO.name, 'Expense Tracker');
  assert.equal(initApp(null), false);
});

test('index.html contains required semantic landmarks', () => {
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assert.match(html, /<main[^>]+id="main-content"/);
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /id="quick-add-fab"/);
});
