# Scala 向量与数值计算

`Array[Float]` 对应 JVM 单精度数组。Scala 的 `Vector[Float]` 是不可变集合，适合持久化更新。按下标连续扫描大量坐标时，可选择原生数组。参见 [Scala 数组](https://docs.scala-lang.org/overviews/collections/arrays.html)。

## 存储与解码 {#storage}

`Array.fill(2048)(data.getFloat().toDouble)` 每次都求值读取下一项。若先把读取结果绑定为一个 `val` 再传给 `fill`，会把同一个值复制到全部坐标。

## 点积与范数 {#operations}

```scala
def dot(a: Array[Float], b: Array[Float]): Double = {
  require(a.length == b.length)
  var sum = 0.0
  var i = 0
  while (i < a.length) {
    sum += a(i).toDouble * b(i)
    i += 1
  }
  sum
}
assert(dot(Array(3f, 4f), Array(4f, 3f)) == 24.0)
```

这里使用局部变量累加。也可用 `a.indices.foldLeft(0.0)` 表达同一计算。把数组与自身配对，结果就是欧氏范数平方。

## 距离与近邻 {#distance}

`mutable.Map` 只在计算过程中维护电影最大分数，最终可以按 `(-score, key)` 排序。若把所有候选提前转成大元组集合，内存中可能同时留着坐标和结果。

## SIMD 与数值库 {#simd}

矩阵库可以将批量点积交给优化的 BLAS，普通集合的 `map` 只说明逻辑操作。电影示例使用镜像内已有的 Scala 3 编译器，没有在运行时下载依赖。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/scala/vectors/Movies.scala

<DockerOutput image="sbtscala/scala-sbt:eclipse-temurin-alpine-25.0.4_7_1.13.0_3.3.8" sourceFile="demos/scala/vectors/Movies.scala" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

以 `Array.fill(3)(data.getFloat())` 读取已知的三个不同数，再与先读取一个值再复制的版本对照。
