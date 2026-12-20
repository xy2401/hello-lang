# JavaScript 向量与数值计算

`Array` 可以混装数字和对象。`Float32Array` 每个坐标占 4 字节，写入时舍入到单精度。取出后参与普通 JS 计算的数值是 `Number`，这会影响跨语言对照时的最后几位。

## 存储与解码 {#storage}

文件里混有整数头与浮点数。用 `new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)` 保留原视图范围，再用 [`getFloat32(offset, true)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView/getFloat32) 按小端读取。遗漏 `byteOffset` 可能从另一段数据开始。

## 点积与范数 {#operations}

```js
function dot(a, b) {
  if (a.length !== b.length) throw new RangeError('dimension')
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}
const q = Float32Array.of(3, 4)
const v = Float32Array.of(4, 3)
console.log(dot(q, v)) // 24
```

用 `Math.sqrt(dot(q, q))` 计算范数。若要模拟逐次单精度舍入，可调用 `Math.fround`。把输入换成含小数的向量，更容易看出与 `Number` 累加的差异。

## 距离与近邻 {#distance}

遇到零范数或非有限结果时先拒绝无效记录。用 `Map` 合并重复键后，比较器可写成 `(a, b) => b.score - a.score || a.key - b.key`，避免按字符串排序。

## SIMD 与数值库 {#simd}

JS 管理表单和结果，批量计算可以交给 [WebAssembly SIMD](https://emscripten.org/docs/porting/simd.html)。先把一批坐标写入线性内存，再按块计算。对短向量也要算上过边界和复制数据的时间。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/javascript/vectors/movies.js

<DockerOutput image="node:22-alpine" sourceFile="demos/javascript/vectors/movies.js" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

从带 12 字节前缀的数组切一段 `subarray`，分别用带偏移与不带偏移的 `DataView` 读取第一项。
