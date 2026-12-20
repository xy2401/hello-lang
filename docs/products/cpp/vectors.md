# C 与 C++ 向量与数值计算

C 的 `float[2048]` 和 C++ 的 `std::array<float, 2048>` 都能表示固定维数。`std::vector<float>` 适合运行时才确定长度的数据。两个 `std::vector` 没有内置的点积运算符。

## 存储与解码 {#storage}

把记录直接读入结构体要求目标为小端序、单精度占 4 字节且结构体没有额外填充。跨平台时要分别解码行头和坐标。两份程序都在编译时检查了布局大小。

## 点积与范数 {#operations}

```cpp
#include <array>
#include <numeric>

constexpr std::array<double, 2> q{3, 4}, v{4, 3};
constexpr auto dot = std::inner_product(q.begin(), q.end(), v.begin(), 0.0);
static_assert(dot == 24.0); // C++20
```

[`std::inner_product`](https://en.cppreference.com/cpp/algorithm/inner_product) 的初值 `0.0` 决定了累加类型。动态长度时还要验证第二个区间足够长。C 版使用显式循环，把每个坐标提升为 `double` 后再相乘。

## 距离与近邻 {#distance}

若按欧氏距离排序，可以直接比较平方距离，到展示时才开方。下面按余弦相似度排序，分母为两个向量的范数乘积，任一向量全为零时都不能继续。

## SIMD 与数值库 {#simd}

连续内存有利于编译器使用 SIMD，能否重排浮点求和还取决于优化选项。可比较 [BLAS](https://www.netlib.org/blas/) 的 `sdot`、`ddot` 与自己的实现。本页只给出两份普通循环程序的实测结果。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

### C {#c}

<<< ../../../demos/cpp/vectors/movies.c

<DockerOutput image="gcc:14" sourceFile="demos/cpp/vectors/movies.c" />

### C++ {#cpp}

<<< ../../../demos/cpp/vectors/movies.cpp

<DockerOutput image="gcc:14" sourceFile="demos/cpp/vectors/movies.cpp" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

将 C++ 的全量排序换成 `partial_sort`，确认第五名和同分键的顺序。再检查 C 版对键值上界的约束。
