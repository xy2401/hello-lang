# SIMD 与数值库

同一条电影向量有 2,048 个坐标。单条指令能处理几个数、一个任务分给几个线程、程序每次提交多少条查询，是三个独立选择。

## 比较计算方式

| 方式 | 代表入口 | 一次处理 | 需要验证 |
| --- | --- | --- | --- |
| 标量循环 | [Go](/products/go/vectors#operations)、[Rust](/products/rust/vectors#operations) | 一个坐标对 | 边界、累加精度、编译优化 |
| 显式 SIMD | [Java Vector API](/products/java/vectors#simd)、[.NET Vector](/products/csharp/vectors#simd) | 一批坐标 | 运行时宽度、尾部、归约顺序 |
| 数值库 | [NumPy](/products/python/vectors#simd)、[BLAS](/products/cpp/vectors#simd) | 向量或整个矩阵 | 元素类型、布局、复制与线程数 |
| 浏览器 Wasm | [JavaScript](/products/javascript/vectors#simd)、[TypeScript](/products/typescript/vectors#simd) | 线性内存中的缓冲区 | 功能探测、传输和初始化 |
| 多线程 | 按电影分块 | 多条文档 | 合并同一电影的最高分，固定同分顺序 |

这里比较编程方式。[19 份实测](./vector-movies)验证结果与精度，运行记录包含各自的容器启动、编译或解释过程，无法据此判断 SIMD 加速比。

## 四个通道怎样累加

设一次处理 4 个单精度坐标，输入长度是 10。前 8 项分两批，第 8、9 两个下标留给尾部循环。归约是把各通道的局部和再加起来。

```text
下标          0  1  2  3    4  5  6  7    8  9
第一轮乘积    1  2  3  4
第二轮乘积                  5  6  7  8
按通道累加    6  8 10 12
归约为标量    6 + 8 + 10 + 12 = 36
处理尾部      36 + 9 + 10 = 55
```

[WebAssembly 的 v128](https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/Value_types/v128) 可按四个 f32 通道解释。JVM 和 .NET 应根据实际运行时选取宽度。使用原始数组或把方法改成静态编译，均不能单独证明执行了向量指令。

## 设计一个可复测的实验

- 取长度 3、4、5、2,048 和 2,051，覆盖短输入、整块与尾部。再测零向量、反向向量和维数不一致。
- 用双精度标量循环做参考。浮点加法受顺序影响，保留绝对误差和相对误差。参考值接近 0 时以绝对误差为主。
- 同一机器、同一线程数，分开记录数据读取、类型转换和计算时间。预热后重复，按单条与批量两组公布中位数。
- 检索时还要比对最终排名。两个相近的候选即使分数误差很小，也可能交换位置。
