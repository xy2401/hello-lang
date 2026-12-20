import fs from 'node:fs';
import path from 'node:path';
import { readExample } from './shared-capture/examples/record.mjs';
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

export function readDemoEvidence(root, sourceFile) {
  const task = languageExamples.get(sourceFile);
  if (!task) throw new Error('示例未登记：' + sourceFile);
  try {
    const record = readExample(root, task);
    if (record) {
      if (task.illustration) record.message = '此程序包含示意性输出，运行成功无法证明其中的性能数据或环境状态。';
      return record;
    }
  } catch {
    return { status: 'error', output: '', message: '容器示例与当前源码、命令、镜像来源或断言不一致。' };
  }
  const file = path.join(root, sourceFile + '.out.txt');
  return parseDemoEvidence(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
}
