# C# 向量与数值计算

`Vector2` 和 `Vector3` 适合几何坐标，`float[]` 可以容纳电影的 2,048 个分量。`ReadOnlySpan<float>` 便于把一段连续内存交给算法，无需为每行复制数组。

## 存储与解码 {#storage}

用 `BinaryReader.ReadUInt32()` 读取电影键和年份，再用 `ReadSingle()` 读取坐标。文件只剩半行时要保留读取异常，避免把缺失坐标当作零。

## 点积与范数 {#operations}

```csharp
static double Dot(ReadOnlySpan<float> a, ReadOnlySpan<float> b)
{
    if (a.Length != b.Length) throw new ArgumentException("dimension");
    double sum = 0;
    for (int i = 0; i < a.Length; i++) sum += (double)a[i] * b[i];
    return sum;
}
Console.WriteLine(Dot(new float[] { 3, 4 }, new float[] { 4, 3 })); // 24
```

先提升为 `double` 再相乘，`Math.Sqrt(Dot(a, a))` 得到范数。不要在排序前把浮点数格式化成只保留两位小数的字符串。

## 距离与近邻 {#distance}

按电影键更新 `Dictionary<uint, double>`，再使用 `OrderByDescending(p => p.Value).ThenBy(p => p.Key).Take(5)`。候选特别多时，可以在合并后维护只有五个元素的小顶堆。

## SIMD 与数值库 {#simd}

[System.Numerics](https://learn.microsoft.com/en-us/dotnet/standard/numerics/) 的 `Vector<T>` 可一次处理一批元素。运行时查看 `Vector.IsHardwareAccelerated` 和 `Vector<float>.Count`。不足一批的尾部用标量循环处理，硬件通道数与电影向量维数相互独立。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/csharp/vectors/MovieVectors.cs

<DockerOutput image="mcr.microsoft.com/dotnet/sdk:8.0-alpine" sourceFile="demos/csharp/vectors/MovieVectors.cs" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

用 `Vector<float>.Count + 1` 个元素测试尾部处理，比较单精度向量求和与双精度标量求和。
