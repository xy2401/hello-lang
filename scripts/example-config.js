import assert from 'node:assert/strict';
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

function program({ lang, file, probe }, version) {
  if (probe) return null;
  const name = file.split('/').at(-1);
  const src = '/src/' + name;
  const compile = (script, ...args) => ['sh', '-ec', script, 'example', src, ...args];
  switch (lang) {
    case 'java':
      if (name === 'SingleFileApp.java') return ['java', src];
      return compile(version === '25'
        ? 'javac --enable-preview --release 25 -encoding UTF-8 -d /tmp "$1" && exec java --enable-preview -ea -cp /tmp "$2"'
        : 'javac -encoding UTF-8 -d /tmp "$1" && exec java -ea -cp /tmp "$2"', name.slice(0, -5));
    case 'js': return file.endsWith('.ts')
      ? compile('tsc --target ES2020 --module commonjs --outDir /tmp "$1" && exec node "$2"', '/tmp/' + name.slice(0, -3) + '.js')
      : ['node', src];
    case 'c': return compile('gcc -std=c11 -Wall -Wextra -Wpedantic "$1" -o /tmp/demo && exec /tmp/demo');
    case 'cpp': return compile('g++ -std="$2" "$1" -o /tmp/demo && exec /tmp/demo',
      name.includes('cpp11') ? 'c++11' : name.includes('cpp23') ? 'c++23' : 'c++20');
    case 'rust': return compile('rustc --edition "$2" "$1" -o /tmp/demo && exec /tmp/demo', name.includes('async') ? '2018' : '2021');
    case 'go': return ['go', 'run', src];
    case 'csharp': return compile('mkdir /tmp/demo && cp "$1" /tmp/demo/Program.cs && cp /src/Demo.csproj /tmp/demo && exec dotnet run --project /tmp/demo/Demo.csproj');
    case 'kotlin': return compile('kotlinc "$1" -include-runtime -d /tmp/demo.jar && exec java -jar /tmp/demo.jar');
    case 'common-lisp': return ['sbcl', '--script', src];
    case 'scheme': return ['guile', '-s', src];
    case 'clojure': return compile('cd /opt/hello-lang && exec clojure -M "$1"');
    case 'python': case 'php': case 'ruby': case 'lua': case 'racket': return [lang, src];
    default: throw new Error('未配置执行方式 ' + lang);
  }
}

// These snippets print illustrative values. Check program execution only. Do
// not advertise the printed timings, GC settings or responses as measurements.
const illustrative = new Set([
  'JEP122_Metaspace', 'JEP180_HashMapTree', 'JEP155_CompletableFuture', 'JEP150_DateTime',
  'JEP174_Nashorn', 'JEP321_HttpClient', 'ZGCDemo', 'JEP409_SealedClasses', 'JEP444_VirtualThreads',
  'JEP439_GenerationalZGC', 'JEP506_ScopedValues', 'JEP519_CompactObjectHeaders', 'JEP521_GenerationalShenandoah',
  'node22_demo',
]);

const javaResults = {
  BasicDemo: /Person Info: Alice \(25 years old\)/,
  JEP126_Lambda: /10 \+ 5\) = 15/, MethodReferenceDemo: /Static Method Ref: World/,
  DefaultMethodsDemo: /Wheel count from static method: 4/, JEP107_Streams: /Parallel Stream Sum: 220/,
  OptionalDemo: /Optional Processed Name: DEFAULT_GUEST/, JEP135_Base64: /Base64 Decoded: .+/,
  JEP323_VarLambda: /Result: Hello JDK 11/, SingleFileApp: /Running directly without manual javac/,
  StringFilesDemo: /Success -> Hello JDK 11 Files.writeString/,
  JEP395_Records: /Equals check: true/, JEP378_TextBlocks: /"code": 200/,
  JEP394_PatternInstanceOf: /s.length\(\): \d+/, JEP356_RandomGenerators: /Generated pseudo-random int: -?\d+/,
  JEP431_SequencedCollections: /Reversed View: \[.+\]/, JEP440_RecordPatterns: /Calculated Area = 20000/,
  JEP441_SwitchPattern: /Long string matched: Hello JDK 21 Switch Pattern/,
  JEP512_InstanceMain: /void main\(\) executed directly/, JEP513_FlexibleConstructor: /Flexible Constructor Body executed! val = \d+/,
  JEP507_PrimitivePatterns: /switch\(val = 42\) -> byte 42/,
};

function taskFor(sourceFile, conf) {
  const { lang, file, image } = conf;
  const stem = file.split('/').at(-1).split('.')[0];
  const version = image.split(':').at(-1).split('-')[0];
  const versionArgv = runtime[lang];
  assert(versionArgv, '缺少运行版本命令 ' + file);
  const argv = program(conf, version);
  const language = lang === 'js' ? (file.endsWith('.ts') ? 'typescript' : 'javascript') : lang;
  const result = lang === 'java' ? (file.includes('/dsa/') ? /Java .+ tests passed successfully\./ : javaResults[stem])
    : file === 'python/basic_demo.py' ? /Calculated Bonus: \$850\.05[\s\S]*Person Info: Alice \(25 years old\)/ : null;
  const test = new RegExp('(?:^|[^0-9.])' + version.replaceAll('.', '\\.') + '(?:[._+-]|\\b)');
  return {
    repository: 'hello-lang', sourceFile, language, version, versionArgv, argv,
    imageKey: image.replace(/[^A-Za-z0-9]+/g, '_').toUpperCase() + '_IMAGE',
    extraFiles: lang === 'csharp' ? [{ file: 'scripts/csharp-demo.csproj', mount: 'src/Demo.csproj' }] : [],
    illustration: illustrative.has(stem),
    assertion: !argv ? 'runtime-version' : result ? 'expected-program-value' : 'program-output-only',
    assertVersion(text) {
      if (lang === 'java') {
        const observed = text.match(/^(?:openjdk|java) version "(?:1\.)?(\d+)(?:[."+_-])/m)?.[1];
        assert.equal(observed, version, 'JDK 主版本不符');
      } else {
        assert.match(text.split('\n').find(line => line.includes('kotlinc-jvm')) ?? text.split('\n')[0], test, '工具版本不符 ' + version);
      }
    },
    assertOutput(stdout, stderr) {
      assert(stdout.trim() && !isPlaceholder(stdout), '拒绝空输出或固定成功文案');
      assert.doesNotMatch(stderr, /^(Assertion failed|FAIL\b|Traceback \()/m, '示例断言失败');
      if (result) assert.match(stdout, result, '程序结果不符 ' + sourceFile);
    },
  };
}

export const languageExamples = new Map([...demosBySource].map(([source, conf]) => [source, taskFor(source, conf)]));
