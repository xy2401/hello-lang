# Rust 向量与数值计算

`Vec<f32>` 拥有连续内存，`&[f32]` 借用视图，`[f32; 2048]` 把维数写进类型。点积函数接收切片，固定数组和动态数组都能调用。

## 存储与解码 {#storage}

用 `chunks_exact(8200)` 拆行时应同时检查文件长度或 `remainder()`。按 4 字节取坐标后用 [`f32::from_le_bytes`](https://doc.rust-lang.org/std/primitive.f32.html#method.from_le_bytes) 显式解码。

## 点积与范数 {#operations}

```rust
fn dot(a: &[f32], b: &[f32]) -> f64 {
    assert_eq!(a.len(), b.len());
    a.iter().zip(b).map(|(&x, &y)| f64::from(x) * f64::from(y)).sum()
}
assert_eq!(dot(&[3., 4.], &[4., 3.]), 24.);
```

`zip` 会在较短的一侧结束，先核对长度。把两个坐标分别转成 `f64` 再乘，避免把单精度乘积的误差带入累加。`dot(a, a).sqrt()` 得到 L2 范数。

## 距离与近邻 {#distance}

先用 `is_finite()` 排除无效分数，再按 `b.1.total_cmp(&a.1).then(a.0.cmp(&b.0))` 排序。`total_cmp` 提供确定顺序，零向量的余弦仍然没有定义。

## SIMD 与数值库 {#simd}

先测量普通迭代器在优化编译下的表现，再决定是否采用特定指令集。标准库的 [portable SIMD](https://doc.rust-lang.org/std/simd/index.html) 需要注意实验特性和工具链版本。本例采用稳定工具链。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/rust/vectors/movies.rs

<DockerOutput image="rust:1.75-alpine" sourceFile="demos/rust/vectors/movies.rs" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

把一条记录末尾截掉 4 字节，确认解析会拒绝它。对同一组坐标分别测试借用切片和固定数组。
