import fs from 'fs';
import path from 'path';
import { execFileSync, execSync, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { demoConfigs, demoCommand } from './docker-demo-configs.js';
import { captureDockerDemo } from './demo-evidence.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const demosDir = path.join(rootDir, 'demos');

console.log('🚀 启动 Docker 容器自动化编译与真实运行引擎...');

function runCommand(command, timeout = 60000) {
  try {
    const output = execSync(command, {
      encoding: 'utf-8',
      timeout,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { output, exitCode: 0 };
  } catch (error) {
    const detail = [error.stderr, error.stdout, error.message].filter(Boolean).join('\n').trim();
    throw new Error(`退出码 ${error.status ?? error.signal ?? '未知'}\n${detail}`);
  }
}

function runDockerDemo(conf) {
  if (!conf.cmd && !fs.existsSync(path.join(demosDir, conf.file))) throw new Error(`源码不存在: ${conf.file}`);
  return runCommand(demoCommand(conf, rootDir), conf.cmd ? 30000 : 60000);
}

function outputPathFor(conf) {
  return path.join(demosDir, `${conf.file}.out.txt`);
}

try {
  execSync('docker info', { stdio: 'ignore', timeout: 15000 });
} catch {
  console.error('❌ Docker daemon 不可用，未修改任何输出快照。');
  process.exit(1);
}

const pinnedImages = new Map();
function pinImage(image) {
  if (image.startsWith('hello-lang-')) return image;
  if (pinnedImages.has(image)) return pinnedImages.get(image);
  execFileSync('docker', ['pull', image], { stdio: 'inherit', timeout: 300000 });
  const digest = execFileSync('docker', ['image', 'inspect', image, '--format', '{{index .RepoDigests 0}}'], { encoding: 'utf8' }).trim();
  if (!digest.includes('@sha256:')) throw new Error(`无法解析镜像 digest: ${image}`);
  pinnedImages.set(image, digest);
  return digest;
}

const kotlinBaseTag = 'eclipse-temurin:21-jdk-jammy';
const kotlinBase = pinImage(kotlinBaseTag);
execFileSync('docker', ['build', '--build-arg', `TEMURIN_JDK_IMAGE=${kotlinBase}`, '--build-arg', 'KOTLIN_VERSION=2.0.10', '-t', 'hello-lang-kotlin:2.0.10', path.join(demosDir, 'kotlin')], { stdio: 'inherit', timeout: 600000 });

const debianBase = pinImage('debian:bookworm-slim');
const gccBase = pinImage('gcc:14');
const clojureBase = pinImage('clojure:tools-deps-trixie-slim');
execFileSync('docker', ['build', '-f', path.join(demosDir, 'lisp', 'Dockerfile.guile'), '--build-arg', `DEBIAN_IMAGE=${debianBase}`, '-t', 'hello-lang-guile:3.0.11', path.join(demosDir, 'lisp')], { stdio: 'inherit', timeout: 1200000 });
execFileSync('docker', ['build', '-f', path.join(demosDir, 'lisp', 'Dockerfile.clojure'), '--build-arg', `CLOJURE_BASE_IMAGE=${clojureBase}`, '-t', 'hello-lang-clojure:1.12.5', path.join(demosDir, 'lisp')], { stdio: 'inherit', timeout: 600000 });
execFileSync('docker', ['build', '-f', path.join(demosDir, 'lisp', 'Dockerfile.racket'), '--build-arg', `DEBIAN_IMAGE=${debianBase}`, '-t', 'hello-lang-racket:9.3', path.join(demosDir, 'lisp')], { stdio: 'inherit', timeout: 600000 });
execFileSync('docker', ['build', '-f', path.join(demosDir, 'lua', 'Dockerfile'), '--build-arg', `GCC_IMAGE=${gccBase}`, '--build-arg', `DEBIAN_IMAGE=${debianBase}`, '-t', 'hello-lang-lua:5.5.1', path.join(demosDir, 'lua')], { stdio: 'inherit', timeout: 600000 });

function envKey(image) {
  return image.replace(/@sha256:.*/, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').toUpperCase() + '_IMAGE';
}
const capturedAt = new Date().toISOString();
const completed = [];
const failures = [];
const imageIds = new Map();

for (const conf of demoConfigs) {
  try {
    if (!imageIds.has(conf.image)) {
      const id = execFileSync('docker', ['image', 'inspect', pinImage(conf.image), '--format', '{{.Id}}'], { encoding: 'utf8' }).trim();
      if (!/^sha256:[0-9a-f]{64}$/.test(id)) throw new Error(`无法读取镜像 ID：${conf.image}`);
      imageIds.set(conf.image, id);
    }
    // Use the inspected ID even for images built locally, without changing the recipe.
    const image = imageIds.get(conf.image);
    const result = captureDockerDemo(rootDir, 'demos/' + conf.file, image, () =>
      runDockerDemo({ ...conf, image, cmd: conf.cmd?.replaceAll(conf.image, image) }));
    completed.push({ conf, result });
    console.log(`  ✅ [${conf.lang.toUpperCase()}] ${conf.file} (${result.timeMs}ms)`);
  } catch (error) {
    failures.push({ conf, error });
    console.error(`  ❌ [${conf.lang.toUpperCase()}] ${conf.file}: ${error.message}`);
  }
}

if (failures.length > 0) {
  console.error(`\n❌ ${failures.length} 个示例失败，未修改任何输出快照。`);
  process.exit(1);
}

// Only this run's successful demos may supply the session evidence. Keep the
// existing records intact until all inventories and assertions are ready.
const outputs = new Map(completed.map(({ conf, result }) => [outputPathFor(conf), result.raw]));

function verifiedSnapshot(image, content) {
  return `---\nstatus: verified\ncapturedAt: "${capturedAt}"\ndockerImage: "${image}"\nexitCode: 0\n---\n${content.trim()}\n`;
}

const catalogEvidence = [
  { id: 'java', image: pinImage('eclipse-temurin:25-jdk-alpine'), runtime: pinImage('eclipse-temurin:25-jre-alpine'), source: 'demos/java/jdk25/JEP512_InstanceMain.java.out.txt', roots: ['/opt/java/openjdk/bin'] },
  { id: 'cpp', image: pinImage('gcc:14'), runtime: pinImage('debian:bookworm-slim'), source: 'demos/cpp/cpp23_demo.cpp.out.txt' },
  { id: 'go', image: pinImage('golang:1.22-alpine'), runtime: pinImage('debian:bookworm-slim'), source: 'demos/go/basic_demo.go.out.txt' },
  { id: 'rust', image: pinImage('rust:1.75-alpine'), runtime: pinImage('debian:bookworm-slim'), source: 'demos/rust/ownership_demo.rs.out.txt' },
  { id: 'csharp', image: pinImage('mcr.microsoft.com/dotnet/sdk:8.0-alpine'), runtime: pinImage('mcr.microsoft.com/dotnet/runtime:8.0-alpine'), source: 'demos/csharp/BasicDemo.cs.out.txt' },
  { id: 'kotlin', image: 'hello-lang-kotlin:2.0.10', runtime: pinImage('eclipse-temurin:21-jre'), source: 'demos/kotlin/kotlin2_demo.kt.out.txt', roots: ['/opt/kotlinc/bin', '/opt/java/openjdk/bin'] },
  { id: 'typescript', image: pinImage('node:20-alpine'), runtime: pinImage('node:20-alpine'), source: 'demos/js/typescript_demo.ts.out.txt' },
  { id: 'javascript', image: pinImage('node:22-alpine'), source: 'demos/js/node22_demo.js.out.txt' },
  { id: 'python', image: pinImage('python:3.12-slim'), source: 'demos/python/basic_demo.py.out.txt' },
  { id: 'ruby', image: pinImage('ruby:3.3-alpine'), source: 'demos/ruby/basic_demo.rb.out.txt' },
  { id: 'php', image: pinImage('php:8.3-alpine'), source: 'demos/php/basic_demo.php.out.txt' },
  { id: 'html', image: pinImage('node:22-bookworm-slim'), runtime: pinImage('nginx:1.28-alpine'), web: ['html', 'demos/html/basic_demo.html'] },
  { id: 'css', image: pinImage('node:22-bookworm-slim'), runtime: pinImage('nginx:1.28-alpine'), web: ['css', 'demos/css/basic_demo.css'] },
  {
    id: 'lisp',
    image: pinImage('clfoundation/sbcl:2.6.8'),
    images: [pinImage('clfoundation/sbcl:2.6.8'), 'hello-lang-guile:3.0.11', 'hello-lang-clojure:1.12.5', 'hello-lang-racket:9.3'],
    sources: [
      'demos/lisp/common_lisp_demo.lisp.out.txt',
      'demos/lisp/scheme_demo.scm.out.txt',
      'demos/lisp/clojure_demo.clj.out.txt',
      'demos/lisp/racket_demo.rkt.out.txt',
    ],
    roots: ['/usr/local/bin', '/opt/guile/bin', '/usr/local/lib/clojure', '/opt/racket/bin'],
  },
  { id: 'lua', image: 'hello-lang-lua:5.5.1', sources: ['demos/lua/lua55_demo.lua.out.txt'], roots: ['/opt/lua/bin'] },
];
const pathScript = 'echo "PATH=$PATH"; for d in $(echo "$PATH" | tr : " "); do [ -d "$d" ] || continue; for f in "$d"/*; do [ -f "$f" ] && [ -x "$f" ] && basename "$f"; done; done | sort -u';
for (const item of catalogEvidence) {
  const dir = path.join(demosDir, item.id, 'docker');
  const images = [...new Set(item.images || [item.image, item.runtime].filter(Boolean))];
  const inventories = [];
  for (const image of images) {
    const inspect = execFileSync('docker', ['image', 'inspect', image, '--format', 'id={{.Id}} os={{.Os}} arch={{.Architecture}} size={{.Size}}'], { encoding: 'utf8' });
    const tools = execFileSync('docker', ['run', '--rm', image, 'sh', '-lc', pathScript], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    let vendor = '';
    for (const root of item.roots || []) vendor += execFileSync('docker', ['run', '--rm', image, 'sh', '-lc', `[ -d '${root}' ] && find '${root}' -maxdepth 1 -type f -perm -111 -exec basename {} \\; | sort || true`], { encoding: 'utf8' });
    inventories.push(`## ${image}\n${inspect}${vendor}\n${tools}`);
  }
  outputs.set(path.join(dir, 'inventory.out.txt'), verifiedSnapshot(item.image, inventories.join('\n')));
  let session;
  if (item.web) {
    const [kind, source] = item.web;
    const validator = kind === 'html' ? ['/app/node_modules/.bin/html-validate', `/app/${source}`] : ['/app/node_modules/.bin/stylelint', `/app/${source}`, '--config', '/app/scripts/stylelint.config.mjs'];
    const validation = execFileSync('docker', ['run', '--rm', '-v', `${rootDir}:/app:ro`, '-w', '/app', item.image, ...validator], { encoding: 'utf8' });
    const name = `hello-lang-${kind}-proof`;
    try {
      execFileSync('docker', ['run', '-d', '--name', name, '-v', `${path.dirname(path.join(rootDir, source))}:/usr/share/nginx/html:ro`, item.runtime], { encoding: 'utf8' });
      const served = execFileSync('docker', ['exec', name, 'wget', '-qO-', `http://127.0.0.1/${path.basename(source)}`], { encoding: 'utf8' });
      session = `$ ${validator.join(' ')}\n${validation}\n$ nginx serve + HTTP GET /${path.basename(source)}\n${served}`;
    } finally {
      spawnSync('docker', ['rm', '-f', name], { stdio: 'ignore' });
    }
  } else {
    session = (item.sources || [item.source])
      .map(source => {
        const record = outputs.get(path.join(rootDir, source));
        if (!record) throw new Error(`本批缺少示例输出 ${source}`);
        return record;
      })
      .join('\n');
  }
  outputs.set(path.join(dir, 'session.out.txt'), verifiedSnapshot(item.image, session));
  outputs.set(path.join(dir, 'assert.out.txt'), verifiedSnapshot(item.image, 'PASS exitCode: 0\nPASS evidenceSnapshot: present\nRESULT: all assertions passed'));
}

const finalLockLines = ['# hello-lang 镜像 tag+digest 锁（由 collect-docker-outputs 生成并提交）', `# checkedAt: ${new Date().toISOString()}`];
for (const [tag, digest] of [...pinnedImages.entries()].sort(([a], [b]) => a.localeCompare(b))) finalLockLines.push(`${envKey(tag)}=${digest}`);
outputs.set(path.join(rootDir, '.env.versions'), `${finalLockLines.join('\n')}\n`);
for (const [file, text] of outputs) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
}

console.log(`\n🎉 ${completed.length} 个 Docker 示例全部通过，输出快照已批量更新。`);
