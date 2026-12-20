import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseDemoEvidence } from './demo-evidence.js';
import { languageExamples } from './example-config.js';
import { demoCommand, demosBySource } from './docker-demo-configs.js';
import { makeRecord, sources, verifyRecord } from './shared-capture/examples/record.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const snapshot = (status, body, exitCode = 0) => `---\nstatus: ${status}\nexitCode: ${exitCode}\n---\n${body}\n`;
const imageId = 'sha256:' + 'a'.repeat(64);
const runtime = version => ({ stdout: '', stderr: 'openjdk version "' + version + '"\n', exitCode: 0, timeMs: 5 });

test('Java 41 份源码和 5 条版本探针分开登记，镜像不由页面参数决定', () => {
  assert.equal(languageExamples.size, demosBySource.size);
  const java = [...languageExamples.values()].filter(x => x.language === 'java');
  const probes = java.filter(x => !x.argv);
  assert.equal(java.length - probes.length, 41);
  assert.deepEqual(probes.map(x => x.version), ['8', '11', '17', '21', '25']);
  for (const task of java) {
    assert.deepEqual(task.versionArgv, ['java', '-version']);
    assert.match(demoCommand(demosBySource.get(task.sourceFile)), /^npm run collect:examples -- --example demos\/java\//);
    if (task.argv) assert(task.argv.some(arg => arg.startsWith('/src/')));
  }
  assert.equal(languageExamples.get('demos/java/jdk11/SingleFileApp.java').argv[0], 'java');
  assert.match(languageExamples.get('demos/java/jdk25/JEP507_PrimitivePatterns.java').argv.join(' '), /--enable-preview/);
});

test('Java 探针严格校验版本、工作流来源和当前命令，拒绝宿主机和模拟来源', () => {
  const probe = languageExamples.get('demos/java/jdk8/env');
  const origin = {
    engine: { name: 'podman', rootless: true, version: '5.7.0' }, execution: 'local-wsl',
    sourceRepository: 'https://github.com/xy2401/hello-lang', sourceSha: '1'.repeat(40), sourceDirty: false,
    toolSha: '2'.repeat(40), toolDirty: false, workflowUrl: null,
  };
  const build = change => makeRecord(probe, sources(root, probe), {
    origin, imageRef: imageId, imageId, capturedAt: '2026-12-20T00:00:00.000Z',
    versionResult: runtime('1.8.0_492'), programResult: null, ...change,
  });
  const record = build();
  assert.equal(verifyRecord(root, probe, record).status, 'container');
  assert.throws(() => build({ versionResult: runtime('11.0.32') }), /JDK/);
  assert.throws(() => build({ origin: { ...origin, engine: { ...origin.engine, rootless: false } } }));
  for (const execution of ['local', 'fixture', 'github-actions']) {
    assert.throws(() => build({ origin: { ...origin, execution } }));
  }
  assert.throws(() => verifyRecord(root, { ...probe, versionArgv: ['java', '--version'] }, record));
  assert.throws(() => verifyRecord(root, probe, { ...record, outputSha256: 'a'.repeat(64) }));
});

test('旧文本按原始状态归档，固定文案和无来源记录都不授予实测状态', () => {
  assert.equal(parseDemoEvidence(snapshot('snapshot', 'old')).status, 'snapshot');
  assert.equal(parseDemoEvidence(snapshot('snapshot', 'missing', -1)).status, 'missing');
  assert.equal(parseDemoEvidence(snapshot('verified', 'old')).status, 'unverified');
  assert.equal(parseDemoEvidence(snapshot('error', 'failed', 2)).status, 'error');
  assert.equal(parseDemoEvidence(snapshot('verified\nexecution: local', 'host')).status, 'error');
  assert.equal(parseDemoEvidence('').status, 'missing');
  assert.equal(parseDemoEvidence('invalid').status, 'error');
  for (const language of ['C#', 'Kotlin', 'Lua', 'Common Lisp', 'Rust']) {
    const text = '=== ' + language + ' Test ===\n' + language + ' DSA tests passed successfully.';
    assert.equal(parseDemoEvidence(snapshot('verified', text)).status, 'placeholder');
    assert.throws(() => languageExamples.get('demos/csharp/BasicDemo.cs').assertOutput(text, ''), /固定成功文案/);
  }
});

test('不能以零退出码替代教学断言', () => {
  const basic = languageExamples.get('demos/python/basic_demo.py');
  basic.assertVersion('Python 3.12.5');
  assert.throws(() => basic.assertVersion('Python 3.11.9'));
  basic.assertOutput('Calculated Bonus: $850.05\nPerson Info: Alice (25 years old)', '');
  assert.throws(() => basic.assertOutput('ok', ''), /程序结果/);
  assert.throws(() => languageExamples.get('demos/javascript/dsa/trees/bst.js').assertOutput('ok', 'Assertion failed: missing'));
});
