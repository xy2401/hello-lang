export type DockerEvidenceStatus = 'verified' | 'partial' | 'documented' | 'unsupported'
export type DockerRunMode = 'container' | 'custom-image' | 'native' | 'browser'

export interface DockerImageRef {
  role: 'builder' | 'runtime' | 'server' | 'client'
  tag: string
  digest?: string
  digestKey?: string
  source: 'official' | 'vendor' | 'custom-official-base' | 'community'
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
  { id: 'kotlin', name: 'Kotlin', mode: 'container', status: 'documented', images: [
    { role: 'builder', tag: 'gradle:8.11.1-jdk21-alpine', digestKey: 'GRADLE_8_11_1_JDK21_ALPINE_IMAGE', source: 'official' },
  ], toolRoots: ['/opt/gradle/bin', '/opt/gradle/lib', '/opt/java/openjdk/bin'], keyTools: ['java', 'gradle', 'javac', 'jar'],
    buildCommand: 'java -cp "/opt/gradle/lib/*" org.jetbrains.kotlin.cli.jvm.K2JVMCompiler -no-stdlib -no-reflect -classpath /opt/gradle/lib/kotlin-stdlib-2.0.20.jar -d /tmp/classes Main.kt',
    runCommand: 'java -cp /tmp/classes:/opt/gradle/lib/kotlin-stdlib-2.0.20.jar MainKt',
    note: '使用 Gradle 发行包内的 Kotlin 2.0.20 编译器和标准库，在同一 JDK 21 环境执行。' },
  { id: 'groovy', name: 'Groovy', mode: 'container', status: 'documented', images: [
    { role: 'builder', tag: 'groovy:5.1.0-jdk21-alpine', digestKey: 'GROOVY_IMAGE', source: 'official' },
  ], toolRoots: ['/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['groovy', 'groovyc', 'groovysh', 'java'],
    buildCommand: 'groovyc Hello.groovy', runCommand: 'java -cp ".:$GROOVY_HOME/lib/*" Hello', note: '用 Groovy 发行镜像中的 JDK 21 编译并运行列表求和示例。' },
  { id: 'scala', name: 'Scala', mode: 'container', status: 'documented', images: [
    { role: 'builder', tag: 'sbtscala/scala-sbt:eclipse-temurin-alpine-25.0.4_7_1.13.0_3.3.8', digestKey: 'SCALA_IMAGE', source: 'vendor' },
  ], toolRoots: ['/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['sbt', 'java'],
    buildCommand: 'java -cp "$cp" dotty.tools.dotc.Main -classpath "$cp" -d . Hello.scala', runCommand: 'java -cp ".:$cp" Hello', note: '使用 sbtscala 镜像缓存的 Scala 3.3.8 编译器类和依赖，不下载 Maven 包。完整命令见会话记录。' },
  { id: 'clojure', name: 'Clojure', mode: 'container', status: 'documented', images: [
    { role: 'builder', tag: 'clojure:temurin-25-tools-deps-1.12.5.1664-bookworm-slim', digestKey: 'CLOJURE_TEMURIN_25_TOOLS_DEPS_1_12_5_1664_BOOKWORM_SLIM_IMAGE', source: 'official' },
  ], toolRoots: ['/opt/java/openjdk/bin', '/usr/local/bin', '/usr/bin'], keyTools: ['clojure', 'clj', 'java'],
    buildCommand: 'clojure --version', runCommand: 'clojure -M clojure_demo.clj', note: '在同一 Clojure CLI 镜像中验证不可变集合、原子更新、序列和 Java 互操作。' },
  { id: 'typescript', name: 'TypeScript', mode: 'custom-image', status: 'documented', images: [
    { role: 'builder', tag: 'localhost/hello-capture/typescript:5.9.3-node20', digestKey: 'HELLO_LANG_TYPESCRIPT_5_9_3_NODE20_IMAGE', source: 'custom-official-base' },
  ], toolRoots: ['/usr/local/bin', '/opt/typescript/bin'], keyTools: ['node', 'npm', 'npx', 'tsc'],
    buildCommand: 'tsc --target ES2020 --module commonjs --outDir /tmp main.ts', runCommand: 'node /tmp/main.js',
    note: '复用锁定的 Node.js 20 镜像和项目已安装的 TypeScript 5.9.3，离线构建后在同一镜像中编译和执行。' },
  { id: 'javascript', name: 'JavaScript', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'node:22-alpine', digestKey: 'NODE_22_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['node', 'npm', 'npx', 'corepack'], buildCommand: 'node --check main.js', runCommand: 'node main.js' },
  { id: 'python', name: 'Python', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'python:3.12-slim', digestKey: 'PYTHON_3_12_SLIM_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['python', 'pip', 'pydoc', 'idle'], buildCommand: 'python -m py_compile main.py', runCommand: 'python main.py' },
  { id: 'ruby', name: 'Ruby', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'ruby:3.3-alpine', digestKey: 'RUBY_3_3_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['ruby', 'gem', 'bundle', 'irb', 'rake'], buildCommand: 'ruby -c main.rb', runCommand: 'ruby main.rb' },
  { id: 'php', name: 'PHP', mode: 'container', status: 'documented', images: [{ role: 'runtime', tag: 'php:8.3-alpine', digestKey: 'PHP_8_3_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['php', 'php-config', 'phpize'], buildCommand: 'php -l main.php', runCommand: 'php main.php' },
  { id: 'lisp', name: 'Lisp 家族', mode: 'container', status: 'documented', images: [
    { role: 'runtime', tag: 'clfoundation/sbcl:2.6.8-bookworm-slim', digestKey: 'CLFOUNDATION_SBCL_2_6_8_BOOKWORM_SLIM_IMAGE', source: 'vendor' },
    { role: 'runtime', tag: 'xgqt/ci-alpine-guile:3.1.0.2025.02.19.21.03-alpine3.23.0', digestKey: 'XGQT_CI_ALPINE_GUILE_3_1_0_2025_02_19_21_03_ALPINE3_23_0_IMAGE', source: 'community' },
    { role: 'runtime', tag: 'clojure:temurin-25-tools-deps-1.12.5.1664-bookworm-slim', digestKey: 'CLOJURE_TEMURIN_25_TOOLS_DEPS_1_12_5_1664_BOOKWORM_SLIM_IMAGE', source: 'official' },
    { role: 'runtime', tag: 'racket/racket:9.3', digestKey: 'RACKET_RACKET_9_3_IMAGE', source: 'vendor' },
  ], toolRoots: ['/usr/local/bin', '/usr/bin', '/usr/local/lib/clojure', '/opt/racket/bin'], keyTools: ['sbcl', 'guile', 'clojure', 'racket', 'raco'],
    buildCommand: 'node scripts/collect-tooling.js --plan --lang lisp', runCommand: 'node scripts/collect-tooling.js --engine podman --lang lisp',
    note: '按四个镜像摘要分别核对 SBCL、Guile、Clojure 和 Racket 的工具与示例结果。' },
  { id: 'lua', name: 'Lua', mode: 'container', status: 'documented', images: [
    { role: 'runtime', tag: 'nickblah/lua:5.5.1-bookworm', digestKey: 'NICKBLAH_LUA_5_5_1_BOOKWORM_IMAGE', source: 'community' },
  ], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['lua', 'luac'], buildCommand: 'luac -p main.lua', runCommand: 'lua main.lua',
    note: '本次使用 nickblah 维护的 Debian 社区镜像。固定摘要和实际 Lua 版本可在采集记录中核对。' },
  { id: 'html', name: 'HTML', mode: 'custom-image', status: 'documented', images: [{ role: 'builder', digestKey: 'NODE_22_BOOKWORM_SLIM_IMAGE', tag: 'node:22-bookworm-slim + pug@3.0.4 + html-validate@11.10.0', source: 'custom-official-base' }, { role: 'runtime', tag: 'nginx:1.28-alpine', digestKey: 'NGINX_1_28_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['node', 'npm', 'pug-build', 'html-validate', 'nginx'], buildCommand: 'pug-build index.pug dist/index.html && html-validate dist/index.html', runCommand: 'nginx -g "daemon off;" + HTTP GET /' },
  { id: 'css', name: 'CSS', mode: 'custom-image', status: 'documented', images: [{ role: 'builder', digestKey: 'NODE_22_BOOKWORM_SLIM_IMAGE', tag: 'node:22-bookworm-slim + sass@1.103.1 + postcss@8.5.26 + stylelint@17.14.1', source: 'custom-official-base' }, { role: 'runtime', tag: 'nginx:1.28-alpine', digestKey: 'NGINX_1_28_ALPINE_IMAGE', source: 'official' }], toolRoots: ['/usr/local/bin', '/usr/bin'], keyTools: ['node', 'npm', 'sass', 'postcss', 'autoprefixer', 'stylelint', 'nginx'], buildCommand: 'sass style.scss style.css && postcss style.css --use autoprefixer -o dist/style.css && stylelint dist/style.css', runCommand: 'nginx -g "daemon off;" + HTTP GET /dist/style.css' },
]

export const dockerCatalogById = Object.fromEntries(dockerCatalog.map((entry) => [entry.id, entry])) as Record<string, DockerCatalogEntry>
