import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { isSea } from 'node:sea';

const parse = mock.fn(input => new URL(input));
const address = parse('https://example.com:8080/items?limit=3');
const flag = process.allowedNodeEnvironmentFlags.has('--experimental-permission');
assert.equal(parse.mock.callCount(), 1);
assert.equal(address.host, 'example.com:8080');
assert.equal(address.searchParams.get('limit'), '3');
console.log('Mock calls:', parse.mock.callCount());
console.log('URL host:', address.host);
console.log('Permission flag recognized:', flag);
console.log('Running as SEA:', isSea());
