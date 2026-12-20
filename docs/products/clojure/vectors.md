# Clojure 向量与数值计算

Clojure 的持久化向量能共享结构，适合表达计算结果。处理连续坐标时也能通过 [Java 互操作](https://clojure.org/reference/java_interop) 使用 `double-array`。数组元素和不可变集合的更新方式不同。

## 存储与解码 {#storage}

通过 `ByteBuffer` 顺序读取。`(repeatedly 2048 #(.getFloat data))` 每次读取一个新值，再用 `double-array` 立即求值，避免惰性序列在缓冲区已经移动后才取数据。

## 点积与范数 {#operations}

```clojure
(defn dot [^doubles a ^doubles b]
  (assert (= (alength a) (alength b)))
  (areduce a i sum 0.0
    (+ sum (* (aget a i) (aget b i)))))

(dot (double-array [3 4]) (double-array [4 3])) ; 24.0
```

类型提示让编译器明确数组元素类型。`areduce` 在一个数组上归约，另一个数组使用相同下标。范数可写成 `(Math/sqrt (dot a a))`。

## 距离与近邻 {#distance}

电影源码用 `loop/recur` 一轮更新三个累加量，以 `(update best id (fnil max -1.0) s)` 合并最高分。归一化后分数在 0 到 1 之间，因此初始值 -1 不会覆盖实际分数。

## SIMD 与数值库 {#simd}

数组归约可以省去中间序列，是否产生 SIMD 指令需要单独检查。需要批量加速时，先隔离读取和数值运算，再比较 JVM 数值库与当前实现。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/clojure/vectors/movies.clj

<DockerOutput image="clojure:temurin-25-tools-deps-1.12.5.1664-bookworm-slim" sourceFile="demos/clojure/vectors/movies.clj" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

将 `repeatedly` 改成 `repeat`，用小缓冲区观察读取次数的差异。尝试把查询存成持久化向量并对照分数。
