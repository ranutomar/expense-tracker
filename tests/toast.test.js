import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('toast manager uses popover="manual" and accessible announcement fallback', () => {
  const src = fs.readFileSync(path.resolve('src/ui/toast.js'), 'utf8');
  assert.match(src, /setAttribute\('popover',\s*'manual'\)/);
  assert.match(src, /ariaNotify/);
});
