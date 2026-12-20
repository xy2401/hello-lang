import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateOrigin } from './shared-capture/capture/provenance.mjs';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function one(rows, matches) {
  const found = rows.filter(matches);
  assert.equal(found.length, 1, '版本证据缺失或重复');
  return found[0];
}

// Only the five environment probes can use these reviewed captures. Course
// programs still need separate execution and source-specific evidence.
export function readJavaVersionEvidence(root, sourceFile) {
  const major = /^demos\/java\/jdk(8|11|17|21|25)\/env$/.exec(sourceFile)?.[1];
  if (!major) return null;
  const recipeDir = path.join(root, 'support/capture/java');
  const dir = path.join(root, 'docs/public/docker-data/java');
  const pinned = json(path.join(recipeDir, 'version-evidence.lock.json'))[major];
  const versions = fs.readFileSync(path.join(recipeDir, 'versions.json'));
  const jdk = one(JSON.parse(versions).versions, item => item.major === Number(major));
  const version = 'Temurin ' + jdk.version;
  const index = json(path.join(dir, 'versions.json'));
  const latest = json(path.join(dir, 'import-lock.json'));
  assert.equal(index.schemaVersion, 1);
  assert.equal(latest.schemaVersion, 1);
  assert.equal(latest.protocolVersion, 2);
  const current = one(index.versions, item => item.captureId === latest.captureId);
  for (const [key, value] of Object.entries(current)) assert.equal(latest[key], value, '导入锁与版本目录不一致');
  const entry = one(index.versions, item => item.version === version);
  const id = pinned.captureId;
  assert.match(id, /^capture-[a-z0-9-]+$/);
  assert.deepEqual(entry, {
    version, captureId: id, manifestFile: 'runs/' + id + '/manifest.json',
    manifestSha256: pinned.manifestSha256, product: 'java', status: 'passed',
  });
  const bytes = fs.readFileSync(path.join(dir, entry.manifestFile));
  assert.equal(sha256(bytes), pinned.manifestSha256, 'Java 分层清单摘要不符');
  const manifest = JSON.parse(bytes);
  const capture = manifest.capture;
  assert.equal(manifest.schemaVersion, 1);
  assert.deepEqual(manifest.product, { id: 'java', name: 'Java', version });
  assert.equal(capture.protocolVersion, 2);
  assert.equal(capture.id, id);
  assert.equal(capture.status, 'passed');
  assert.equal(capture.platform, 'linux/amd64');
  assert.equal(capture.sourceHashes['scripts/product/recipe.json'], capture.recipeSha256);
  assert.equal(capture.sourceHashes['scripts/product/source/versions.json'], sha256(versions));
  if (latest.captureId === id) {
    for (const key of ['sourceRepository', 'sourceSha', 'toolSha']) assert.equal(capture[key], latest[key]);
  }
  const { execution, engine, sourceRepository, sourceSha, sourceDirty, toolSha, toolDirty, workflowUrl, capturedAt } = capture;
  const origin = { execution, engine, sourceRepository, sourceSha, sourceDirty, toolSha, toolDirty, workflowUrl };
  validateOrigin(origin);
  assert.equal(sourceRepository, 'https://github.com/xy2401/hello-lang');
  assert.equal(execution, 'local-wsl');
  assert.equal(new Date(capturedAt).toISOString(), capturedAt);
  assert.deepEqual(capture.stages.map(stage => stage.id), ['ubuntu', 'sdkman', 'jdk']);
  assert.deepEqual(capture.stages.map(stage => stage.label), ['Ubuntu 26.04 基线', 'SDKMAN', version]);
  assert.equal(capture.stages[0].imageId, capture.base.image);
  for (const [i, stage] of capture.stages.entries()) {
    assert.match(stage.imageId, /^[a-f0-9]{64}$/);
    assert.equal(stage.parentImageId, capture.stages[i - 1]?.imageId ?? null);
  }
  const target = capture.stages.at(-1);
  const imageId = 'sha256:' + target.imageId;

  assert.equal(manifest.examples, 'runs/' + id + '/examples.json');
  const artifact = manifest.artifacts[manifest.examples];
  const cases = fs.readFileSync(path.join(dir, manifest.examples));
  assert.equal(cases.length, artifact.sizeBytes, 'Java 命令记录长度不符');
  assert.equal(sha256(cases), artifact.sha256, 'Java 命令记录摘要不符');
  const data = JSON.parse(cases);
  assert.equal(data.schemaVersion, 1);
  assert.equal(data.captureId, id);
  assert.deepEqual(data.product, manifest.product);
  const group = one(data.examples, item => item.id === 'version');
  assert.equal(group.status, 'passed');
  const step = one(group.steps, item => item.id === 'java-version');
  assert.equal(step.status, 'passed');
  assert.deepEqual(step.argv, ['java', '-version']);
  assert.equal(step.cwd, '/capture/work');
  assert.equal(step.stdin, null);
  assert.equal(step.exitCode, 0);
  assert.equal(step.stdout, '');
  assert.deepEqual(step.assertions, [
    { stream: 'exitCode', op: 'equals', value: 0, passed: true },
    { stream: 'stderr', op: 'includes', value: jdk.versionOutput, passed: true },
  ]);
  const output = step.stderr.trimEnd();
  assert.ok(output.startsWith('openjdk version "' + jdk.versionOutput + '"'));
  assert.ok(output.includes('Temurin'));

  // The old snapshot is corroboration only. Its environment and elapsed time
  // cannot be attributed to the independently recorded Ubuntu/SDKMAN step.
  const snapshot = fs.readFileSync(path.join(root, sourceFile + '.out.txt'), 'utf8').replaceAll('\r\n', '\n');
  assert.equal(sha256(snapshot), pinned.snapshotSha256, '历史版本快照发生变化');
  const body = /^---\nstatus: snapshot\ntimeMs: \d+\nexitCode: 0\n---\n([\s\S]+)$/.exec(snapshot)?.[1];
  assert.equal(body?.trimEnd(), output, '历史版本输出与分层实测不符');
  return {
    status: 'container', ...origin, imageId, imageRef: imageId, capturedAt, command: step.argv.join(' '),
    output, runtime: output, stderr: '', exitCode: step.exitCode, reviewId: id,
    message: '引用 Ubuntu 26.04 和 SDKMAN 分层采集批次 ' + id + ' 的版本查询。版本输出来自标准错误流。',
  };
}
