import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { captureDockerDemo, parseDemoEvidence } from './demo-evidence.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = 'demos/csharp/dsa/dp/KnapsackDemo.cs';
const imageId = 'sha256:' + 'a'.repeat(64);
const result = () => ({ output: 'Max Value: 7\n', exitCode: 0 });
const capture = (run = result) => captureDockerDemo(root, source, imageId, run).raw;
const parse = raw => parseDemoEvidence(raw, root, source);
const snapshot = (status, body, exitCode = 0) => `---\nstatus: ${status}\nexitCode: ${exitCode}\n---\n${body}\n`;

test('只给有采集来源且输入输出匹配的 Docker 记录标记实测', () => {
  const raw = capture();
  const record = parse(raw.replaceAll('\n', '\r\n'));
  assert.equal(record.status, 'docker');
  assert.equal(record.runtime, imageId);
  assert.equal(record.exitCode, 0);
  assert.equal(record.output, result().output);
  for (const altered of [
    raw.replace('Max Value: 7', 'Max Value: 6'),
    raw.replace(/sourceSha256: .+/, 'sourceSha256: bad'),
    raw.replace(/sourceFile: .+/, 'sourceFile: demos/elsewhere'),
    raw.replace(/dockerImage: .+/, 'dockerImage: other'),
    raw.replace(/capturedAt: .+/, 'capturedAt: null'),
    raw.replace(imageId, 'none'),
    raw.replace('exitCode: 0', 'exitCode: 1'),
    raw.replace('status: verified', 'status: verified\nstatus: snapshot'),
  ]) assert.equal(parse(altered).status, 'error');
  assert.throws(() => captureDockerDemo(root, source, 'unresolved', result), /镜像标识/);
});

test('执行异常或非零退出时不会生成成功记录', () => {
  assert.throws(() => capture(() => { throw new Error('compiler failed'); }), /compiler failed/);
  assert.throws(() => capture(() => ({ exitCode: 2, output: 'failed' })), /退出码 2/);
  const failed = parse(snapshot('error', 'compiler failed', 2));
  assert.equal(failed.status, 'error');
  assert.equal(failed.exitCode, 2);
  assert.match(failed.output, /compiler failed/);
});

test('固定通过文案和异常占位都不会渲染成程序输出', () => {
  for (const language of ['C#', 'Kotlin', 'Lua', 'Common Lisp', 'Rust']) {
    const text = `=== ${language} KnapsackDemo ===\n${language} DSA tests passed successfully.`;
    const parsed = parse(snapshot('verified', text));
    assert.equal(parsed.status, 'placeholder');
    assert.equal(parsed.output, '');
    assert.equal(parsed.exitCode, undefined);
    assert.throws(() => capture(() => ({ output: text, exitCode: 0 })), /固定成功文案/);
  }
  const caught = parse(snapshot('verified', '=== Executed example.cpp ===\nOutput verification completed.'));
  assert.equal(caught.status, 'placeholder');
  assert.equal(caught.output, '');
});

test('区分本机实测、来源待核验、历史快照与缺失记录', () => {
  const local = capture().replace('execution: docker', 'execution: local\nruntime: dotnet 8')
    .replace(/^dockerImage: .+\nimageId: .+\n/m, '');
  assert.equal(parse(local).status, 'local');
  assert.equal(parse(snapshot('verified', 'sample')).status, 'unverified');
  assert.equal(parse(snapshot('snapshot', 'sample')).status, 'snapshot');
  assert.equal(parse(snapshot('snapshot', '尚未采集', -1)).status, 'missing');
  assert.equal(parse('').status, 'missing');
  assert.equal(parse('invalid').status, 'error');
});

test('环境查询以注册命令为输入，输出不能跨示例复用', () => {
  const probe = 'demos/cpp/gcc14_env';
  const { raw } = captureDockerDemo(root, probe, imageId, result);
  assert.equal(parseDemoEvidence(raw, root, probe).status, 'docker');
  assert.equal(parse(raw).status, 'error');
});
