# Java 向量与数值计算

电影的坐标可放进 `float[]`。`java.util.Vector<Float>` 是同步列表，元素会装箱。`jdk.incubator.vector.FloatVector` 表示一批并行运算的通道。这三个类型用途不同。

## 存储与解码 {#storage}

[`ByteBuffer`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/ByteBuffer.html) 默认采用大端序，电影文件要显式设置 `ByteOrder.LITTLE_ENDIAN`。每行先取两个整数，再取 2,048 个单精度数。

## 点积与范数 {#operations}

```java
static double dot(float[] a, float[] b) {
    if (a.length != b.length) throw new IllegalArgumentException("dimension");
    double sum = 0;
    for (int i = 0; i < a.length; i++) sum += (double) a[i] * b[i];
    return sum;
}
// dot(new float[]{3, 4}, new float[]{4, 3}) == 24
```

把类型转换写在乘法前，乘积与累加都使用 `double`。如果两个 `float` 已经相乘，再扩大类型无法恢复乘法中舍去的位。`Math.sqrt(dot(a, a))` 得到欧氏范数。

## 距离与近邻 {#distance}

示例在一轮读取中维护点积和两个平方和，再用 `Map.merge(key, score, Math::max)` 合并同片记录。增加年份筛选时，记得读完或跳过这行的全部坐标，确保下一行对齐。

## SIMD 与数值库 {#simd}

JDK 21 的 [Vector API](https://docs.oracle.com/en/java/javase/21/docs/api/jdk.incubator.vector/jdk/incubator/vector/FloatVector.html) 处于孵化阶段。显式并行版本要在编译和运行时启用 `jdk.incubator.vector`，用 `SPECIES_PREFERRED.loopBound(n)` 处理整块，再处理尾部。这里用 Gradle 镜像里的 JDK 运行普通循环。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/java/vectors/MovieVectors.java

<DockerOutput image="gradle:8.11.1-jdk21-alpine" sourceFile="demos/java/vectors/MovieVectors.java" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

把维数改成 2,051，检查并行实现有没有漏掉尾部。比较两种累加顺序下的最大误差。
