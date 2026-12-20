import assert from 'node:assert/strict';
import { outputCheck } from './example-assertions.js';
import { demosBySource } from './docker-demo-configs.js';

// Known synthetic success messages must never appear as the output of a program.
export function isPlaceholder(output) {
  return /^=== (C#|Kotlin|Lua|Common Lisp|Rust) .+ ===\n\1 DSA tests passed successfully\.$/.test(output.trim())
    || /^=== Executed .+ ===\nOutput verification completed\.$/.test(output.trim());
}

// Commands are data, never shell fragments supplied by the CLI. For recipes
// requiring compilation, use positional arguments to keep filenames separate.
const runtime = {
  java: ['java', '-version'], python: ['python', '--version'], js: ['node', '-v'],
  c: ['gcc', '--version'], cpp: ['gcc', '--version'], rust: ['rustc', '--version'],
  go: ['go', 'version'], php: ['php', '-v'], ruby: ['ruby', '-v'], lua: ['lua', '-v'],
  csharp: ['dotnet', '--version'], kotlin: ['kotlinc', '-version'],
  'common-lisp': ['sbcl', '--version'], scheme: ['guile', '--version'],
  racket: ['racket', '--version'], clojure: ['sh', '-ec', "cd /opt/hello-lang && exec clojure -M -e '(println (clojure-version))'"],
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
    case 'c': return compile('gcc -std=c11 -Wall -Wextra -Wpedantic "$1" -o /tmp/demo && exec /tmp/demo');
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
    case 'kotlin': return compile('kotlinc "$1" -include-runtime -d /tmp/demo.jar && exec java -jar /tmp/demo.jar');
    case 'common-lisp': return ['sbcl', '--script', src];
    case 'scheme': return ['guile', '-s', src];
    case 'clojure': return compile('cd /opt/hello-lang && exec clojure -M "$1"');
    case 'python': case 'php': case 'ruby': case 'lua': case 'racket': return [lang, src];
    default: throw new Error('未配置执行方式 ' + lang);
  }
}

// 只接受对应工具的版本字段，避免误把日期、构建号、其他工具的版本当成目标版本。
const gcc = /^gcc (?:\([^)]+\) )?(\d+)\.\d+\.\d+\b/;
const versionFields = {
  c: gcc, cpp: gcc, js: /^v(\d+)\.\d+\.\d+$/,
  python: /^Python (\d+\.\d+)\.\d+$/, go: /^go version go(\d+\.\d+)(?:\.\d+)? /,
  rust: /^rustc (\d+\.\d+)\.\d+\b/, php: /^PHP (\d+\.\d+)\.\d+\b/,
  csharp: /^(\d+\.\d+)\.\d+$/, ruby: /^ruby (\d+\.\d+)\.\d+\b/,
};

function taskFor(sourceFile, conf) {
  const { lang, file, image } = conf;
  const version = image.split(':').at(-1).split('-')[0];
  const versionArgv = runtime[lang];
  assert(versionArgv, '缺少运行版本命令 ' + file);
  const argv = program(conf);
  const language = lang === 'js' ? (file.endsWith('.ts') ? 'typescript' : 'javascript') : lang;
  const result = outputCheck(file);
  const test = new RegExp('(?:^|[^0-9.])' + version.replaceAll('.', '\\.') + '(?:[._+-]|\\b)');
  return {
    repository: 'hello-lang', sourceFile, language, version, versionArgv, argv,
    imageKey: image.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase() + '_IMAGE',
    extraFiles: lang === 'csharp' ? [{ file: 'scripts/csharp-demo.csproj', mount: 'src/Demo.csproj' }] : [],
    assertion: !argv ? 'runtime-version' : result ? 'expected-program-value' : 'program-output-only',
    assertVersion(text) {
      if (lang === 'java') {
        const observed = text.match(/^(?:openjdk|java) version "(?:1\.)?(\d+)(?:[."+_-])/m)?.[1];
        assert.equal(observed, version, 'JDK 主版本不符');
      } else if (versionFields[lang]) {
        const first = text.split(/\r?\n/, 1)[0];
        assert.equal(first.match(versionFields[lang])?.[1], version, '工具版本不符 ' + version);
      } else {
        assert.match(text.split('\n').find(line => line.includes('kotlinc-jvm')) ?? text.split('\n')[0], test, '工具版本不符 ' + version);
      }
    },
    assertOutput(stdout, stderr) {
      assert(stdout.trim() && !isPlaceholder(stdout), '拒绝空输出或固定成功文案');
      assert.doesNotMatch(stderr, /Assertion failed|AssertionError|ERR_ASSERTION|^FAIL\b|^Traceback \(|^PHP Fatal error:|^panic:/m, '示例断言失败');
      if (result) result(stdout);
    },
  };
}

export const languageExamples = new Map([...demosBySource].map(([source, conf]) => [source, taskFor(source, conf)]));
