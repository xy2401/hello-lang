# Lua 向量与数值计算

Lua 用顺序表表达稠密向量很方便，下标一般从 1 开始。稀疏向量适合用键值表记录非零位置。带空洞的表不能用 `#` 推断数学维数。

## 存储与解码 {#storage}

`string.unpack("<I4I4", row)` 返回电影键、年份和下次读取位置。每次 `string.unpack("<f", row, pos)` 还会返回新的位置。参见 [Lua 5.5 二进制格式](https://www.lua.org/manual/5.5/manual.html#6.4.2)。

## 点积与范数 {#operations}

```lua
local function dot(a, b)
  assert(#a == #b, 'dimension')
  local sum = 0.0
  for i = 1, #a do sum = sum + a[i] * b[i] end
  return sum
end
local q, v = {3, 4}, {4, 3}
assert(dot(q, v) == 24 and math.sqrt(dot(q, q)) == 5)
```

这个版本假设输入为稠密序列。对稀疏点积可以遍历非零项更少的一侧，使用 `(b[i] or 0)` 获取另一侧的坐标。仍要单独记录总维数。

## 距离与近邻 {#distance}

按电影键保留最高分，同时另存一份去重后的键序列交给 `table.sort`。同分时比较键，保证比较器严格有序。`pairs` 的遍历顺序不能用于打破平局。

## SIMD 与数值库 {#simd}

Lua 表提供逻辑上的序列，底层不保证是可直接交给 SIMD 的连续单精度缓冲区。调用 C 扩展时要约定元素类型、维数和内存所有权，并批量传递数据。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/lua/vectors/movies.lua

<DockerOutput image="nickblah/lua:5.5.1-bookworm" sourceFile="demos/lua/vectors/movies.lua" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

把坐标表改为 `{[1]=3, [4]=4}`，用稀疏点积验证它和 `{3, 0, 0, 4}` 的范数相同。
