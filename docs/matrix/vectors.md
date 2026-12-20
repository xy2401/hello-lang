# 向量表示与运算

想给《黑客帝国》找五部相似电影，程序要解决三个问题。怎么装下每部电影的 2,048 个坐标，怎样给候选打分，以及怎样让同一部电影只出现一次。先用两个能手算的向量理解运算，再看[实测结果](./vector-movies)。

## 从两个坐标开始

设查询 `q = (3, 4)`，候选 `x = (4, 3)`。它们的长度都是 5，方向略有差异。

| 运算 | 手算 | 结果 | 用途 |
| --- | --- | --- | --- |
| 逐项相加 | (3 + 4, 4 + 3) | (7, 7) | 合并两个同一空间的表示 |
| 数乘 | 2 × (3, 4) | (6, 8) | 改变长度 |
| 点积 | 3 × 4 + 4 × 3 | 24 | 同时受长度与方向影响 |
| 单位化 | (3 / 5, 4 / 5) | (0.6, 0.8) | 保留方向 |
| 余弦相似度 | 24 / (5 × 5) | 0.96 | 越大越相似 |
| 余弦距离 | 1 − 0.96 | 0.04 | 越小越近 |
| L1 距离 | 两项绝对差相加 | 2 | 沿坐标轴移动的总量 |
| L2 距离 | √(1² + 1²) | √2 | 欧氏空间中的直线距离 |

把 `x` 放大为 `(8, 6)`，点积变成 48，余弦相似度仍是 0.96。向量 `(0, 0)` 没有方向，不能用它做余弦查询。如果两个向量都已单位化，那么平方欧氏距离等于 `2 − 2 × 点积`，三种排序可以相互换算。

## 表示与读取

计算前先核对维数、坐标含义、模型版本和归一化规则。两套不同模型即使输出相同维数，也不能直接认为各坐标可以对齐。稠密向量逐项存值，稀疏向量常用升序的下标和值配对，只对共同出现的下标做乘加。

| 语言 | 表示 | 读取方式 | 容易忽略的细节 |
| --- | --- | --- | --- |
| [Java](/products/java/vectors) | `float[]` | `ByteBuffer` | JVM 原生数组与 Vector API 的区别 |
| [C 与 C++](/products/cpp/vectors) | `float[] / std::array` | `fread / ifstream` | 布局检查与双精度累加 |
| [Python](/products/python/vectors) | `list / array / ndarray` | `struct.Struct` | 流式处理与矩阵乘法 |
| [Rust](/products/rust/vectors) | `Vec<f32> / &[f32]` | `f32::from_le_bytes` | 切片边界与浮点排序 |
| [Go](/products/go/vectors) | `[2048]float32` | `binary.Read` | 切片共享与分块归并 |
| [C#](/products/csharp/vectors) | `float[] / ReadOnlySpan<float>` | `BinaryReader` | 运行时通道宽度 |
| [JavaScript](/products/javascript/vectors) | `Float32Array` | `DataView` | 视图偏移与舍入 |
| [TypeScript](/products/typescript/vectors) | `只读元组 / Float32Array` | `DataView` | 运行时维数检查 |
| [PHP](/products/php/vectors) | `array` | `unpack` | 数字键从 1 开始 |
| [Ruby](/products/ruby/vectors) | `Array` | `String#unpack` | 逐行解包 |
| [Kotlin](/products/kotlin/vectors) | `FloatArray` | `ByteBuffer` | 避免创建中间 Pair |
| [Groovy](/products/groovy/vectors) | `double[]` | `ByteBuffer` | 静态编译与数值字面量 |
| [Scala](/products/scala/vectors) | `Array[Float]` | `ByteBuffer` | 按需读取与集合选择 |
| [Clojure](/products/clojure/vectors) | `double-array` | `ByteBuffer` | 多个累加器与惰性求值 |
| [Lua](/products/lua/vectors) | `稠密序列 / 稀疏表` | `string.unpack` | 键连续性与指针移动 |
| [Lisp 家族](/products/lisp/vectors) | `专门化数组 / 字节向量` | `SBCL / Guile / Racket` | 三种独立实现 |

C 和 C++ 共用分卷，Lisp 家族收录了 Common Lisp、Scheme 与 Racket 三份程序。这里的 16 个分卷对应 19 份独立程序。HTML 与 CSS 负责结构与样式，浏览器里的数值计算可以从 [JavaScript](/products/javascript/vectors) 开始。

## 从一条查询到 Top-K

1. 确认查询范数非零并先算好它。按行读取候选，同时计算点积与候选平方范数。
2. 排除查询电影，若有年份条件，在取前五名之前就过滤。按电影键只保留最高分，避免同名同年重复文档挤占位置。
3. 所有电影按分数降序、键升序排序。若有 M 部不同电影且只要 K 部，在归并后用大小 K 的最小堆可将排序开销从 `O(M log M)` 降到 `O(M log K)`，仍需维护归并所用的映射。

若查询很多，把每个候选当成矩阵的一行，归一化后批量求内积。继续阅读 [SIMD 与数值库](./vector-simd)，或用 [电影检索实测](./vector-movies) 核对分数。
