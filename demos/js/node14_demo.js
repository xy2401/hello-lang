import { strict as assert } from 'node:assert';
import { AsyncLocalStorage } from 'node:async_hooks';

const contexts = new AsyncLocalStorage();
const observed = await Promise.all(['A', 'B'].map(id => contexts.run(id, async () => {
  await new Promise(resolve => setImmediate(resolve));
  return contexts.getStore();
})));
const reportVersion = process.report.getReport().header.nodejsVersion;
assert.equal(reportVersion, process.version);
assert.deepEqual(observed, ['A', 'B']);
assert.equal(contexts.getStore(), undefined);
console.log('Report Node:', reportVersion);
console.log('V8:', process.versions.v8);
console.log('Async contexts:', observed.join(','));
