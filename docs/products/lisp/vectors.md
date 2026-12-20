# Lisp 家族 向量与数值计算

同一份文件由 Common Lisp、Scheme 和 Racket 独立读取。列表适合递归分解，向量适合按位置访问。三个实现采用不同的字节解码接口。

## 存储与解码 {#storage}

SBCL 版本使用专门化数组和实现相关的浮点转换。Guile 提供 `bytevector-ieee-single-ref`。Racket 用 `floating-point-bytes->real` 的端序标志读取四字节片段。参见 [SBCL](https://www.sbcl.org/manual/)、[Guile 字节向量](https://www.gnu.org/software/guile/manual/guile.pdf#page=223) 和 [Racket 数值接口](https://docs.racket-lang.org/reference/generic-numbers.html)。

## 点积与范数 {#operations}

```lisp
(defun dot (a b)
  (assert (= (length a) (length b)))
  (loop for x across a for y across b
        sum (* x y)))

(dot #(3d0 4d0) #(4d0 3d0)) ; 24.0d0
```

这是 Common Lisp 的写法。`across` 沿向量下标迭代，先检查长度，避免在较短的一侧提前结束。将第二个参数也换成第一个向量，得到平方范数 25。

## 距离与近邻 {#distance}

三份实现都把原始文档归并成电影。循环可以同时返回点积和两个平方和，例如 Racket 的 `for/fold` 可携带多个累加器。遇到空向量或零范数时应先停止除法。

## SIMD 与数值库 {#simd}

类型声明、专门化数组与字节向量有助于控制存储方式。能否使用特定 SIMD 内核依赖编译器和目标平台。这里分别验证了三份运行结果，另见 [Clojure 的 JVM 数组](../clojure/vectors)。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

### Common Lisp · SBCL {#common-lisp}

<<< ../../../demos/lisp/vectors/movies.lisp

<DockerOutput image="clfoundation/sbcl:2.6.8-bookworm-slim" sourceFile="demos/lisp/vectors/movies.lisp" />

### Scheme · Guile {#scheme}

<<< ../../../demos/lisp/vectors/movies.scm

<DockerOutput image="xgqt/ci-alpine-guile:3.1.0.2025.02.19.21.03-alpine3.23.0" sourceFile="demos/lisp/vectors/movies.scm" />

### Racket {#racket}

<<< ../../../demos/lisp/vectors/movies.rkt

<DockerOutput image="racket/racket:9.3" sourceFile="demos/lisp/vectors/movies.rkt" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

构造两个相同分数、编号不同的候选，比较三种实现如何处理平局。再改写为尾递归，同时维护三个累加量。
