import assert from 'node:assert/strict';
import fs from 'node:fs';
import { scalaClasspath } from './scala-compiler.js';
import { checkMovieOutput, datasetMount, datasetFile } from './shared-capture/vectors/validation.mjs';
import { outputCheck } from './example-assertions.js';
import { demosBySource } from './docker-demo-configs.js';

const reference = JSON.parse(fs.readFileSync(new URL('../' + datasetFile, import.meta.url), 'utf8'));

// Known synthetic success messages must never appear as the output of a program.
export function isPlaceholder(output) {
  return /^=== (C#|Kotlin|Lua|Common Lisp|Rust) .+ ===\n\1 DSA tests passed successfully\.$/.test(output.trim())
    || /^=== Executed .+ ===\nOutput verification completed\.$/.test(output.trim());
}

// Commands are data, never shell fragments supplied by the CLI. For recipes
// requiring compilation, use positional arguments to keep filenames separate.
const runtime = {
  groovy: ['groovy', '--version'],
  scala: ['sh', '-ec', scalaClasspath + '\nexec java -cp "$cp" dotty.tools.dotc.Main -version'],
  java: ['java', '-version'], python: ['python', '--version'], js: ['node', '-v'],
  c: ['gcc', '--version'], cpp: ['gcc', '--version'], rust: ['rustc', '--version'],
  go: ['go', 'version'], php: ['php', '-v'], ruby: ['ruby', '-v'], lua: ['lua', '-v'],
  csharp: ['dotnet', '--version'],
  kotlin: ['java', '-cp', '/opt/gradle/lib/*', 'org.jetbrains.kotlin.cli.jvm.K2JVMCompiler', '-no-stdlib', '-no-reflect', '-version'],
  'common-lisp': ['sbcl', '--version'], scheme: ['guile', '--version'],
  racket: ['racket', '--version'],
  clojure: ['clojure', '-M', '-e', '(println (clojure-version))'],
  typescript: ['sh', '-ec', 'tsc --version && node -v'],
};

// 仅在演示相关功能时开启 VM 参数。命令和参数一并写入证据。
const vmFlags = {
  'ZGCDemo.java': ['-XX:+UnlockExperimentalVMOptions', '-XX:+UseZGC', '-Xmx128m'],
  'JEP439_GenerationalZGC.java': ['-XX:+UseZGC', '-XX:+ZGenerational', '-Xmx128m'],
  'JEP519_CompactObjectHeaders.java': ['-XX:+UseCompactObjectHeaders'],
  'JEP521_GenerationalShenandoah.java': ['-XX:+UseShenandoahGC', '-XX:ShenandoahGCMode=generational', '-Xmx128m'],
};

function program({ lang, file, probe }) {
  if (probe) return null;
  const name = file.split('/').at(-1);
  const src = '/src/' + name;
  const compile = (script, ...args) => ['sh', '-ec', script, 'example', src, ...args];
  switch (lang) {
    case 'java': {
      if (name === 'SingleFileApp.java') return ['java', src, '10', '20', '30'];
      const preview = name === 'JEP507_PrimitivePatterns.java';
      const javac = preview ? 'javac --enable-preview --release 25' : 'javac';
      const flags = preview ? ['--enable-preview'] : vmFlags[name] ?? [];
      return compile(javac + ' -encoding UTF-8 -d /tmp "$1" && shift && exec java -ea -cp /tmp "$@"',
        ...flags, name.slice(0, -5));
    }
    case 'js': return file.endsWith('.ts')
      ? compile('tsc --target ES2020 --module commonjs --outDir /tmp "$1" && exec node "$2"', '/tmp/' + name.slice(0, -3) + '.js')
      : compile('cp "$1" /tmp/demo.mjs && exec node /tmp/demo.mjs');
    case 'groovy': return ['groovy', src];
    case 'scala': return compile(scalaClasspath + '\n' +
      'java -cp "$cp" dotty.tools.dotc.Main -classpath "$cp" -d /tmp "$1" && exec java -cp "/tmp:$cp" Movies');
    case 'c': if (file.includes('/vectors/')) return compile('gcc -std=c11 -O2 -Wall -Wextra "$1" -lm -o /tmp/demo && exec /tmp/demo');
      return compile('gcc -std=c11 -Wall -Wextra -Wpedantic "$1" -o /tmp/demo && exec /tmp/demo');
    case 'cpp': return compile('g++ -std="$2" "$1" -o /tmp/demo && exec /tmp/demo',
      name.includes('cpp11') ? 'c++11' : name.includes('cpp23') ? 'c++23' : 'c++20');
    case 'rust': return compile('rustc --edition "$2" "$1" -o /tmp/demo && exec /tmp/demo', name.includes('async') ? '2018' : '2021');
    case 'go': return ['env', 'GOTOOLCHAIN=local', 'GOPROXY=off', 'go', 'run', src];
    case 'csharp': return compile([
      'export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE=1',
      'mkdir /tmp/demo /tmp/empty',
      'cp "$1" /tmp/demo/Program.cs',
      'cp /src/Demo.csproj /tmp/demo',
      'cd /tmp/demo',
      'dotnet restore --source /tmp/empty -p:NuGetAudit=false --verbosity quiet',
      'exec dotnet run --no-restore',
    ].join(' && '));
    case 'kotlin': return compile([
      'stdlib=/opt/gradle/lib/kotlin-stdlib-2.0.20.jar',
      'java -cp "/opt/gradle/lib/*" org.jetbrains.kotlin.cli.jvm.K2JVMCompiler -no-stdlib -no-reflect -classpath "$stdlib" -d /tmp/classes "$1"',
      'exec java -cp "/tmp/classes:$stdlib" "$2"',
    ].join(' && '), name[0].toUpperCase() + name.slice(1, -3) + 'Kt');
    case 'common-lisp': return ['sbcl', '--script', src];
    case 'scheme': return ['guile', '--no-auto-compile', '-s', src];
    case 'clojure': return ['clojure', '-M', src];
    case 'python': case 'php': case 'ruby': case 'lua': case 'racket': return [lang, src];
    default: throw new Error('未配置执行方式 ' + lang);
  }
}

// 只接受对应工具的版本字段，避免误把日期、构建号、其他工具的版本当成目标版本。
const gcc = /^gcc (?:\([^)]+\) )?(\d+)\.\d+\.\d+\b/;
const versionFields = {
  groovy: /^Groovy Version: (\d+\.\d+\.\d+)\b/, scala: /^Scala compiler version (\d+\.\d+\.\d+)\b/,
  c: gcc, cpp: gcc, js: /^v(\d+)\.\d+\.\d+$/,
  python: /^Python (\d+\.\d+)\.\d+$/, go: /^go version go(\d+\.\d+)(?:\.\d+)? /,
  rust: /^rustc (\d+\.\d+)\.\d+\b/, php: /^PHP (\d+\.\d+)\.\d+\b/,
  csharp: /^(\d+\.\d+)\.\d+$/, ruby: /^ruby (\d+\.\d+)\.\d+\b/,
  lua: /^Lua (\d+\.\d+\.\d+)\b/, 'common-lisp': /^SBCL (\d+\.\d+\.\d+)\b/,
  racket: /^Welcome to Racket v(\d+\.\d+)\b/, scheme: /^guile \(GNU Guile\) (\d+\.\d+\.\d+)\b/,
  clojure: /^(\d+\.\d+\.\d+)$/, kotlin: /^info: kotlinc-jvm (\d+\.\d+\.\d+)\b/,
  typescript: /^Version (\d+\.\d+\.\d+)$/,
};

function taskFor(sourceFile, conf) {
  const { lang, file, image } = conf;
  const version = conf.version ?? ({ groovy: '5.1.0', scala: '3.3.8', clojure: '1.12.5', kotlin: '2.0.20', scheme: '3.0.9' })[lang] ?? image.split(':').at(-1).split('-')[0];
  const language = lang === 'js' ? (file.endsWith('.ts') ? 'typescript' : 'javascript') : lang;
  const versionArgv = runtime[language === 'typescript' ? language : lang];
  assert(versionArgv, '缺少运行版本命令 ' + file);
  const argv = program(conf);
  const movies = file.includes('/vectors/');
  const result = movies ? text => checkMovieOutput(text, reference) : outputCheck(file);
  assert(!argv || result, '缺少示例结果断言 ' + file);
  return {
    repository: 'hello-lang', sourceFile, language, version, versionArgv, argv,
    imageKey: ({ groovy: 'GROOVY_IMAGE', scala: 'SCALA_IMAGE' })[lang] ??
      image.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase() + '_IMAGE',
    dataset: movies ? { name: reference.dataset.name, mount: datasetMount } : undefined,
    extraFiles: [
      ...(lang === 'csharp' ? [{ file: 'scripts/csharp-demo.csproj', mount: 'src/Demo.csproj' }] : []),
      ...(movies ? [{ file: datasetFile, mount: datasetMount }] : []),
    ],
    assertion: argv ? 'expected-program-value' : 'runtime-version',
    assertVersion(text) {
      if (lang === 'java') {
        const observed = text.match(/^(?:openjdk|java) version "(?:1\.)?(\d+)(?:[."+_-])/m)?.[1];
        assert.equal(observed, version, 'JDK 主版本不符');
      } else {
        const lines = text.split(/\r?\n/);
        const field = versionFields[language === 'typescript' ? language : lang];
        // The Scala compiler on JDK 25 can print JVM warnings before its banner.
        const banner = lang === 'scala' ? lines.find(line => field.test(line)) : lines[0];
        const observed = banner?.match(field)?.[1];
        assert.equal(observed, version, '工具版本不符 ' + version);
        if (language === 'typescript') assert.match(lines[1], /^v20\.\d+\.\d+$/, 'Node 版本不符');
      }
    },
    assertOutput(stdout, stderr) {
      assert(stdout.trim() && !isPlaceholder(stdout), '拒绝空输出或固定成功文案');
      assert.doesNotMatch(stderr, /Assertion failed|AssertionError|ERR_ASSERTION|^FAIL\b|^Traceback \(|^PHP Fatal error:|^panic:/m, '示例断言失败');
      result(stdout);
    },
  };
}

export const languageExamples = new Map([...demosBySource].map(([source, conf]) => [source, taskFor(source, conf)]));
