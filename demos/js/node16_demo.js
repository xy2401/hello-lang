import assert from 'node:assert/strict';

const text = 'item-2048';
const match = /item-(?<id>\d+)/d.exec(text);
const [start, end] = match.indices.groups.id;
assert.deepEqual([start, end], [5, 9]);
assert.equal(text.slice(start, end), match.groups.id);
console.log('V8:', process.versions.v8);
console.log('Match indices:', start, end);
console.log('Extracted ID:', text.slice(start, end));
