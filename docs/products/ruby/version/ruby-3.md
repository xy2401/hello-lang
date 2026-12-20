# Ruby 3.3

> **参考官方文档**: [Ruby 3.3.0 Release Notes](https://www.ruby-lang.org/en/news/2023/12/25/ruby-3-3-0-released/)  
> 本页使用 Ruby 3.3 演示 `Data.define` 和模式匹配，YJIT 是否启用见程序读取的实际状态。

---

## 🐳 容器运行环境 (Runtime Environment)

在 WSL 的 Rootless Podman 中运行 `ruby -v`，下方记录给出容器的实际版本。

<DockerOutput
  image="ruby:3.3-alpine"
  sourceFile="demos/ruby/env"
/>

---

## 1. 🛡️ `Data.define` 不可变数据对象 (Ruby 3.2+)
`Data.define` 创建一个具有 `id`、`name` 和 `role` 读取方法的值对象，示例随后用它进行模式匹配。

---

## 2. 🔀 Pattern Matching 模式匹配 (Ruby 3.0+)
`case ... in` 读取用户的角色并选择访问级别。示例也查询当前进程的 YJIT 状态，若当前构建没有提供该接口，会显示 `unavailable`。

<<< ../../../../demos/ruby/ruby3_demo.rb

<DockerOutput
  image="ruby:3.3-alpine"
  sourceFile="demos/ruby/ruby3_demo.rb"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2020 年 12 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** Ruby 解释器、RubyGems/Bundler、原生扩展与框架支持范围

**迁移影响：** 先处理语法、关键字参数、标准库 gem 化和 C 扩展兼容性，再重新解析依赖并运行测试与性能基线。

## 版本确认

```bash
ruby --version
gem --version
```

资料核对日期：2026-08-27。
