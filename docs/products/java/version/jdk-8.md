# JDK 8 LTS

> **参考官方文档**: [Oracle JDK 8 Official Release Notes](https://www.oracle.com/java/technologies/javase/8-relnotes.html)  
> JDK 8 引入了 Lambda、Stream API、新的日期时间 API，并用 Metaspace 替代 PermGen。本文按相关 JEP 整理这些变化。

---

## 🐳 容器运行环境 (Runtime Environment)

以下 `java -version` 记录来自 WSL 上的 rootless Podman。镜像在 Ubuntu 26.04 基线上通过 SDKMAN 安装了 Temurin 8u492-b09。这条记录只核对运行时版本，后续示例的执行状态随各自的证据单独显示。

在[命令示例与结果](../docker-command-ops)中选择 **Temurin 8u492-b09**，可对照同批次的 `javac -version` 和命令断言。

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/env"
/>

---

## 1. 🔀 语法与函数式编程革新 (Syntax & Functional)

### JEP 126: Lambda Expressions & Functional Interfaces
Lambda 表达式允许将代码块作为参数传递，把函数作为一等公民引入 JVM 语言体系。

- **语法**: `(parameters) -> expression` 或 `(parameters) -> { statements; }`
- **函数式接口**: 标注 `@FunctionalInterface` 的接口（有且仅有一个抽象方法）。标准库在 `java.util.function` 集中提供（`Function`, `Predicate`, `Consumer`, `Supplier`）。

<<< ../../../../demos/java/jdk8/JEP126_Lambda.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP126_Lambda.java"
/>

---

### JEP 126 (规范扩展): Method References (方法引用)
`String::substring` 引用实例方法。调用 `sub.apply("HelloWorld", 5)` 时，第一个参数提供接收对象，第二个参数传给 `substring`。排序时的 `String::compareToIgnoreCase` 也使用相同的绑定方式。

<<< ../../../../demos/java/jdk8/MethodReferenceDemo.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/MethodReferenceDemo.java"
/>

---

### JEP 126 (规范扩展): Default & Static Interface Methods (接口默认与静态方法)
在 Interface 中使用 `default` 和 `static` 关键字，解决为类库接口扩展新方法时破坏已有实现类兼容性的难题。

<<< ../../../../demos/java/jdk8/DefaultMethodsDemo.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/DefaultMethodsDemo.java"
/>

---

## 2. 🌊 集合与数据管道 (Stream API & Optional)

### JEP 107 & JEP 109: Bulk Data Operations (Stream API)
位于 `java.util.stream` 包，提供对集合数据进行声明式、函数式管道处理的能力，支持 `filter`, `map`, `reduce`, `collect` 及并行流 `parallelStream()`。

<<< ../../../../demos/java/jdk8/JEP107_Streams.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP107_Streams.java"
/>

---

### JEP 109 (规范扩展): `java.util.Optional<T>` 防空指针容器
优雅解决 NPE (NullPointerException)，提供 `ofNullable()`, `map()`, `orElse()` 链式防护。

<<< ../../../../demos/java/jdk8/OptionalDemo.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/OptionalDemo.java"
/>

---

## 3. 🧠 JVM 内存：移除 PermGen，引入 Metaspace

### JEP 122: Remove the Permanent Generation (PermGen 废除)
JDK 8 将类元数据移到本地内存中的元空间。示例从 `MemoryPoolMXBean` 读取使用量、已提交容量和上限。`undefined` 表示接口没有给出明确的上限，实际分配仍受可用内存约束。

<<< ../../../../demos/java/jdk8/JEP122_Metaspace.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP122_Metaspace.java"
/>

---

## 4. ⚡ 核心数据结构与高并发性能优化 (HashMap Treeification & Concurrency)

### JEP 180: Handle Frequent HashMap Collisions with Balanced Trees (红黑树树化)
示例以 64 为初始容量，插入 32 个哈希值相同且可比较的键，再使用新建的等值键查找全部元素。观察查找结果之和和节点类名。`HashMap$TreeNode` 是本次 JDK 实现的细节，`Map` 接口并不保证节点类型。

<<< ../../../../demos/java/jdk8/JEP180_HashMapTree.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP180_HashMapTree.java"
/>

---

### JEP 155: Concurrency Updates (`CompletableFuture` & `LongAdder` & `StampedLock`)
四个异步任务各自累加 1000 次。`allOf` 等待全部任务结束，随后读取 `LongAdder` 的和。再比较同一个乐观读戳在加写锁前后能否通过 `validate`。

<<< ../../../../demos/java/jdk8/JEP155_CompletableFuture.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP155_CompletableFuture.java"
/>

---

## 5. 📅 全新日期与时间 API (JSR-310 Date & Time)

### JEP 150: Date and Time API (JSR 310)
将闰日的一个 UTC 时刻转换到东京时区，观察本地日期如何跨入次日。`Period.between` 使用两个本地日期计算年月日差。

<<< ../../../../demos/java/jdk8/JEP150_DateTime.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP150_DateTime.java"
/>

---

## 6. 📜 脚本引擎与标准 Base64 API (Nashorn & Base64)

### JEP 174: Nashorn JavaScript Engine
这里由 JDK 8 的脚本引擎执行 `factor * 7`，其中 `factor` 从 Java 传入。如果镜像缺少 Nashorn，程序会直接失败。

<<< ../../../../demos/java/jdk8/JEP174_Nashorn.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP174_Nashorn.java"
/>

---

### JEP 135: Base64 Encoding & Decoding API
内置官方标准 `java.util.Base64`。

<<< ../../../../demos/java/jdk8/JEP135_Base64.java

<DockerOutput
  image="eclipse-temurin:8-jdk-alpine"
  sourceFile="demos/java/jdk8/JEP135_Base64.java"
/>

---

## 📜 全部官方 JEP 提案索引清单 (JDK 8 Key JEP Matrix)

| JEP 编号 | JEP 提案名称 | 核心领域 |
| :--- | :--- | :--- |
| **JEP 103** | Parallel Array Sorting | 并行数组排序 (`Arrays.parallelSort()`) |
| **JEP 107** | Bulk Data Operations for Collections | Stream API 集合批量数据处理 |
| **JEP 109** | Enhance Core Libraries with Lambda | 核心类库支持 Lambda (`java.util.function`, `Optional`) |
| **JEP 122** | Remove the Permanent Generation | 废除永久代 (PermGen)，引入元空间 (Metaspace) |
| **JEP 126** | Lambda Expressions for Java | Lambda 表达式、接口默认方法与方法引用 |
| **JEP 135** | Base64 Encoding & Decoding | 标准 Base64 编解码 API |
| **JEP 150** | Date and Time API | JSR-310 全新日期时间体系 |
| **JEP 155** | Concurrency Updates | 并发更新 (`CompletableFuture`, `LongAdder`, `StampedLock`) |
| **JEP 174** | Nashorn JavaScript Engine | Nashorn JS 脚本引擎 |
| **JEP 180** | Handle Frequent HashMap Collisions with Balanced Trees | HashMap 冲突链表红黑树树化 $O(\log n)$ |

## 版本信息与迁移

- **发布时间 / 标准时间：** 2014 年 3 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** 目标 JDK、JVM 发行版，以及 Jakarta EE、GraalVM 或应用服务器的独立兼容矩阵

**迁移影响：** 升级时先处理移除模块、弃用 JVM 参数、`javax.*`/`jakarta.*` 边界、框架与字节码工具兼容性，再在目标 GC、容器和 CPU 架构上做回归与性能验证。

## 版本确认

```bash
java --version
javac --version
```

资料核对日期：2026-08-27。
