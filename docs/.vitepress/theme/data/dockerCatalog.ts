export type DockerEvidenceStatus = 'verified' | 'partial' | 'documented' | 'unsupported'
export type DockerRunMode = 'container' | 'custom-image' | 'native' | 'browser'

export interface DockerImageRef {
  role: 'builder' | 'runtime' | 'server' | 'client'
  tag: string
  digest?: string
  digestKey?: string
  source: 'official' | 'vendor' | 'custom-official-base'
}

export interface DockerCatalogEntry {
  id: string
  name: string
  mode: DockerRunMode
  status: DockerEvidenceStatus
  images: DockerImageRef[]
  toolRoots: string[]
  keyTools: string[]
  buildCommand: string
  runCommand: string
  note?: string
}

const builderRuntime = (id: string, name: string, builder: string, runtime: string, tools: string[], buildCommand: string, runCommand: string, toolRoots = ['/usr/local/bin', '/usr/bin']) => ({
  id, name, mode: 'container' as const, status: 'documented' as const,
  images: [
    { role: 'builder' as const, tag: builder, digestKey: builder.split(' ')[0].replace(/[^a-z0-9]+/gi, '_').toUpperCase() + '_IMAGE', source: 'official' as const },
    { role: 'runtime' as const, tag: runtime, source: 'official' as const },
  ], toolRoots, keyTools: tools, buildCommand, runCommand,
})

export const dockerCatalog: DockerCatalogEntry[] = [
  { ...builderRuntime('java', 'Java', 'eclipse-temurin:25-jdk-alpine', 'eclipse-temurin:25-jre-alpine', ['java', 'javac', 'jar', 'jcmd', 'jdb', 'jdeps', 'jfr', 'jlink', 'jmap', 'jps', 'jshell', 'jstack', 'jstat'], 'javac -d /tmp/classes Main.java', 'java -cp /app Main'), toolRoots: ['/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'] },
  builderRuntime('cpp', 'C & C++', 'gcc:14', 'debian:bookworm-slim', ['gcc', 'g++', 'cpp', 'gcov', 'gprof', 'ld'], 'gcc hello.c -o hello-c && g++ hello.cpp -o hello-cpp', '/app/hello-c && /app/hello-cpp'),
  builderRuntime('go', 'Go', 'golang:1.22-alpine', 'debian:bookworm-slim', ['go', 'gofmt'], 'CGO_ENABLED=0 go build -o /out/app main.go', '/app/app'),
  builderRuntime('rust', 'Rust', 'rust:1.75-alpine', 'debian:bookworm-slim', ['rustc', 'cargo', 'rustdoc', 'rustfmt', 'clippy-driver'], 'rustc -O main.rs -o /out/app', '/app/app'),
  builderRuntime('csharp', 'C#', 'mcr.microsoft.com/dotnet/sdk:8.0-alpine', 'mcr.microsoft.com/dotnet/runtime:8.0-alpine', ['dotnet'], 'dotnet publish -c Release -o /out', 'dotnet /app/Demo.dll'),
  { id: 'kotlin', name: 'Kotlin', mode: 'custom-image', status: 'documented', images: [
    { role: 'builder', tag: 'hello-lang-kotlin:2.0.10', digestKey: 'KOTLIN_BUILDER_IMAGE', source: 'custom-official-base' },
    { role: 'runtime', tag: 'eclipse-temurin:21-jre', digestKey: 'ECLIPSE_TEMURIN_21_JRE_IMAGE', source: 'official' },
  ], toolRoots: ['/opt/kotlin/bin', '/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['kotlinc', 'kotlin', 'java', 'javac', 'jar'], buildCommand: 'kotlinc Main.kt -include-runtime -d /out/app.jar', runCommand: 'java -jar /app/app.jar', note: 'Kotlin 编译器固定版本安装在 Temurin 官方基础镜像中，不再使用社区成品镜像。' },
  { id: 'groovy', name: 'Groovy', mode: 'custom-image', status: 'documented', images: [
    { role: 'builder', tag: 'eclipse-temurin:25-jdk + groovy-5.1.0', source: 'custom-official-base' },
    { role: 'runtime', tag: 'eclipse-temurin:25-jre', source: 'official' },
  ], toolRoots: ['/opt/groovy/bin', '/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['groovy', 'groovyc', 'groovysh', 'grape', 'java'], buildCommand: 'groovyc -d /out Hello.groovy', runCommand: 'groovy Hello.groovy', note: '在 Temurin 官方 JDK 上安装 Apache Groovy 固定发行包；证据尚待 Docker 工作流采集。' },
  { id: 'scala', name: 'Scala', mode: 'custom-image', status: 'documented', images: [
    { role: 'builder', tag: 'eclipse-temurin:25-jdk + scala-3.3.8', source: 'custom-official-base' },
    { role: 'runtime', tag: 'eclipse-temurin:25-jre', source: 'official' },
  ], toolRoots: ['/opt/scala/bin', '/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['scala', 'scalac', 'scaladoc', 'java'], buildCommand: 'scalac -d /out Hello.scala', runCommand: 'scala Hello', note: 'Scala 3.3 LTS 固定发行包与 Temurin 官方 JDK 组合；证据尚待 Docker 工作流采集。' },
  { id: 'clojure', name: 'Clojure', mode: 'custom-image', status: 'documented', images: [
    { role: 'builder', tag: 'eclipse-temurin:25-jdk + clojure-tools-1.12.5.1664', source: 'custom-official-base' },
    { role: 'runtime', tag: 'eclipse-temurin:25-jre', source: 'official' },
  ], toolRoots: ['/usr/local/bin', '/opt/java/openjdk/bin', '/usr/bin'], keyTools: ['clojure', 'clj', 'java'], buildCommand: "clojure -M -e '(compile (quote hello.core))'", runCommand: 'clojure -M -m hello.core', note: '官方 Clojure CLI 安装在 Temurin JDK 上，并在构建阶段预取基础依赖；证据尚待 Docker 工作流采集。' },
  builderRuntime('typescript', 'TypeScript', 'node:20-alpine + typescript@5.9.3', 'node:20-alpine', ['node', 'npm', 'npx', 'tsc'], 'tsc --outDir /out main.ts', 'node /app/main.js'),
  { id: 'javascript', name: 'JavaScript', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'node:22-alpine', digestKey: 'NODE_22_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['node', 'npm', 'npx', 'corepack'], buildCommand: 'node --check main.js', runCommand: 'node main.js' },
  { id: 'python', name: 'Python', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'python:3.12-slim', digestKey: 'PYTHON_3_12_SLIM_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['python', 'pip', 'pydoc', 'idle'], buildCommand: 'python -m py_compile main.py', runCommand: 'python main.py' },
  { id: 'ruby', name: 'Ruby', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'ruby:3.3-alpine', digestKey: 'RUBY_3_3_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['ruby', 'gem', 'bundle', 'irb', 'rake'], buildCommand: 'ruby -c main.rb', runCommand: 'ruby main.rb' },
  { id: 'php', name: 'PHP', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'php:8.3-alpine', digestKey: 'PHP_8_3_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['php', 'php-config', 'phpize'], buildCommand: 'php -l main.php', runCommand: 'php main.php' },
  { id: 'lisp', name: 'Lisp 家族', mode: 'custom-image', status: 'documented', images: [
    { role: 'runtime', tag: 'clfoundation/sbcl:2.6.8', digestKey: 'CLFOUNDATION_SBCL_2_6_8_IMAGE', source: 'vendor' },
    { role: 'runtime', tag: 'hello-lang-guile:3.0.11', source: 'custom-official-base' },
    { role: 'runtime', tag: 'hello-lang-clojure:1.12.5', source: 'custom-official-base' },
    { role: 'runtime', tag: 'hello-lang-racket:9.3', source: 'custom-official-base' },
  ], toolRoots: ['/usr/local/bin', '/opt/guile/bin', '/usr/local/lib/clojure', '/opt/racket/bin'], keyTools: ['sbcl', 'guile', 'clojure', 'racket', 'raco'], buildCommand: 'docker build Dockerfile.guile / Dockerfile.clojure / Dockerfile.racket', runCommand: 'sbcl --script | guile -s | clojure -M | racket', note: '聚合产品同时记录四个方言运行时；Common Lisp 使用社区基金会镜像，其余自定义镜像从官方发布物或官方基础镜像构建。' },
  { id: 'lua', name: 'Lua', mode: 'custom-image', status: 'documented', images: [
    { role: 'builder', tag: 'gcc:14', digestKey: 'GCC_14_IMAGE', source: 'official' },
    { role: 'runtime', tag: 'hello-lang-lua:5.5.1', source: 'custom-official-base' },
  ], toolRoots: ['/opt/lua/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['lua', 'luac'], buildCommand: 'make && make INSTALL_TOP=/opt/lua install', runCommand: 'lua main.lua', note: 'Lua 5.5.1 从 lua.org 官方源码和固定 SHA-256 构建，不依赖第三方成品镜像。' },
  { id: 'html', name: 'HTML', mode: 'custom-image', status: 'documented', images: [{ role: 'builder', digestKey: 'NODE_22_BOOKWORM_SLIM_IMAGE', tag: 'node:22-bookworm-slim + pug@3.0.4 + html-validate@11.10.0', source: 'custom-official-base' }, { role: 'runtime', tag: 'nginx:1.28-alpine', digestKey: 'NGINX_1_28_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['node', 'npm', 'pug-build', 'html-validate', 'nginx'], buildCommand: 'pug-build index.pug dist/index.html && html-validate dist/index.html', runCommand: 'nginx -g "daemon off;" + HTTP GET /' },
  { id: 'css', name: 'CSS', mode: 'custom-image', status: 'documented', images: [{ role: 'builder', digestKey: 'NODE_22_BOOKWORM_SLIM_IMAGE', tag: 'node:22-bookworm-slim + sass@1.103.1 + postcss@8.5.26 + stylelint@17.14.1', source: 'custom-official-base' }, { role: 'runtime', tag: 'nginx:1.28-alpine', digestKey: 'NGINX_1_28_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['node', 'npm', 'sass', 'postcss', 'autoprefixer', 'stylelint', 'nginx'], buildCommand: 'sass style.scss style.css && postcss style.css --use autoprefixer -o dist/style.css && stylelint dist/style.css', runCommand: 'nginx -g "daemon off;" + HTTP GET /dist/style.css' },
]

export const dockerCatalogById = Object.fromEntries(dockerCatalog.map((entry) => [entry.id, entry])) as Record<string, DockerCatalogEntry>
