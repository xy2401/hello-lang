# TypeScript 向量与数值计算

`readonly [number, number]` 能约束二维输入，`Float32Array` 可以表示任意维数。TypeScript 的[类型标注会被擦除](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html)，来自外部的数组还要在运行时检查。

## 存储与解码 {#storage}

用 `byteOffset` 和 `byteLength` 建立 `DataView`，验证 `byteLength % 8200 === 0` 后再读电影键与坐标。类型断言 `as` 不会改变端序，也不会把 JSON 转换成二进制数组。

## 点积与范数 {#operations}

```ts
function dot(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length) throw new RangeError('dimension')
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!
  return sum
}
const q = [3, 4] as const
console.log(dot(Float32Array.from(q), Float32Array.of(4, 3))) // 24
```

维数检查和循环上界一起保证索引有效。启用 `noUncheckedIndexedAccess` 时，示例里的非空断言仅用在已经核对边界的循环内。用向量与自身的点积算平方范数。

## 距离与近邻 {#distance}

把余弦函数的返回值声明为 `number | null`，用 `null` 表示零向量或缺失数据。过滤时应保留合法的零分。用 `Map<number, number>` 配对电影编号和最高分。

## SIMD 与数值库 {#simd}

Wasm 函数可声明为 `(p: number, q: number, n: number) => number`，但仍需验证导出、偏移单位和内存边界。类型检查无法判断运行时是否使用 SIMD 指令。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/typescript/vectors/movies.ts

<DockerOutput image="hello-lang-typescript:5.9.3-node20" sourceFile="demos/typescript/vectors/movies.ts" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

把只读元组改成三维，比较编译时能发现的错误和读取二进制文件时需要的运行期校验。
