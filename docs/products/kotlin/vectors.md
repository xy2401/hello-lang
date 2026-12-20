# Kotlin 向量与数值计算

Kotlin/JVM 的 `FloatArray` 保存单精度数，`Array<Float>` 使用装箱对象。矩阵可用 `Array<FloatArray>` 表示，各行长度要分别检查。参见 [Kotlin 数组](https://kotlinlang.org/docs/arrays.html)。

## 存储与解码 {#storage}

用小端 `ByteBuffer` 解码行头和浮点数。需要保留查询时，可以先用 `DoubleArray(2048) { data.float.toDouble() }` 读完第一行的坐标，再逐行读取候选。

## 点积与范数 {#operations}

```kotlin
fun dot(a: FloatArray, b: FloatArray): Double {
    require(a.size == b.size)
    var sum = 0.0
    for (i in a.indices) sum += a[i].toDouble() * b[i]
    return sum
}
// dot(floatArrayOf(3f, 4f), floatArrayOf(4f, 3f)) == 24.0
```

`zip` 适合展示坐标配对，按下标循环可省去中间的 `Pair`，还可以在同一轮计算点积和两个平方范数。

## 距离与近邻 {#distance}

用 `score.isFinite()` 拒绝异常值。需要同时比较分数和键时，组合 `compareByDescending` 与 `thenBy`，把同分策略写进比较器。

## SIMD 与数值库 {#simd}

JVM 可优化部分规则循环，还能通过 Java 互操作使用对应版本的 [Vector API](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.incubator.vector/jdk/incubator/vector/FloatVector.html)。本页程序采用普通数组循环，未开启孵化模块。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/kotlin/vectors/MovieVectors.kt

<DockerOutput image="gradle:8.11.1-jdk21-alpine" sourceFile="demos/kotlin/vectors/MovieVectors.kt" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

先预存查询的范数，再比较结果。若用数组作为去重键，检查 `==` 和 `contentEquals` 的差别。
