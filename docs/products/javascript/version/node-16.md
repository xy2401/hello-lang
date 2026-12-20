# Node.js 16 LTS

> **参考官方文档**: [Node.js 16 LTS (Gallium) Official Release Notes](https://nodejs.org/en/blog/release/v16.0.0)  
> Node.js 16 的示例用正则表达式的 `d` 标志定位捕获组。

---

## 🐳 容器运行环境 (Runtime Environment)

下方记录来自 WSL 上的 Rootless Podman。`node -v` 给出该镜像的实际版本，程序结果另行采集和校验。

<DockerOutput
  image="node:16-alpine"
  sourceFile="demos/js/node16_env"
/>

---

## 1. 🍎 Apple Silicon (macOS/AArch64) 原生芯片支持
本页的容器示例在 Linux 上运行，不涉及 macOS 原生程序的性能测试。

---

## 2. ⚡ 正则表达式 `d` 标志
引入正则表达式 Match Indices (`/d` 标志），允许在匹配结果对象上直接获取每个捕获组的起始与结束字符索引位置 (`.indices`)。

---

## 3. 📦 Corepack 实验性集成
Corepack 可用于管理 `pnpm` 和 `yarn` 的版本。下方示例不调用包管理器，也不检查其启用状态。

---

## 4. ⏱️ `timers/promises` API 进阶
在 `node:timers/promises` 中提供原生的基于 Promise 链式的 `setTimeout` / `setInterval` 延时控制：
```javascript
import { setTimeout } from 'node:timers/promises';
await setTimeout(1000);
```

## 运行示例

捕获组 `id` 的起点是 5，终点是 9，终点不包含在匹配范围内。用这两个位置切片应得到字符串 `2048`。

<<< ../../../../demos/js/node16_demo.js

<DockerOutput
  image="node:16-alpine"
  sourceFile="demos/js/node16_demo.js"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2021 年 4 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** ECMAScript 标准、Node.js/V8 版本、模块系统与依赖运行时要求

**迁移影响：** 升级前核对 Node.js 官方迁移说明、V8 行为、OpenSSL、CommonJS/ESM 边界和原生扩展 ABI；浏览器代码还要按目标引擎矩阵回归。

## 版本确认

```bash
node --version
node -p "process.versions"
```

资料核对日期：2026-08-27。
