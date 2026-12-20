# Groovy 向量与数值计算

Groovy 里的列表可同时容纳多种数值对象。电影计算使用 `double[]`，把解码后的坐标存入 JVM 原生数组。小数字面量加 `d` 表示双精度，避免在循环中无意混入 `BigDecimal`。参见 [Groovy 数值语法](https://docs.groovy-lang.org/latest/html/documentation/core-syntax.html)。

## 存储与解码 {#storage}

`ByteBuffer.wrap(file.bytes).order(ByteOrder.LITTLE_ENDIAN)` 保留可向前移动的读指针。每取一次 `getFloat()` 指针前进 4 字节。多轮扫描时记得重新定位。

## 点积与范数 {#operations}

```groovy
import groovy.transform.CompileStatic

@CompileStatic
double dot(double[] a, double[] b) {
    if (a.length != b.length) throw new IllegalArgumentException('dimension')
    double sum = 0d
    for (int i = 0; i < a.length; i++) sum += a[i] * b[i]
    return sum
}
assert dot([3, 4] as double[], [4, 3] as double[]) == 24d
```

`@CompileStatic` 让编译器在已知类型上解析调用。把数组与自身相乘并累加，再开平方就得到范数。热循环中保留原始类型可以减少装箱。

## 距离与近邻 {#distance}

余弦相似度经 `(1 + cosine) / 2` 映射后，零分仍然合法。取旧分数时检查键是否存在，避免把 0 当作假值而误用默认分数。

## SIMD 与数值库 {#simd}

可以用 JVM 数值库处理批量矩阵运算。静态编译本身不能证明生成了 SIMD 指令，本例只验证分数和顺序。需要评估性能时，还应把脚本编译时间与稳定运行时间分开。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/groovy/vectors/Movies.groovy

<DockerOutput image="groovy:5.1.0-jdk21-alpine" sourceFile="demos/groovy/vectors/Movies.groovy" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

把 `0d` 换成 `0.0` 并打印两者的运行类型，再比较扩大循环次数后的结果和开销。
