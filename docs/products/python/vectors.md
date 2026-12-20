# Python 向量与数值计算

`list` 适合逐项演示，`array("f")` 可紧凑保存单精度坐标。需要批量做矩阵运算时，可以考虑 NumPy 的二维数组。下面的实测程序只依赖 Python 标准库。

## 存储与解码 {#storage}

[struct](https://docs.python.org/3/library/struct.html) 的 `<II2048f` 指定小端序、两个无符号整数和 2,048 个单精度数。`Struct.size` 给出每行字节数，截断的记录会在解包时失败。

## 点积与范数 {#operations}

```python
from math import fsum, sqrt

def dot(a, b):
    return fsum(x * y for x, y in zip(a, b, strict=True))

q, v = [3, 4], [4, 3]
n = sqrt(dot(q, q) * dot(v, v))
if not n:
    raise ValueError("zero vector")
print(dot(q, v), dot(q, v) / n)  # 24.0 0.96
```

`zip(..., strict=True)` 能暴露维数不一致。求和遇到量级差异很大的数据时，可以比较 `sum` 与 `math.fsum` 的误差。

## 距离与近邻 {#distance}

固定查询可以预先算好范数。按电影键保留最大分数后，用 `heapq.nsmallest(5, best.items(), key=lambda p: (-p[1], p[0]))` 就能得到同样的前五名，省去完整排序。

## SIMD 与数值库 {#simd}

若矩阵 `X` 的每一行与查询 `q` 都已单位化，`X @ q` 一次算出整批余弦相似度。[NumPy 的点积](https://numpy.org/doc/stable/reference/generated/numpy.dot.html)在条件合适时调用 BLAS。对比时分开计量数据转换和矩阵运算。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/python/vectors/movies.py

<DockerOutput image="python:3.12-slim" sourceFile="demos/python/vectors/movies.py" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

将查询改为全零向量，再把一条候选截短一个坐标。观察两个错误分别在哪里被发现。
