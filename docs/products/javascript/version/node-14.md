# Node.js 14 LTS

> **参考官方文档**: [Node.js 14 LTS Official Release Notes](https://nodejs.org/en/blog/release/v14.0.0)
>
> Node.js 14 的示例演示异步上下文隔离和进程诊断报告。

---

## 🐳 容器运行环境 (Runtime Environment)

下方记录来自 WSL 上的 Rootless Podman。`node -v` 给出该镜像的实际版本，程序结果另行采集和校验。

<DockerOutput
  image="node:14-alpine"
  sourceFile="demos/js/node14_env"
/>

---

## 1. 🧵 `AsyncLocalStorage` 异步上下文
在 `node:async_hooks` 包中提供稳健的 `AsyncLocalStorage` API，允许开发者在异步调用链、Web 请求上下文追踪（如 TraceID、Session）中共享状态，无需显式透传参数。

---

## 2. ⚡ 可选链与空值合并
在 Node.js 服务端环境中原生全面落地可选链运算符 (`?.`) 与空值合并运算符 (`??`)。

---

## 3. 🔍 Diagnostic Report (诊断报告正式版)
`process.report.getReport()` 可以在内存中生成诊断报告。下方程序只读取报告头中的版本字段。

## 运行示例

两个请求上下文分别在异步回调中读取 `A` 和 `B`。示例还从进程诊断报告读取 Node 版本，与 `process.version` 对照，只输出版本字段。

<<< ../../../../demos/js/node14_demo.js

<DockerOutput
  image="node:14-alpine"
  sourceFile="demos/js/node14_demo.js"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2020 年 4 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** ECMAScript 标准、Node.js/V8 版本、模块系统与依赖运行时要求

**迁移影响：** 升级前核对 Node.js 官方迁移说明、V8 行为、OpenSSL、CommonJS/ESM 边界和原生扩展 ABI；浏览器代码还要按目标引擎矩阵回归。

## 版本确认

```bash
node --version
node -p "process.versions"
```

资料核对日期：2026-08-27。
