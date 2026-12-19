import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { demosBySource } from './docker-demo-configs.js';

// Git checkouts use both LF and CRLF. Keep all other source/output bytes significant.
const normalize = text => text.replace(/\r\n/g, '\n');
const hash = text => createHash('sha256').update(normalize(text)).digest('hex');

function demoSource(root, sourceFile) {
  const demo = demosBySource.get(sourceFile);
  if (!demo) throw new Error(`示例未登记：${sourceFile}`);
  // Environment probes such as java -version have no separate source file.
  const source = demo.cmd ?? fs.readFileSync(path.join(root, sourceFile), 'utf8');
  return { image: demo.image, sha256: hash(source) };
}

function parseRecord(raw) {
  const match = normalize(raw).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return null;
  const meta = Object.create(null);
  for (const line of match[1].split('\n')) {
    const field = line.match(/^([a-zA-Z]\w*):[ \t]*(.+)$/);
    if (!field || Object.hasOwn(meta, field[1])) return null;
    meta[field[1]] = field[2].trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, output: match[2] };
}

// Known synthetic success messages must never appear as the output of a program.
function isPlaceholder(output) {
  return /^=== (C#|Kotlin|Lua|Common Lisp|Rust) .+ ===\n\1 DSA tests passed successfully\.$/.test(output.trim())
    || /^=== Executed .+ ===\nOutput verification completed\.$/.test(output.trim());
}

/** The site, offline checks and workspace reports all use these effective statuses. */
export function parseDemoEvidence(raw, root, sourceFile) {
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
  if (!meta.execution) return { status: 'unverified', output, message: '执行来源未记录，结果仅供参考。' };

  const source = demoSource(root, sourceFile);
  if (meta.sourceFile !== sourceFile || source.sha256 !== meta.sourceSha256 || hash(output) !== meta.outputSha256) {
    return notice('error', '来源、源码或输出与采集记录不一致，请重新采集。');
  }
  if (!Number.isFinite(Date.parse(meta.capturedAt)) || !/^\d+$/.test(meta.timeMs)) {
    return notice('error', '采集时间或耗时无效。');
  }
  const result = { output, exitCode: 0, timeMs: Number(meta.timeMs), capturedAt: meta.capturedAt };
  if (meta.execution === 'local' && meta.runtime?.trim()) {
    return { ...result, status: 'local', runtime: meta.runtime };
  }
  if (meta.execution === 'docker' && meta.dockerImage === source.image && /^sha256:[0-9a-f]{64}$/.test(meta.imageId)) {
    return { ...result, status: 'docker', runtime: meta.imageId };
  }
  return notice('error', '采集环境或镜像标识缺失，无法核对执行来源。');
}

export function readDemoEvidence(root, sourceFile) {
  const file = path.join(root, sourceFile + '.out.txt');
  return parseDemoEvidence(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', root, sourceFile);
}

// A failing command throws before a record can be staged. The caller publishes a
// complete batch only after all demos have finished successfully.
export function captureDockerDemo(root, sourceFile, imageId, run) {
  const source = demoSource(root, sourceFile);
  const capturedAt = new Date().toISOString();
  const start = Date.now();
  const { output, exitCode } = run();
  if (exitCode !== 0) throw new Error(`${sourceFile} 执行失败，退出码 ${exitCode}`);
  const timeMs = Date.now() - start;
  const text = normalize(output);
  const raw = `---
status: verified
execution: docker
sourceFile: ${sourceFile}
sourceSha256: ${source.sha256}
outputSha256: ${hash(text)}
capturedAt: "${capturedAt}"
dockerImage: "${source.image}"
imageId: "${imageId}"
timeMs: ${timeMs}
exitCode: ${exitCode}
---
${text}`;
  const result = parseDemoEvidence(raw, root, sourceFile);
  if (result.status !== 'docker') throw new Error(`${sourceFile} 采集失败：${result.message}`);
  return { raw, timeMs };
}
