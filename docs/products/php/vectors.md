# PHP 向量与数值计算

PHP 的 `array` 是有序映射，适合按键记录最高分。将所有电影都解包成数组会占用较多内存。流式处理只需保留查询、当前行和电影分数。

## 存储与解码 {#storage}

`unpack("Vkey/Vyear", $bytes)` 读取两个小端无符号整数。从偏移 8 开始调用 `unpack("g*", $bytes, 8)`，`g` 表示小端单精度，返回的数字键从 1 开始。参见 [PHP 二进制格式](https://www.php.net/manual/en/function.pack.php)。

## 点积与范数 {#operations}

```php
function dot(array $a, array $b): float {
    if (array_keys($a) !== array_keys($b)) throw new InvalidArgumentException("axis");
    $sum = 0.0;
    foreach ($a as $i => $x) $sum += $x * $b[$i];
    return $sum;
}
echo dot([3, 4], [4, 3]); // 24
```

两个数组长度相同也可能分别从 0 和 1 开始。示例核对有序的键，避免把错位分量相乘。稀疏向量则要明确是否把缺失项视为 0。

## 距离与近邻 {#distance}

用 `sqrt(dot($q, $q) * dot($v, $v))` 计算分母，先处理为零的情况。若排序函数会给数组重新编号，先把电影键保存为独立字段。

## SIMD 与数值库 {#simd}

`unpack` 负责字节解码。大量坐标可交给数值扩展做批处理，或让数据库先筛出候选后在 PHP 里复核。本例使用 PHP 自身的循环，没有依赖额外数值库。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/php/vectors/movies.php

<DockerOutput image="php:8.3-alpine" sourceFile="demos/php/vectors/movies.php" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

比较 `unpack("g*", $bytes, 8)` 与 `array_values` 之后的键，验证点积不会错位。
