import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { languageExamples } from './example-config.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const tools = process.env.HELLO_DOCKER_HOME ?? path.resolve(root, '../hello-docker')
const { collectTools } = await import(pathToFileURL(path.resolve(tools, 'scripts/examples/tools.mjs')))

function inventory(id, files, extra = [], roots = []) {
  const tasks = files.map(file => languageExamples.get('demos/' + file))
  const keys = [...new Set([...tasks.map(task => task.imageKey), ...extra])]
  return {
    id, repository: 'hello-lang', roots, keys,
    examples: tasks.map(task => [task, keys.indexOf(task.imageKey)]),
  }
}

function webInventory(id) {
  const source = 'demos/' + id + '/basic_demo.' + id
  const validator = id === 'html' ? ['/app/node_modules/.bin/html-validate', '/app/' + source]
    : ['/app/node_modules/.bin/stylelint', '/app/' + source, '--config', '/app/scripts/stylelint.config.mjs']
  return {
    ...inventory(id, [], ['NODE_22_BOOKWORM_SLIM_IMAGE', 'NGINX_1_28_ALPINE_IMAGE']),
    async checkSession(session, [builder, runtime]) {
      const inputs = ['node_modules', 'scripts', 'package.json', source].map(file => [path.join(root, file), '/app/' + file])
      const validation = await session.run(builder, ['sh', '-ec', 'cd /app && exec "$@"', 'validate', ...validator], inputs)
      const name = path.basename(source)
      const script = [
        'printf "events {} http { server { listen 8080; root /srv; } }" > /tmp/nginx.conf',
        'nginx -c /tmp/nginx.conf',
        'wget -qO- "http://127.0.0.1:8080/$1"',
      ].join(' && ')
      const served = await session.run(runtime, ['sh', '-ec', script, 'serve', name], [[path.join(root, source), '/srv/' + name]])
      assert.equal(served.stdout, fs.readFileSync(path.join(root, source), 'utf8'))
      return validator.join(' ') + '\n' + validation.stdout + '\nHTTP GET /' + name + '\n' + served.stdout
    },
  }
}

const compiled = (id, key, tools, script, expected) => ({
  ...inventory(id, [], [key]), required: tools,
  async checkSession(session, [ref]) {
    const result = await session.run(ref, ['sh', '-ec', script])
    assert.match(result.stdout, expected, id + ': compiler or result mismatch')
    return '$ ' + script + '\n' + result.stdout + result.stderr
  },
})

const groovy = compiled('groovy', 'GROOVY_IMAGE', ['groovy', 'groovyc', 'java'], [
  'groovy --version',
  'echo \'class Hello { static void main(String[] args) { println([2, 3, 4].collect { it * it }.sum()) } }\' > Hello.groovy',
  'groovyc Hello.groovy',
  'java -cp ".:$GROOVY_HOME/lib/*" Hello',
].join('\n'), /^Groovy Version: 5\.1\.0\b[^\n]*\n29\s*$/)

const scala = compiled('scala', 'SCALA_IMAGE', ['java', 'sbt'], [
  // The sbt image caches Scala 3 artifacts, without a separate scalac launcher.
  'cache=/home/sbtuser/.cache/coursier',
  'cp=$(find "$cache" -type f -name "*.jar" | grep -E "/(scala3-.*-3\\.3\\.8|scala-library-2\\.13\\.[0-9]+|scala-asm-.*|tasty-core_3-3\\.3\\.8|compiler-interface-1\\.10\\.7|util-interface-.*|jline-.*-3\\.29\\.0)\\.jar$" | sort | paste -sd:)',
  'java -cp "$cp" dotty.tools.dotc.Main -version 2>&1',
  'echo \'object Hello { def main(args: Array[String]): Unit = println(List(2,3,4).map(n => n*n).sum) }\' > Hello.scala',
  'java -cp "$cp" dotty.tools.dotc.Main -classpath "$cp" -d . Hello.scala',
  'java -cp ".:$cp" Hello',
].join('\n'), /Scala compiler version 3\.3\.8\b[\s\S]*\n29\s*$/)

const entries = [
  groovy, scala,
  { ...inventory('clojure', ['lisp/clojure_demo.clj']), required: ['clojure', 'clj', 'java'] },
  inventory('java', ['java/jdk25/JEP512_InstanceMain.java'], ['ECLIPSE_TEMURIN_25_JRE_ALPINE_IMAGE'], ['/opt/java/openjdk/bin']),
  inventory('cpp', ['cpp/cpp23_demo.cpp'], ['DEBIAN_BOOKWORM_SLIM_IMAGE']),
  inventory('go', ['go/basic_demo.go'], ['DEBIAN_BOOKWORM_SLIM_IMAGE']),
  inventory('rust', ['rust/ownership_demo.rs'], ['DEBIAN_BOOKWORM_SLIM_IMAGE']),
  inventory('csharp', ['csharp/BasicDemo.cs'], ['MCR_MICROSOFT_COM_DOTNET_RUNTIME_8_0_ALPINE_IMAGE']),
  { ...inventory('kotlin', ['kotlin/kotlin2_demo.kt'], [], ['/opt/gradle/bin', '/opt/java/openjdk/bin']), required: ['gradle', 'java'] },
  { ...inventory('typescript', ['js/typescript_demo.ts', 'typescript/dsa/linear/dynamic_array.ts',
    'typescript/dsa/sorting/quick_sort.ts']), required: ['tsc', 'node', 'npm'] },
  inventory('javascript', ['js/node22_demo.js']),
  inventory('python', ['python/basic_demo.py']),
  inventory('ruby', ['ruby/basic_demo.rb']),
  inventory('php', ['php/basic_demo.php']),
  { ...inventory('lisp', ['lisp/common_lisp_demo.lisp', 'lisp/scheme_demo.scm', 'lisp/clojure_demo.clj', 'lisp/racket_demo.rkt'],
    [], ['/usr/local/bin', '/usr/bin', '/usr/local/lib/clojure', '/opt/racket/bin']),
    required: ['sbcl', 'guile', 'clojure', 'racket', 'raco'] },
  { ...inventory('lua', ['lua/lua55_demo.lua']), required: ['lua', 'luac'] },
  webInventory('html'), webInventory('css'),
]
await collectTools(root, entries, process.argv.slice(2))
