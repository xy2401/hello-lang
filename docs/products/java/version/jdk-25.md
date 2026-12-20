# JDK 25 LTS

> **参考官方文档**: [OpenJDK JDK 25 Official Features & Release Notes](https://openjdk.org/projects/jdk/25/)  
> JDK 25 涵盖简化程序入口、AOT 优化、紧凑对象头、Scoped Values 和分代 Shenandoah 等变化。

---

## 🐳 容器运行环境 (Runtime Environment)

以下 `java -version` 记录来自 WSL 上的 rootless Podman。镜像在 Ubuntu 26.04 基线上通过 SDKMAN 安装了 Temurin 25.0.3+9。这条记录只核对运行时版本，后续示例的执行状态随各自的证据单独显示。

在[命令示例与结果](../docker-command-ops)中选择 **Temurin 25.0.3+9**，可对照同批次的 `javac -version` 和命令断言。

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/env"
/>

---

## 1. 🔀 语言表达力与入门简化 (Language & Developer Productivity)

### JEP 512: Compact Source Files and Instance Main Methods
彻底简化了 Java 程序入口点，允许直接编写隐式类和实例 `main` 方法，免去繁琐的 `public static void main(String[] args)` 模板代码。

<<< ../../../../demos/java/jdk25/JEP512_InstanceMain.java

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/JEP512_InstanceMain.java"
/>

---

### JEP 513: Flexible Constructor Bodies (灵活的构造函数体)
允许在构造函数中 `super(...)` 或 `this(...)` 调用**之前**执行预校验或准备语句（前提是不引用未初始化的 `this` 实例）。

<<< ../../../../demos/java/jdk25/JEP513_FlexibleConstructor.java

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/JEP513_FlexibleConstructor.java"
/>

---

### JEP 507: Primitive Types in Patterns, instanceof, and switch
这是 JDK 25 的预览特性。编译需要 `--enable-preview --release 25`，运行也要传入 `--enable-preview`。值 42 能无损表示为 `byte`，会先匹配第一个分支。

<<< ../../../../demos/java/jdk25/JEP507_PrimitivePatterns.java

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/JEP507_PrimitivePatterns.java"
/>

---

## 2. ⚡ 协程与高并发演进 (Project Loom & Scoped Values)

### JEP 506: Scoped Values (作用域值)
`ScopedValue.where` 在指定的调用范围内绑定值。观察内层绑定如何暂时覆盖外层的用户名，返回时外层值如何恢复，以及最外层调用结束后 `isBound()` 的结果。

<<< ../../../../demos/java/jdk25/JEP506_ScopedValues.java

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/JEP506_ScopedValues.java"
/>

---

### JEP 505: Structured Concurrency (结构化并发 - Preview)
将运行在不同线程中的相关任务视为单个工作单元，简化并发错误处理与取消流程。

---

## 3. 🧠 内存与 GC（Compact Headers、Shenandoah）

### JEP 519: Compact Object Headers (紧凑对象头)
用 `-XX:+UseCompactObjectHeaders` 启动 HotSpot 后，示例检查开关值和参数来源。要估算节省了多少内存，还需要相同负载下的对象布局与堆占用对照数据。

<<< ../../../../demos/java/jdk25/JEP519_CompactObjectHeaders.java

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/JEP519_CompactObjectHeaders.java"
/>

---

### JEP 521: Generational Shenandoah (分代 Shenandoah GC)
示例通过 `-XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational` 选择分代模式，并读取运行时的模式、收集器名称和启用状态。此处没有开展吞吐量基准测试。

<<< ../../../../demos/java/jdk25/JEP521_GenerationalShenandoah.java

<DockerOutput
  image="eclipse-temurin:25-jdk-alpine"
  sourceFile="demos/java/jdk25/JEP521_GenerationalShenandoah.java"
/>

---

## 4. 📜 全部官方 JEP 提案索引清单 (JDK 25 Full JEP Matrix)

| JEP 编号 | JEP 提案名称 | 核心领域 |
| :--- | :--- | :--- |
| **JEP 470** | PEM Encodings of Cryptographic Objects | 密码学 PEM 标准编码 |
| **JEP 502** | Stable Values | 性能与不变性优化 |
| **JEP 503** | Remove the 32-bit x86 Port | 架构清理（废除 32位 x86） |
| **JEP 505** | Structured Concurrency | 结构化并发 |
| **JEP 506** | Scoped Values | 作用域值 |
| **JEP 507** | Primitive Types in Patterns, instanceof, and switch | 基本类型模式匹配 |
| **JEP 508** | Vector API | 向量计算 |
| **JEP 509** | JFR CPU-Time Profiling | JFR CPU 性能剖析 |
| **JEP 510** | Key Derivation Function API | 密钥派生 API |
| **JEP 511** | Module Import Declarations | 模块导入声明 (`import module`) |
| **JEP 512** | Compact Source Files and Instance Main Methods | 隐式类与实例 main |
| **JEP 513** | Flexible Constructor Bodies | 灵活构造函数体 |
| **JEP 514/515**| Ahead-of-Time Profiling & Command-Line Ergonomics | AOT 预热编译优化 |
| **JEP 519** | Compact Object Headers | 紧凑对象头 (8 字节) |
| **JEP 521** | Generational Shenandoah | 分代 Shenandoah GC |

## 版本信息与迁移

- **发布时间 / 标准时间：** 2025 年 9 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** 目标 JDK、JVM 发行版，以及 Jakarta EE、GraalVM 或应用服务器的独立兼容矩阵

**迁移影响：** 升级时先处理移除模块、弃用 JVM 参数、`javax.*`/`jakarta.*` 边界、框架与字节码工具兼容性，再在目标 GC、容器和 CPU 架构上做回归与性能验证。

## 版本确认

```bash
java --version
javac --version
```

资料核对日期：2026-08-27。
