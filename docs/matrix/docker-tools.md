# Docker 构建、运行与工具矩阵

> 本页列出编译器、运行时、包管理器和诊断工具的配置。产品页的「断言通过」只覆盖本批快照列出的检查。「与版本锁一致」表示采集主镜像的完整摘要与项目锁定值相符。具体代码示例是否经过实际运行，请查看示例自己的采集状态和来源。

| 产品 | 构建/检查环境 | 运行环境 | 重点工具 | 核心流程 |
| :--- | :--- | :--- | :--- | :--- |
| Java | Temurin JDK 25 | Temurin JRE 25 | `javac`、`jar`、`jcmd`、`jfr`、`jlink`、`jshell`、`jstack` | `javac` → class → `java` |
| C & C++ | GCC 14 | Debian slim | `gcc`、`g++`、`gcov`、`gprof`、`ld` | 编译 C/C++ → 复制二进制 → 运行 |
| Go | Go 1.22 | Debian slim | `go`、`gofmt` | 静态构建 → 最小镜像运行 |
| Rust | Rust 1.75 | Debian slim | `rustc`、`cargo`、`rustdoc`、`rustfmt` | release 构建 → 最小镜像运行 |
| C# | .NET SDK 8 | .NET Runtime 8 | `dotnet` | publish → runtime 执行 DLL |
| Kotlin | Temurin JDK + 固定 Kotlin | Temurin JRE | `kotlinc`、`kotlin`、JDK 工具 | jar 构建 → JRE 运行 |
| TypeScript | Node 20 + TypeScript 5.9.3 | Node 20 | `tsc`、`node`、`npm` | TS → JS → Node |
| JavaScript | Node 22 | Node 22 | `node`、`npm`、`npx` | 语法检查 → 运行 |
| Python / Ruby / PHP | 官方语言镜像 | 同一解释器环境 | 解释器、包管理器、文档/交互工具 | 语法检查 → 运行 |
| HTML / CSS | Node 工具链 | Nginx | `html-validate` / `stylelint` / `nginx` | 校验 → 静态服务 → HTTP 断言 |

完整 PATH 与 vendor bin 清单、命令原文和断言位于各产品页的“Docker 验证证据”。工具盘点使用 `npm run collect:tools -- --lang java --plan` 查看所需镜像与前置示例。教学示例由 `collect:examples` 单独选择。
