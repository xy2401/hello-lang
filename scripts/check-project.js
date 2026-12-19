import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { demoCommand, demosBySource } from './docker-demo-configs.js';
import { readDemoEvidence } from './demo-evidence.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const docsDir = path.join(rootDir, 'docs');
const errors = [];
const topicNames = ['data-structures', 'algorithms'];

function walk(directory, predicate = () => true) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(target, predicate));
    else if (predicate(target)) files.push(target);
  }
  return files;
}

function relative(file) {
  return path.relative(rootDir, file).replaceAll('\\', '/');
}

function existsAsDoc(target) {
  return [target, `${target}.md`, path.join(target, 'index.md')].some(fs.existsSync);
}

function checkLinks(file, content) {
  const withoutCode = content
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\r\n]*`/g, '');
  if (/http-equiv:\s*refresh\b|window\.location\.replace\(/i.test(withoutCode)) {
    errors.push(`${relative(file)} 仍是跳转页，请移除并更新所有链接`);
  }
  const links = [
    ...Array.from(withoutCode.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g), match => match[1]),
    ...Array.from(withoutCode.matchAll(/(?<![:\w-])href=(?:"([^"]+)"|'([^']+)')/g), match => match[1] ?? match[2]),
    ...Array.from(withoutCode.matchAll(/:href=(?:"withBase\('([^']+)'\)"|'withBase\("([^"]+)"\)')/g), match => match[1] ?? match[2]),
  ];

  for (const rawLink of links) {
    if (/^(https?:|mailto:|#)/.test(rawLink)) continue;
    if (rawLink.startsWith('file:')) {
      errors.push(`${relative(file)} 使用了不可移植链接: ${rawLink}`);
      continue;
    }

    const link = decodeURIComponent(rawLink.split(/[?#]/, 1)[0]);
    if (!link) continue;
    const target = link.startsWith('/')
      ? path.join(docsDir, link.slice(1))
      : path.resolve(path.dirname(file), link);
    if (!existsAsDoc(target)) errors.push(`${relative(file)} 链接不存在: ${rawLink}`);
  }
}

function checkOutputReferences(file, content) {
  for (const [tag] of content.matchAll(/<DockerOutput\b[^>]*>/g)) {
    const source = tag.match(/\bsourceFile="([^"]+)"/)?.[1];
    const image = tag.match(/\bimage="([^"]+)"/)?.[1];
    if (!source || !image) {
      errors.push(`${relative(file)} 的 DockerOutput 必须指定 sourceFile 和 image`);
      continue;
    }
    const demo = demosBySource.get(source);
    if (!demo) errors.push(`${relative(file)} 引用了未在采集器登记的示例: ${source}`);
    else if (demo.image !== image || !demoCommand(demo, '$(pwd)').includes(image)) {
      errors.push(`${relative(file)} 的 ${source} 镜像与采集器不一致: ${image}`);
    }
    const output = path.join(rootDir, `${source}.out.txt`);
    if (!fs.existsSync(output)) errors.push(`${relative(file)} 缺少输出快照: ${relative(output)}`);
  }
}

const markdownFiles = walk(docsDir, (file) => file.endsWith('.md'));
for (const file of markdownFiles) {
  const content = fs.readFileSync(file, 'utf8');
  checkLinks(file, content);
  checkOutputReferences(file, content);

  for (const match of content.matchAll(/^<<<\s+([^\s{]+)/gm)) {
    const imported = match[1].split(/[?#]/, 1)[0];
    const target = path.resolve(path.dirname(file), imported);
    if (!fs.existsSync(target)) errors.push(`${relative(file)} 引用的源码不存在: ${imported}`);
  }
}
checkLinks(path.join(rootDir, 'README.md'), fs.readFileSync(path.join(rootDir, 'README.md'), 'utf8'));

const productsDir = path.join(docsDir, 'products');
const productIds = fs.readdirSync(productsDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();
const expectedProductIds = ['clojure', 'cpp', 'csharp', 'css', 'go', 'groovy', 'html', 'java', 'javascript', 'kotlin', 'lisp', 'lua', 'php', 'python', 'ruby', 'rust', 'scala', 'typescript'];
const topicProductIds = expectedProductIds.filter(productId => !['clojure', 'groovy', 'scala'].includes(productId));
for (const productId of expectedProductIds) {
  if (!productIds.includes(productId)) errors.push(`缺少产品分卷: ${productId}`);
  const tooling = path.join(productsDir, productId, 'docker-tooling.md');
  if (!fs.existsSync(tooling) || !fs.readFileSync(tooling, 'utf8').includes(`<DockerTooling product="${productId}"`)) {
    errors.push(`${productId} 的 Docker 验证页未绑定对应的 DockerTooling`);
  }
}
for (const productId of productIds) {
  if (!expectedProductIds.includes(productId)) errors.push(`未登记的产品分卷: ${productId}`);
}
const vitepressConfig = fs.readFileSync(path.join(docsDir, '.vitepress', 'config.ts'), 'utf8');
for (const productId of topicProductIds) {
  for (const topic of topicNames) {
    const topicDoc = path.join(productsDir, productId, `${topic}.md`);
    if (!fs.existsSync(topicDoc)) errors.push(`产品 ${productId} 缺少专题文档: ${topic}.md`);
    const route = `/products/${productId}/${topic}`;
    if (!vitepressConfig.includes(`link: '${route}'`)) errors.push(`侧栏缺少专题路由: ${route}`);
  }
}

const familyRoutes = [
  '/products/lisp/common-lisp', '/products/lisp/scheme', '/products/lisp/clojure', '/products/lisp/racket',
  '/products/lisp/version/', '/products/lisp/docker-tooling', '/products/lua/lua-55',
  '/products/lua/version/', '/products/lua/docker-tooling',
];
for (const route of familyRoutes) {
  if (!vitepressConfig.includes(`link: '${route}'`)) errors.push(`侧栏缺少新增产品路由: ${route}`);
}

const releaseLocks = [
  ['demos/lisp/Dockerfile.guile', 'GUILE_VERSION=3.0.11', '818c79d236657a7fa96fb364137cc7b41b3bdee0d65c6174ca03769559579460'],
  ['demos/lisp/deps.edn', '1.12.5'],
  ['demos/lisp/Dockerfile.racket', 'RACKET_VERSION=9.3', '7a1cc4b14a746add95eec2e549df54e5154b7dc94938a86330ce6a02ec7f75ce'],
  ['demos/lua/Dockerfile', 'LUA_VERSION=5.5.1', '1c4b4068d67061f2a2231ad2b5422e77acea1487ea9890f6320af614f4373dce'],
];
for (const [fileName, ...tokens] of releaseLocks) {
  const content = fs.readFileSync(path.join(rootDir, fileName), 'utf8');
  for (const token of tokens) {
    if (!content.includes(token)) errors.push(`${fileName} 缺少版本或校验和锁: ${token}`);
  }
}

const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const packageLock = JSON.parse(fs.readFileSync(path.join(rootDir, 'package-lock.json'), 'utf8'));
const lockRoot = packageLock.packages?.[''];
if (packageLock.name !== packageJson.name || lockRoot?.name !== packageJson.name) {
  errors.push('package.json 与 package-lock.json 的项目名不一致');
}
if (JSON.stringify(lockRoot?.devDependencies || {}) !== JSON.stringify(packageJson.devDependencies || {})) {
  errors.push('package.json 与 package-lock.json 的 devDependencies 不一致，请运行 npm install');
}

const generatedFiles = walk(path.join(rootDir, 'demos'), (file) => {
  const name = path.basename(file);
  return file.endsWith('.class') || file.endsWith('.jar') || name === 'app';
});
for (const file of generatedFiles) errors.push(`不应提交编译产物: ${relative(file)}`);

// Product inventory/session/assert records have their own check:docker-catalog.
const counts = {};
for (const [source, demo] of demosBySource) {
  if (!demo.cmd && !fs.existsSync(path.join(rootDir, source))) {
    errors.push(`已登记示例缺少源码：${source}`);
    continue;
  }
  const result = readDemoEvidence(rootDir, source);
  counts[result.status] = (counts[result.status] ?? 0) + 1;
  if (result.status === 'error') errors.push(`${source}：${result.message}`);
}
console.log('注册示例的实际状态', counts);

try {
  execFileSync(process.execPath, ['--check', path.join(scriptDir, 'run-docker-demos.js')], { stdio: 'pipe' });
} catch (error) {
  errors.push(`Docker 收集脚本语法错误: ${String(error.stderr || error.message).trim()}`);
}

const javascriptDemos = ['js', 'javascript'].flatMap(directory =>
  walk(path.join(rootDir, 'demos', directory), (file) => file.endsWith('.js')),
);
for (const file of javascriptDemos) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    errors.push(`${relative(file)} 语法错误: ${String(error.stderr || error.message).trim()}`);
  }
}

const faviconPath = path.join(docsDir, 'public', 'favicon.svg');
if (!fs.existsSync(faviconPath)) errors.push('缺少 docs/public/favicon.svg');

if (errors.length > 0) {
  console.error(`项目检查失败（${errors.length} 项）：`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`项目检查通过：${markdownFiles.length} 篇文档，内部链接和 Docker 快照引用完整。`);
