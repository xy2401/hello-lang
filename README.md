# 🚀 Hello Lang

> **常用编程语言概念、基础语法与版本演进手册 (Multi-Language Concept Explorer & Version Evolution Matrix)**
> 
> `hello-lang` 是面向开发者的编程语言学习与横向对比项目，属于 `hello-*` 七站开源学习矩阵（涵盖 `hello-shell`、`hello-sql`、`hello-lang`、`hello-mq`、`hello-wasm`、`hello-docker`、`hello-office`）。

---

## 🌟 核心特色 (Key Features)

- 📌 **统一标准基础语法骨架 (Standardized Basic Syntax)**
  - 18 个产品分卷覆盖 **Java、Kotlin、Groovy、Scala、Clojure、JS/TS、Python、C/C++、Rust、Go、PHP、C#、Ruby、Lisp 家族、Lua、HTML、CSS**。
  - 深度 Matrix 选择代表语言横向比较；Lisp 四方言、Lua 与其他语言在各自产品分卷保留原生模型、工具链和版本结构。

- 🧱 **逐语言数据结构与算法专题**
  - 18 个分卷均提供 `data-structures` 与 `algorithms` 两篇核心教程，突出标准库惯用法、复杂度与语言独有特性。
  - 教程直接引用 `demos/` 中的源码。示例输出标注来源和核验状态，固定成功文案只显示待采集提示。HTML/CSS 提供浏览器 Live 预览。

- **[⚖️ 对比矩阵](docs/matrix/index.md)**
  - **[📌 基础语法跨语言对照](docs/matrix/basic-syntax.md)**: 既有横向矩阵范围内的原生代码块与适用边界对比。
  - **[⚡ 并发与异步模型](docs/matrix/concurrency.md)**: 虚拟线程 vs Goroutine vs Tokio vs Event Loop vs Task。
  - **[🧠 内存管理与 GC 回收](docs/matrix/memory.md)**: Rust 0-GC 所有权 vs Java ZGC 亚毫秒停顿 vs Go 三色标记。
  - **[📦 包管理与工具链](docs/matrix/package-management.md)**: Maven/Gradle vs npm/pnpm vs uv/Poetry vs Cargo vs Go Modules vs Composer vs NuGet.
  - **[🔀 类型系统与模式匹配](docs/matrix/type-system.md)**: 类型擦除 vs 编译期单态化 vs 具象化泛型。
  - **[🛡️ 错误处理与控制流](docs/matrix/error-handling.md)**: `Result<T,E>` vs `(val, err)` vs Exception 冒泡。

- 🐳 **[Docker 验证说明](docs/reference/docker-validation.md)**
  - Java、Python、C++、Rust、Go 等示例提供容器复现命令。只有采集来源、镜像 ID、源码和输出均可核对的成功记录才显示 Docker 实测通过。
  - HTML、CSS 与浏览器 JavaScript 使用“高亮源码 / Live 效果”直接预览；HTML Validator、Stylelint 与 JS 语法检查在本地/CI 静态执行，不经过 Docker。

- ⚡ **高亮源码 / Live 效果浏览器交互沙箱**
  - HTML、CSS 与 JavaScript 支持语法高亮编辑、源码/效果切换和隔离预览；另集成 Pyodide 与 Web Worker 运行环境。

---

## 📂 目录结构 (Directory Architecture)

```text
hello-lang/
├── demos/                    # 18 个语言与 Web 技术产品的 Demo / Docker 证据目录
│   ├── java/                 # BasicDemo.java, JDK 8~25 进阶特性代码
│   ├── js/                   # basic_demo.js, ES6~ES2024, Node 14~22
│   ├── javascript/           # JavaScript 数据结构、算法与 Docker 证据
│   ├── typescript/           # TypeScript 数据结构、算法与 Docker 证据
│   ├── html/                 # 语义化结构与现代 HTML 原生元素
│   ├── css/                  # 层叠、布局、容器查询与现代 CSS
│   ├── python/               # basic_demo.py, PEP 572, 634, 695
│   ├── cpp/                  # C 语言介绍、basic_demo.cpp、C++11/20/23
│   ├── rust/                 # basic_demo.rs, Edition 2018, 2021
│   ├── go/                   # basic_demo.go, Go 1.18 泛型, 1.22 循环
│   ├── php/                  # basic_demo.php, PHP 8.3 属性/Enum
│   ├── csharp/               # BasicDemo.cs, C# 12 / .NET 8 LTS
│   ├── ruby/                 # basic_demo.rb, Ruby 3.3 YJIT
│   ├── kotlin/               # basic_demo.kt, Kotlin K2 编译器
│   ├── groovy/               # Groovy Docker 证据目录
│   ├── scala/                # Scala Docker 证据目录
│   ├── clojure/              # Clojure Docker 证据目录
│   ├── lisp/                 # Common Lisp, Scheme, Clojure, Racket
│   └── lua/                  # Lua 5.5.1 与 Table/Coroutine 示例
├── docs/                     # VitePress 文档源码
│   ├── products/             # 18 个产品的独立手册
│   ├── matrix/               # 对比矩阵
│   ├── playground/           # 实验台
│   ├── reference/            # 参考资料
│   └── .vitepress/           # 主题组件 (DockerOutput, CodeRunner, VersionDiff)
├── scripts/
│   ├── docker-demo-configs.js # 示例与采集器共用的镜像和复现命令
│   ├── demo-evidence.js      # 示例来源、内容哈希与展示状态判定
│   └── run-docker-demos.js   # Docker 编译运行与日志采集脚本
├── package.json              # 项目依赖与脚本配置
└── README.md                 # 项目说明文档
```

---

## 🛠️ 本地开发与使用指南 (Quick Start)

### 1. 环境准备
需要准备 Node.js（`^20.19.0` 或 `>=22.16.0`）。仅在验证需要独立运行时的语言示例时需要 Docker；HTML、CSS 与浏览器 JavaScript Live 不需要 Docker。

### 2. 安装依赖
```bash
npm install
```

### 3. 离线检查示例与采集记录

```bash
npm run check:project
npm run test:evidence
```

文档开发和以上检查不会启动容器。

## 按示例采集

[向量表示与运算](docs/matrix/vectors.md)覆盖 16 个分卷，19 份[电影检索程序](docs/matrix/vector-movies.md)共用同一份 float32 数据。仅指定 `--lang` 时选择无需外部数据的示例，电影程序可按 `--example` 路径或 `--dataset movies.f32` 选择。复测前按 [Hello Docker 的准备说明](https://github.com/xy2401/hello-docker/blob/main/docs/support/vectors.md)备好本地文件。普通文档构建只读取本仓库的记录。

使用已有 `hello-docker` 工具检出目录，默认位于同级 `../hello-docker`，也可设置 `HELLO_DOCKER_HOME`。以下命令只生成计划。

```bash
npm run collect:examples -- --lang java --version 21 --plan
npm run collect:examples -- --example demos/java/jdk11/env --plan
npm run collect:examples -- --example demos/python/basic_demo.py --plan
npm run collect:examples -- --dataset movies.f32 --plan
npm run collect:tools -- --lang java --plan
```

去掉 `--plan` 后，WSL 只使用 rootless Podman 与本地镜像。默认按 `.env.versions` 查找，已有镜像也可传 `--image` 加完整 `sha256:` ID 或仓库摘要。没有本地镜像时停止。教学执行禁用网络，仅挂载所选示例的输入。TypeScript 需要已带 `tsc` 的镜像，缺工具时停止。

每个选中案例写入独立的 `*.example.json`，版本命令、实际来源、镜像身份和断言都在读取时核验。旧 `*.out.txt` 作为原始记录保留。新增教学程序时，在 `scripts/example-assertions.js` 登记预期结果，使用实际计算值或可检验的范围。运行 `npm run test:evidence` 和 `npm run check:project` 可离线复核。各批次的运行版本和断言范围见[验证说明](docs/reference/docker-validation.md)。

同一份工作区同时供 Windows 与 WSL 使用时，先核对两个仓库的 `git status --porcelain`。如果 Windows 按 `core.autocrlf=true` 检出，WSL 可在当前终端用 `export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.autocrlf GIT_CONFIG_VALUE_0=true` 对齐换行规则，再确认实际修改。采集时记录源码与工具的提交和工作区状态。

`collect:tools` 按产品执行 PATH 与工具盘点，读取同一镜像已有案例，HTML 和 CSS 另外核对验证器与 HTTP 响应。

手动 `collect-docker-outputs` 需要提供已发布的 40 位工具提交号。仅显式勾选 `prepare` 时才在云端预取所选镜像摘要，结果通过 Actions artifact 提供审阅，不写入主分支。

### 4. 启动 VitePress 开发服务器
```bash
npm run docs:dev
```
访问 `http://127.0.0.1:24042/` 或控制台输出的地址即可进行实时预览。

容器实验台通过 `.env.development` 从 `http://127.0.0.1:24044/runtime` 读取运行时，本地使用时需同时启动 Hello WASM。修改该环境文件后需重启 Hello Lang。

### 5. 构建生产静态页面
```bash
npm run docs:build
```

---

## Cloudflare Workers 部署

仓库根目录的 [wrangler.jsonc](wrangler.jsonc) 声明了构建命令和静态资源目录。Wrangler 在部署阶段执行 `npm run docs:build`，随后发布 `docs/.vitepress/dist`；页面使用静态 HTML 路由和 VitePress 的 404 页面。

在 Cloudflare Workers 中导入本仓库，Worker 名称使用 `hello-lang`（与配置中的 `name` 一致），根目录使用仓库根目录，**构建命令留空**，部署命令保留默认的 `npx wrangler deploy`。构建环境使用 Node.js 22.16+，站点默认部署到域名根路径 `/`，无需设置 `DOCS_BASE`。

构建命令由 Wrangler 执行，不依赖控制台自动填充构建命令字段。配置方式见 [Wrangler 自定义构建](https://developers.cloudflare.com/workers/wrangler/custom-builds/)和 [Workers 静态站点路由](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)。

## 容器命令与完整文件数据

Java 的[容器内命令](docs/products/java/docker-commands.md)和[命令示例与结果](docs/products/java/docker-command-ops.md)覆盖 Ubuntu 26.04 上的 Temurin 8、11、17、21、25。[历史 Docker 证据](docs/products/java/docker-tooling.md)单独保留原始镜像的采集记录。

本仓库维护 [Java 分层构建配方和安装锁](support/capture/java/README.md)，由 [Hello Docker](https://github.com/xy2401/hello-docker) 提供 Ubuntu 基线和通用采集工具。各版本的采集状态、批次和清单路径见[版本索引](docs/public/docker-data/java/versions.json)。站点构建只读取本仓库的展示包。

## 📜 许可证 (License)

[MIT License](LICENSE) © 2026 Hello-Lang Platform
