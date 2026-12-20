import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readJavaVersionEvidence } from './java-version-evidence.mjs';

const site = fileURLToPath(new URL('../', import.meta.url));
const layers = 'docs/public/docker-data/java/';
const locks = 'support/capture/java/version-evidence.lock.json';
const probe = 'demos/java/jdk8/env';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const json = file => JSON.parse(fs.readFileSync(file));

test('all five probes cite the actual WSL version step and its JDK image without inventing a timing', () => {
  const ids = new Set();
  for (const major of [8, 11, 17, 21, 25]) {
    const record = readJavaVersionEvidence(site, 'demos/java/jdk' + major + '/env');
    const base = path.join(site, layers, 'runs', record.reviewId);
    const { capture } = json(path.join(base, 'manifest.json'));
    const step = json(path.join(base, 'examples.json')).examples.find(g => g.id === 'version').steps[0];
    assert.equal(record.status, 'container');
    assert.equal(record.execution, 'local-wsl');
    assert.equal(record.engine.name, 'podman');
    assert.equal(record.engine.rootless, true);
    assert.equal(record.workflowUrl, null);
    assert.equal(record.command, 'java -version');
    assert.equal(record.exitCode, 0);
    assert.equal(record.output, step.stderr.trimEnd());
    assert.equal(Number(record.output.match(/^openjdk version "(?:1\.)?(\d+)/)[1]), major);
    assert.equal(record.imageRef, 'sha256:' + capture.stages[2].imageId);
    assert.equal(record.imageId, record.imageRef);
    assert.equal(record.capturedAt, capture.capturedAt);
    assert.equal(record.sourceDirty, true);
    assert.equal(record.toolDirty, true);
    assert.equal(record.timeMs, undefined);
    ids.add(record.reviewId);
  }
  assert.equal(ids.size, 5);
});

test('course programs, unknown JDKs and other languages cannot inherit a version probe', () => {
  for (const name of ['demos/java/jdk11/StringFilesDemo.java', 'demos/java/jdk9/env', 'demos/python/py312_env', probe + '.out.txt']) {
    assert.equal(readJavaVersionEvidence(site, name), null);
  }
});

test('reject damaged files, mixed captures, and altered versions or checks even with refreshed digests', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jdk-version-check-'));
  t.after(() => {
    assert.equal(path.dirname(root), os.tmpdir());
    assert.ok(path.basename(root).startsWith('jdk-version-check-'));
    fs.rmSync(root, { recursive: true, force: true });
  });
  const base = layers + 'runs/' + json(path.join(site, locks))[8].captureId + '/';
  const manifestFile = base + 'manifest.json';
  const examplesFile = base + 'examples.json';
  const indexFile = layers + 'versions.json';
  const snapshot = probe + '.out.txt';
  const files = [indexFile, layers + 'import-lock.json', locks, 'support/capture/java/versions.json',
    manifestFile, examplesFile, snapshot];
  function copy() {
    for (const file of files) {
      const dest = path.join(root, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(site, file), dest);
    }
  }
  const read = name => json(path.join(root, name));
  function save(name, value) {
    const bytes = Buffer.from(JSON.stringify(value));
    fs.writeFileSync(path.join(root, name), bytes);
    return sha256(bytes);
  }
  copy();
  assert.equal(readJavaVersionEvidence(root, probe).status, 'container');
  for (const file of [manifestFile, examplesFile, snapshot]) {
    copy();
    fs.appendFileSync(path.join(root, file), ' ');
    assert.throws(() => readJavaVersionEvidence(root, probe), /摘要|长度|快照/);
  }
  for (const mutate of [
    ({ capture }) => { capture.engine.rootless = false; },
    ({ capture }) => { capture.stages[2].parentImageId = '0'.repeat(64); },
    ({ capture }) => { capture.status = 'partial'; },
    ({ cases }) => { cases.captureId = 'capture-other'; },
    ({ step }) => { step.assertions[1].passed = false; },
    ({ step }) => { step.argv = ['javac', '-version']; },
    ({ step }) => { step.exitCode = 2; },
    ({ step }) => { step.stderr = step.stderr.replace('1.8.0_492', '1.8.0_491'); },
    ({ step }) => { step.stderr += 'foreign output\n'; },
  ]) {
    copy();
    const manifest = read(manifestFile), cases = read(examplesFile);
    const step = cases.examples.find(g => g.id === 'version').steps[0];
    mutate({ capture: manifest.capture, cases, step });
    manifest.artifacts[manifest.examples] = { sha256: save(examplesFile, cases), sizeBytes: Buffer.byteLength(JSON.stringify(cases)) };
    const hash = save(manifestFile, manifest);
    const index = read(indexFile), reviewed = read(locks);
    index.versions.find(row => row.captureId === reviewed[8].captureId).manifestSha256 = hash;
    save(indexFile, index);
    reviewed[8].manifestSha256 = hash;
    save(locks, reviewed);
    assert.throws(() => readJavaVersionEvidence(root, probe));
  }
});
