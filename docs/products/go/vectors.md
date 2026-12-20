# Go 向量与数值计算

`[2048]float32` 把长度写进类型，`[]float32` 可以接收不同维数。按值传递大数组会复制数据，点积函数通常接收切片。

## 存储与解码 {#storage}

声明两个 `uint32` 字段和一个定长坐标数组，用 [encoding/binary](https://pkg.go.dev/encoding/binary) 的 `binary.Read(reader, binary.LittleEndian, &row)` 读取。区分正常的 `io.EOF` 与半行数据触发的 `io.ErrUnexpectedEOF`。

## 点积与范数 {#operations}

```go
func dot(a, b []float32) float64 {
    if len(a) != len(b) { panic("dimension") }
    var sum float64
    for i, x := range a { sum += float64(x) * float64(b[i]) }
    return sum
}
// dot([]float32{3, 4}, []float32{4, 3}) == 24
```

切片可能共享底层数组。复用缓冲区前先把查询保存到独立变量，防止后续读取改写查询。向量与自身的点积就是范数的平方。

## 距离与近邻 {#distance}

电影程序用 `map[uint32]float64` 聚合同片最大值。Go 的 map 遍历顺序不固定，排序时需要显式规定同分按键升序。若原始相似度可能为负，比较前还要检查键是否存在。

## SIMD 与数值库 {#simd}

内层循环处理维度，外层按独立文档分块。多个 goroutine 处理不同文档属于任务并行。一条指令同时处理多个坐标才属于 SIMD。汇总时先合并各块的电影最大值，再取全局 Top-K。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/go/vectors/movies.go

<DockerOutput image="golang:1.22-alpine" sourceFile="demos/go/vectors/movies.go" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

把同一部电影的两条记录放在两个分块，核对分块合并和单线程取前五名的结果。
