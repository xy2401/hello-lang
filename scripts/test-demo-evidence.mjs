import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseDemoEvidence } from './demo-evidence.js';
import { languageExamples } from './example-config.js';
import { demoCommand, demosBySource } from './docker-demo-configs.js';
import { evidencePath, makeRecord, sources, verifyRecord } from './shared-capture/examples/record.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const snapshot = (status, body, exitCode = 0) => `---\nstatus: ${status}\nexitCode: ${exitCode}\n---\n${body}\n`;
const imageId = 'sha256:' + 'a'.repeat(64);
const runtime = version => ({ stdout: '', stderr: 'openjdk version "' + version + '"\n', exitCode: 0, timeMs: 5 });

test('Java 42 份源码和 5 条版本探针分开登记，镜像不由页面参数决定', () => {
  assert.equal(languageExamples.size, demosBySource.size);
  const java = [...languageExamples.values()].filter(x => x.language === 'java');
  const probes = java.filter(x => !x.argv);
  assert.equal(java.length - probes.length, 42);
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

test('电影检索独立验证 JDK 和 Scala 编译器，忽略 JVM 诊断中的版本号', () => {
  const movies = [...languageExamples.values()].filter(task => task.dataset);
  assert.equal(movies.length, 19);
  const scala = movies.find(task => task.language === 'scala');
  scala.assertVersion('WARNING: JVM 25\nScala compiler version 3.3.8 -- compiler');
  assert.throws(() => scala.assertVersion('WARNING: 3.3.8\nScala compiler version 3.3.4'));
  const java = movies.find(task => task.language === 'java');
  java.assertVersion('openjdk version "21.0.5"');
  assert.throws(() => java.assertVersion('openjdk version "8.11.1"'));
});

test('Kotlin 校验随发行包提供的编译器版本和文件主类名', () => {
  const demo = languageExamples.get('demos/kotlin/basic_demo.kt');
  demo.assertVersion('info: kotlinc-jvm 2.0.20 (JRE 21.0.5)');
  assert.throws(() => demo.assertVersion('info: kotlinc-jvm 2.0.10 (JRE 21.0.5)'));
  assert.equal(demo.argv.at(-1), 'Basic_demoKt');
  assert.equal(languageExamples.get('demos/kotlin/dsa/dp/KnapsackDemo.kt').argv.at(-1), 'KnapsackDemoKt');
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
  basic.assertOutput('Language: Python\nStatus: Active Worker\nSkills: Dynamic Typing List Comprehension GIL\nCalculated Bonus: $850.05\nPerson Info: Alice (25 years old)', '');
  assert.throws(() => basic.assertOutput('ok', ''), /程序结果/);
  assert.throws(() => languageExamples.get('demos/javascript/dsa/trees/bst.js').assertOutput('ok', 'Assertion failed: missing'));
});

test('所有已登记程序必须校验结果，版本号必须来自对应工具', () => {
  for (const task of languageExamples.values()) {
    assert.throws(() => task.assertVersion('other tool ' + task.version + '.0'), /版本不符/);
    if (!task.argv) {
      assert.equal(task.assertion, 'runtime-version');
      continue;
    }
    assert.equal(task.assertion, 'expected-program-value', task.sourceFile);
    assert.throws(() => task.assertOutput('Tests passed successfully.', ''), /程序结果/);
    assert.throws(() => task.assertOutput('ok', 'AssertionError [ERR_ASSERTION]'), /示例断言失败/);
  }
});

test('拒绝输出缺行、伪成功、越界随机数和矛盾的内存用量', () => {
  for (const [file, good, bad] of [
    ['java/jdk11/ZGCDemo.java', 'UseZGC: true\nCollectors: ZGC', 'UseZGC: true\nCollectors: G1 Young Generation'],
    ['java/jdk11/JEP321_HttpClient.java', 'Protocol: HTTP_1_1\nStatus: 200\nBody: GET /hello', 'Protocol: HTTP_1_1\nStatus: 200'],
    ['java/jdk21/JEP444_VirtualThreads.java', 'Completed virtual tasks: 1000\nSum: 500500', 'Completed virtual tasks: 1000\nSum: 0'],
    ['java/jdk17/JEP356_RandomGenerators.java', 'Generator: L128X128MixRandom\nGenerated pseudo-random int: 999', 'Generator: L128X128MixRandom\nGenerated pseudo-random int: 1000'],
    ['java/jdk8/JEP122_Metaspace.java', 'Memory pool: Metaspace\nUsed bytes: 1\nCommitted bytes: 2\nMax bytes: undefined', 'Memory pool: Metaspace\nUsed bytes: 3\nCommitted bytes: 2\nMax bytes: undefined'],
    ['js/node22_demo.js', 'WebSocket type: function\nV8: 12.4.254.21-node.1\nrequire(ESM) square(7): 49\nGroups prod/dev: 2 1', 'Require ESM (--experimental-require-module): Enabled'],
    ['php/dsa/trees/heap.php', 'Extracted: Task High, Task Mid, Task Low', 'Extracted: Task Low, Task Mid, Task High'],
    ['cpp/dsa/linear/stack.c', 'Popped: 200, 100, empty=1', 'Popped: 100, 200, empty=1'],
  ]) {
    const task = languageExamples.get('demos/' + file);
    task.assertOutput(good, '');
    assert.throws(() => task.assertOutput(bad, ''), /程序结果/);
    assert.throws(() => task.assertOutput(good + '\nFAIL', ''), /程序结果/);
  }
});

test('回读已保存的采集记录，用原始命令结果检查错值和错误版本能否被拦截', t => {
  let programs = 0;
  let probes = 0;
  for (const task of languageExamples.values()) {
    const file = evidencePath(root, task);
    if (!existsSync(file)) continue;
    const record = JSON.parse(readFileSync(file, 'utf8'));
    const view = verifyRecord(root, task, record);
    assert.equal(view.status, 'container', task.sourceFile);
    // 直接调用断言，避免仅因改动后的记录哈希不匹配而让反向测试通过。
    assert.throws(() => task.assertVersion('other tool ' + task.version + '.0'), task.sourceFile);
    if (task.argv) {
      assert.deepEqual(record.assertions, ['runtime-version', 'expected-program-value'], task.sourceFile);
      const wrong = view.output.trimEnd() + ' [wrong]';
      assert.throws(() => task.assertOutput(wrong, view.stderr), /程序结果/, task.sourceFile);
      assert.throws(() => task.assertOutput('Tests passed successfully.', ''), /程序结果/, task.sourceFile);
      programs++;
    } else {
      assert.deepEqual(record.assertions, ['runtime-version'], task.sourceFile);
      assert.equal(record.programResult, null, task.sourceFile);
      probes++;
    }
  }
  assert(programs > 0 && probes > 0);
  t.diagnostic('已核对 ' + programs + ' 个程序，' + probes + ' 条独立版本查询');
});
