# C# 12 / .NET 8 LTS

> **参考官方文档**: [Microsoft .NET 8 LTS Official Release Notes](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8)  
> .NET 8 是微软全栈云原生与高性能微服务的长期支持版本（LTS）。它搭载了 C# 12，带来了 **Primary Constructors (主构造函数)**、**Collection Expressions (集合表达式 `[1, 2, 3]`)** 以及 **Native AOT 编译原生增强**。

---

## 🐳 容器运行环境 (Runtime Environment)

WSL 上的 Rootless Podman 使用 .NET 8 SDK 镜像。`dotnet --version` 显示 SDK 的版本，程序里的 `Environment.Version` 显示 .NET 运行时版本。

<DockerOutput
  image="mcr.microsoft.com/dotnet/sdk:8.0-alpine"
  sourceFile="demos/csharp/env"
/>

---

## 1. 🏗️ 位置记录与属性模式匹配
示例定义一个位置记录，构造时传入 ID、用户名和角色，再用属性模式匹配计算权限。

---

## 2. 🧩 Collection Expressions (集合表达式 `[1, 2, 3]`)
示例分别用集合表达式创建整数数组和角色列表，核对数组长度、列表元素个数和用户的权限。

<<< ../../../../demos/csharp/dotnet8_demo.cs

<DockerOutput
  image="mcr.microsoft.com/dotnet/sdk:8.0-alpine"
  sourceFile="demos/csharp/dotnet8_demo.cs"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2023 年 11 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** .NET SDK、目标框架 TFM、运行时与 C# 语言版本

**迁移影响：** 迁移时同时更新 SDK、`TargetFramework`、NuGet 依赖和 CI 镜像，先查看兼容性公告与废弃 API，再分别验证 JIT、AOT、序列化和部署产物。

## 版本确认

```bash
dotnet --info
dotnet --list-sdks
```

资料核对日期：2026-08-27。
