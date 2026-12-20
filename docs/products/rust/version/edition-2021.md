# Rust Edition 2021

> **参考官方文档**: [The Rust Edition Guide 2021](https://doc.rust-lang.org/edition-guide/rust-2021/index.html)  
> Rust Edition 2021 是 Rust 现代化演进的重要版本。它改善了闭包的不相交捕获机制，并重构了数组迭代器等行为。

---

## 🐳 容器运行环境 (Runtime Environment)

使用 WSL 上的 Rootless Podman 执行 `rustc --version`，下方程序通过 `--edition 2021` 指定语言版本。

<DockerOutput
  image="rust:1.75-alpine"
  sourceFile="demos/rust/rust175_env"
/>

---

## 1. 🔒 Disjoint Capture in Closures (闭包不相交属性捕获)
先读取字符串长度并追加文本，再观察 `User` 的两个字段。闭包只借用 `user.age`，因此在调用闭包前可以把 `user.name` 的所有权转移给 `name`。程序会检查移动后的名字和闭包返回的年龄。

<<< ../../../../demos/rust/ownership_demo.rs

<DockerOutput
  image="rust:1.75-alpine"
  sourceFile="demos/rust/ownership_demo.rs"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2021 年 10 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** Rust 工具链、Edition、MSRV 与 Cargo 依赖解析结果

**迁移影响：** Edition 迁移先用 `cargo fix --edition` 生成可审查改动，再更新 `Cargo.toml` 并运行测试、Clippy 和文档测试；Edition 不等同于编译器版本。

## 版本确认

```bash
rustc --version --verbose
cargo --version
```

资料核对日期：2026-08-27。
