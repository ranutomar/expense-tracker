import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('editDialog uses native dialog with aria-labelledby and overscroll-behavior', () => {
  const src = fs.readFileSync(path.resolve('src/ui/editDialog.js'), 'utf8');
  const css = fs.readFileSync(path.resolve('styles.css'), 'utf8');
  assert.match(src, /createElement\('dialog'\)/);
  assert.match(src, /aria-labelledby/);
  assert.match(src, /showModal\(\)/);
  assert.match(css, /overscroll-behavior:\s*contain/);
});

test('confirmDialog sets autofocus on Cancel and resets returnValue', () => {
  const src = fs.readFileSync(path.resolve('src/ui/confirmDialog.js'), 'utf8');
  assert.match(src, /value="cancel"[^>]*autofocus/);
  assert.match(src, /dialog\.returnValue\s*=\s*''/);
});
