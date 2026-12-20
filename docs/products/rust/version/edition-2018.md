# Rust Edition 2018

> **参考官方文档**: [The Rust Edition Guide 2018](https://doc.rust-lang.org/edition-guide/rust-2018/index.html)  
> Rust Edition 2018 是 Rust 迈向现代化的关键版本，确立了 **`async/.await` 异步语法**、**NLL (Non-Lexical Lifetimes 非词法作用域生命周期)** 以及模块系统简化。

---

## 🐳 容器运行环境 (Runtime Environment)

使用 WSL 上的 Rootless Podman 执行 `rustc --version`，下方程序通过 `--edition 2018` 指定语言版本。

<DockerOutput
  image="rust:1.75-alpine"
  sourceFile="demos/rust/rust175_env"
/>

---

## 1. ⚡ `async/.await` 语法与异步生态
示例在 `async fn` 中借用切片并求和，等待结果后再把总和写回原向量。观察不可变借用结束后，`push` 如何取得可变借用。整个过程只使用标准库。

<<< ../../../../demos/rust/async_demo.rs

<DockerOutput
  image="rust:1.75-alpine"
  sourceFile="demos/rust/async_demo.rs"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2018 年 12 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** Rust 工具链、Edition、MSRV 与 Cargo 依赖解析结果

**迁移影响：** Edition 迁移先用 `cargo fix --edition` 生成可审查改动，再更新 `Cargo.toml` 并运行测试、Clippy 和文档测试；Edition 不等同于编译器版本。

## 版本确认

```bash
rustc --version --verbose
cargo --version
```

资料核对日期：2026-08-27。
