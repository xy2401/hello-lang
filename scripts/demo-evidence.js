import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { readExample } from './shared-capture/examples/record.mjs';
import { verifyReviewLock, verifyTextInput } from './shared-capture/lib/review-lock.mjs';
import { readJavaVersionEvidence } from './java-version-evidence.mjs';
import { isPlaceholder, languageExamples } from './example-config.js';

function parseRecord(raw) {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return null;
  const meta = Object.create(null);
  for (const line of match[1].split('\n')) {
    const field = line.match(/^([a-zA-Z]\w*):[ \t]*(.+)$/);
    if (!field || Object.hasOwn(meta, field[1])) return null;
    meta[field[1]] = field[2].trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, output: match[2] };
}

/** The site, offline checks and workspace reports all use these effective statuses. */
export function parseDemoEvidence(raw) {
  const notice = (status, message) => ({ status, output: '', message });
  if (!raw) return notice('missing', '尚未采集该示例。');
  const parsed = parseRecord(raw);
  if (!parsed) return notice('error', '快照格式错误，无法核对执行结果。');
  const { meta, output } = parsed;
  if (isPlaceholder(output)) return notice('placeholder', '已有记录只有固定成功文案，等待真实运行结果。');
  if (['missing', 'documented'].includes(meta.status) || (meta.status === 'snapshot' && meta.exitCode === '-1')) {
    return notice('missing', '尚未采集该示例。');
  }
  if (!/^-?\d+$/.test(meta.exitCode)) return notice('error', '快照缺少有效的退出码。');
  if (meta.status === 'error' || Number(meta.exitCode) !== 0) {
    return { status: 'error', output, exitCode: Number(meta.exitCode), message: '示例执行失败。' };
  }
  if (meta.status === 'snapshot') return { status: 'snapshot', output, message: '历史示例输出，尚未核验。' };
  if (meta.status !== 'verified') return notice('error', '快照状态无效。');
  if (meta.execution) return notice('error', '仅接受可核验的容器示例记录。');
  return { status: 'unverified', output, message: '执行来源未记录，结果仅供参考。' };
}

function pythonReview(root, task) {
  const review = JSON.parse(fs.readFileSync(path.join(root, 'demos/python/docker-pilot/review.json'), 'utf8'));
  verifyReviewLock(review, 'python-basic');
  for (const [file, hash] of Object.entries(review.sourceHashes)) {
    // The pilot hashed the whole lockfile, including unrelated language images.
    const input = file === '.env.versions' ? 'demos/python/docker-pilot/image-locks.txt' : file;
    verifyTextInput(root, input, hash);
  }
  const current = fs.readFileSync(path.join(root, '.env.versions'), 'utf8');
  const key = task.imageKey;
  const pinned = current.split(/\r?\n/).filter(line => line.startsWith(key + '='));
  assert.deepEqual(pinned, [key + '=' + review.images.runtime.ref.replace(/^docker\.io\/library\//, '')]);
  const { command } = JSON.parse(fs.readFileSync(path.join(root, 'support/docker/python-basic.json'), 'utf8'));
  const original = fs.readFileSync(path.join(root, task.sourceFile + '.out.txt'), 'utf8');
  const snapshot = parseDemoEvidence(original);
  assert.equal(snapshot.status, 'snapshot');
  assert.equal(snapshot.output.trimEnd(), review.stdout.trimEnd());
  task.assertOutput(review.stdout, review.stderr);
  const { engine, execution, sourceSha, toolSha, workflowUrl, capturedAt, sourceDirty, toolDirty, timeMs, exitCode } = review;
  return {
    status: 'container', reviewId: review.runId, engine, execution, workflowUrl, capturedAt, timeMs, exitCode,
    sourceRepository: 'https://github.com/xy2401/hello-lang', sourceSha, toolSha, sourceDirty, toolDirty,
    output: review.stdout, stderr: review.stderr, runtime: 'Python 3.12 slim · ' + review.platform,
    imageId: review.images.runtime.id, imageRef: review.images.runtime.ref, command: command.join(' '),
    message: '已复核 WSL Podman 试点的三项断言。耗时包含容器准备、检查和清理。原始批次未记录 Rootless 和工作区状态。',
  };
}

export function readDemoEvidence(root, sourceFile) {
  const task = languageExamples.get(sourceFile);
  if (!task) throw new Error('示例未登记：' + sourceFile);
  try {
    const record = readExample(root, task);
    if (record) return record;
    if (sourceFile === 'demos/python/basic_demo.py') return pythonReview(root, task);
    const version = readJavaVersionEvidence(root, sourceFile);
    if (version) return version;
  } catch {
    return { status: 'error', output: '', message: '容器示例与当前源码、命令、镜像来源或断言不一致。' };
  }
  const file = path.join(root, sourceFile + '.out.txt');
  return parseDemoEvidence(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
}
