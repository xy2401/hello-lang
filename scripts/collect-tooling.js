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
  return {
    id, repository: 'hello-lang', roots, keys: [...tasks.map(task => task.imageKey), ...extra],
    examples: tasks.map((task, index) => [task, index]),
  }
}

function webInventory(id) {
  const source = 'demos/' + id + '/basic_demo.' + id
  const validator = id === 'html' ? ['/app/node_modules/.bin/html-validate', '/app/' + source]
    : ['/app/node_modules/.bin/stylelint', '/app/' + source, '--config', '/app/scripts/stylelint.config.mjs']
  return {
    ...inventory(id, [], ['NODE_22_BOOKWORM_SLIM_IMAGE', 'NGINX_1_28_ALPINE_IMAGE']),
    async checkWeb(session, [builder, runtime]) {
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

const entries = [
  inventory('java', ['java/jdk25/JEP512_InstanceMain.java'], ['ECLIPSE_TEMURIN_25_JRE_ALPINE_IMAGE'], ['/opt/java/openjdk/bin']),
  inventory('cpp', ['cpp/cpp23_demo.cpp'], ['DEBIAN_BOOKWORM_SLIM_IMAGE']),
  inventory('go', ['go/basic_demo.go'], ['DEBIAN_BOOKWORM_SLIM_IMAGE']),
  inventory('rust', ['rust/ownership_demo.rs'], ['DEBIAN_BOOKWORM_SLIM_IMAGE']),
  inventory('csharp', ['csharp/BasicDemo.cs'], ['MCR_MICROSOFT_COM_DOTNET_RUNTIME_8_0_ALPINE_IMAGE']),
  inventory('kotlin', ['kotlin/kotlin2_demo.kt'], ['ECLIPSE_TEMURIN_21_JRE_IMAGE'], ['/opt/kotlinc/bin', '/opt/java/openjdk/bin']),
  inventory('typescript', ['js/typescript_demo.ts']),
  inventory('javascript', ['js/node22_demo.js']),
  inventory('python', ['python/basic_demo.py']),
  inventory('ruby', ['ruby/basic_demo.rb']),
  inventory('php', ['php/basic_demo.php']),
  inventory('lisp', ['lisp/common_lisp_demo.lisp', 'lisp/scheme_demo.scm', 'lisp/clojure_demo.clj', 'lisp/racket_demo.rkt'],
    [], ['/usr/local/bin', '/opt/guile/bin', '/usr/local/lib/clojure', '/opt/racket/bin']),
  inventory('lua', ['lua/lua55_demo.lua'], [], ['/opt/lua/bin']),
  webInventory('html'), webInventory('css'),
]
await collectTools(root, entries, process.argv.slice(2))
