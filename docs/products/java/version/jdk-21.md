# JDK 21 LTS

> **参考官方文档**: [OpenJDK JDK 21 Official Features & Release Notes](https://openjdk.org/projects/jdk/21/)  
> JDK 21 包含虚拟线程、FFM API、记录模式和有序集合等变化。本文按 OpenJDK 的 15 个 JEP 整理。

---

## 🐳 容器运行环境 (Runtime Environment)

以下 `java -version` 记录来自 WSL 上的 rootless Podman。镜像在 Ubuntu 26.04 基线上通过 SDKMAN 安装了 Temurin 21.0.11+10。这条记录只核对运行时版本，后续示例的执行状态随各自的证据单独显示。

在[命令示例与结果](../docker-command-ops)中选择 **Temurin 21.0.11+10**，可对照同批次的 `javac -version` 和命令断言。

<DockerOutput
  image="eclipse-temurin:21-jdk-alpine"
  sourceFile="demos/java/jdk21/env"
/>

---

## 1. ⚡ 协程级轻量高并发 (Project Loom)

### JEP 444: Virtual Threads (轻量级虚拟线程)
示例为每个任务创建虚拟线程，检查 `isVirtual()`，再通过 `Future.get()` 收集结果并传播异常。1000 个任务应返回 1 至 1000 的和。耗时包含命令执行开销，不能据此推断虚拟线程的吞吐量。

<<< ../../../../demos/java/jdk21/JEP444_VirtualThreads.java

<DockerOutput
  image="eclipse-temurin:21-jdk-alpine"
  sourceFile="demos/java/jdk21/JEP444_VirtualThreads.java"
/>

---

## 2. 🧩 集合与模式匹配

### JEP 431: Sequenced Collections (有序集合)
为 `List`, `Deque`, `Set` 补全统一的头部与尾部访问与反转视图 API（`getFirst()`, `getLast()`, `addFirst()`, `addLast()`, `reversed()`）。

<<< ../../../../demos/java/jdk21/JEP431_SequencedCollections.java

<DockerOutput
  image="eclipse-temurin:21-jdk-alpine"
  sourceFile="demos/java/jdk21/JEP431_SequencedCollections.java"
/>

---

### JEP 440: Record Patterns (Record 结构解构模式)
允许直接在 `instanceof` 和 `switch` 中解构 Record 内部成员。

<<< ../../../../demos/java/jdk21/JEP440_RecordPatterns.java

<DockerOutput
  image="eclipse-temurin:21-jdk-alpine"
  sourceFile="demos/java/jdk21/JEP440_RecordPatterns.java"
/>

---

### JEP 441: Pattern Matching for switch (正式版)
扩展 `switch` 表达式，支持类型匹配、`null` 处理以及 `when` 保护子句。

<<< ../../../../demos/java/jdk21/JEP441_SwitchPattern.java

<DockerOutput
  image="eclipse-temurin:21-jdk-alpine"
  sourceFile="demos/java/jdk21/JEP441_SwitchPattern.java"
/>

---

### JEP 443: Unnamed Patterns and Variables (Preview - 匿名变量 `_`)
允许在解构和变量声明中使用下划线 `_` 标记不使用的占位变量。

---

## 3. 🧠 垃圾回收与性能优化 (Generational ZGC)

### JEP 439: Generational ZGC (分代 ZGC)
使用 `-XX:+UseZGC -XX:+ZGenerational` 启动分代 ZGC。示例从正在运行的 JVM 读取两个开关与收集器名称，观察 Major 和 Minor 两组管理接口。

<<< ../../../../demos/java/jdk21/JEP439_GenerationalZGC.java

<DockerOutput
  image="eclipse-temurin:21-jdk-alpine"
  sourceFile="demos/java/jdk21/JEP439_GenerationalZGC.java"
/>

---

## 4. 📜 全部 15 个官方 JEP 提案索引清单 (JDK 21 Full JEP Matrix)

| JEP 编号 | JEP 提案名称 | 状态 | 核心领域 |
| :--- | :--- | :--- | :--- |
| **JEP 430** | String Templates | Preview | 字符串模板与安全插值 |
| **JEP 431** | Sequenced Collections | **正式版** | 统一有序集合 API |
| **JEP 439** | Generational ZGC | **正式版** | 分代 ZGC 低延迟高吞吐垃圾回收 |
| **JEP 440** | Record Patterns | **正式版** | Record 结构解构匹配 |
| **JEP 441** | Pattern Matching for switch | **正式版** | switch 模式匹配 |
| **JEP 442** | Foreign Function & Memory API | Third Preview | Native C/C++ 内存交互 (Panama) |
| **JEP 443** | Unnamed Patterns and Variables | Preview | 下划线 `_` 匿名变量与模式 |
| **JEP 444** | Virtual Threads | **正式版** | 虚拟线程 (Project Loom) |
| **JEP 445** | Unnamed Classes and Instance Main Methods | Preview | 隐式类与实例 main 入口 |
| **JEP 446** | Scoped Values | Preview | 作用域值 |
| **JEP 448** | Vector API | Sixth Incubator | 向量计算 |
| **JEP 449** | Deprecate Windows 32-bit x86 Port | Deprecated | 废弃 Windows 32位 x86 支持 |
| **JEP 451** | Prepare to Disallow Dynamic Loading of Agents | Warning | 动态 Agent 加载预警 |
| **JEP 452** | Key Encapsulation Mechanism (KEM) API | **正式版** | 密码学密钥封装机制 API |
| **JEP 453** | Structured Concurrency | Preview | 结构化并发 |

## 版本信息与迁移

- **发布时间 / 标准时间：** 2023 年 9 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** 目标 JDK、JVM 发行版，以及 Jakarta EE、GraalVM 或应用服务器的独立兼容矩阵

**迁移影响：** 升级时先处理移除模块、弃用 JVM 参数、`javax.*`/`jakarta.*` 边界、框架与字节码工具兼容性，再在目标 GC、容器和 CPU 架构上做回归与性能验证。

## 版本确认

```bash
java --version
javac --version
```

资料核对日期：2026-08-27。
