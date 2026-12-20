import assert from 'node:assert/strict';

// data URL 在进程内解码，无需外部服务器。
const response = await fetch('data:text/plain,hello%20stream');
assert.equal(response.status, 200);
assert.ok(response.body instanceof ReadableStream);
const chunks = [];
for await (const chunk of response.body) chunks.push(chunk);
const blob = new Blob(chunks, { type: 'text/plain' });
const text = await blob.text();
assert.equal(text, 'hello stream');
console.log('Fetch status:', response.status);
console.log('Stream:', response.body.constructor.name);
console.log('Blob bytes:', blob.size);
console.log('Text:', text);
