import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

assert.equal(typeof globalThis.WebSocket, 'function');
console.log('WebSocket type:', typeof globalThis.WebSocket);
console.log('V8:', process.versions.v8);

// 只加载本地、没有顶层 await 的同步模块。
const directory = mkdtempSync(join(tmpdir(), 'esm-'));
try {
  const path = join(directory, 'square.mjs');
  writeFileSync(path, 'export const square = n => n * n;');
  const { square } = createRequire(import.meta.url)(path);
  assert.equal(square(7), 49);
  console.log('require(ESM) square(7):', square(7));
} finally {
  rmSync(directory, { recursive: true });
}

const items = [{ type: 'prod' }, { type: 'dev' }, { type: 'prod' }];
const groups = Object.groupBy(items, item => item.type);
assert.deepEqual([groups.prod.length, groups.dev.length], [2, 1]);
console.log('Groups prod/dev:', groups.prod.length, groups.dev.length);
