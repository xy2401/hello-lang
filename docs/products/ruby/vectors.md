# Ruby 向量与数值计算

`Array` 适合遍历数值，`Hash` 适合按电影键归并。若把每一行都保留成对象，内存开销会高于文件本身。本例一次只解包一行。

## 存储与解码 {#storage}

用二进制模式打开文件，`String#unpack("V2e*")` 先读两个小端 32 位无符号整数，再把余下部分解成小端单精度浮点数。详见 [Ruby 打包格式](https://docs.ruby-lang.org/en/master/language/packed_data_md.html)。

## 点积与范数 {#operations}

```ruby
def dot(a, b)
  raise ArgumentError, 'dimension' unless a.size == b.size
  a.each_index.sum(0.0) { |i| a[i] * b[i] }
end
q, v = [3.0, 4.0], [4.0, 3.0]
p dot(q, v) / Math.sqrt(dot(q, q) * dot(v, v)) # 0.96
```

`each_index` 只保留下标。换用 `zip` 时，较短的一边可能补出 `nil`，要先验证两侧长度。示例的两个向量都非零。

## 距离与近邻 {#distance}

真正的数据需要用 `finite?` 检查分数。先 `Hash#fetch` 取已记录的值，再保留较大者。`sort_by { |key, score| [-score, key] }` 同时约定了两层顺序。

## SIMD 与数值库 {#simd}

`Enumerable` 的链式写法描述了遍历，是否用到并行指令还取决于底层实现。对比原生数值库时，先把批量解包与相似度计算分开计量。

## 电影相似度实测 {#movies}

以《黑客帝国》为查询，逐行读取 [MongoDB 官方电影样本的 2,048 维向量](/matrix/vector-movies#dataset)。第一行输出文档数与电影数，随后每行是电影键和归一化分数。先排除查询电影，按电影保留最高分，再按分数降序、键升序取前五名。

<<< ../../../demos/ruby/vectors/movies.rb

<DockerOutput image="ruby:3.3-alpine" sourceFile="demos/ruby/vectors/movies.rb" />

[核对片名和各语言数值误差](/matrix/vector-movies) · [比较向量表示](/matrix/vectors) · [比较加速方式](/matrix/vector-simd)

### 动手试一试

去掉重复电影的聚合步骤，对照第五个位置的片名。构造一部电影占前两条的输入，看看直接截断再去重会少几部电影。
