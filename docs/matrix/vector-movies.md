# 电影向量检索实测

<script setup lang="ts">
import MovieRankings from '../.vitepress/theme/components/MovieRankings.vue'
</script>

选择一份程序，就能查看它为《黑客帝国》找到的五部电影。实测分数来自保留的程序输出。绝对误差取实际打印值与全量扫描结果之差的绝对值，包含打印精度造成的舍入误差。

<MovieRankings />

## 数据与口径 {#dataset}

[MongoDB 官方 sample_mflix 样本](https://www.mongodb.com/docs/manual/sample-data/sample-mflix/) 已包含电影情节的嵌入向量。取 `embedded_movies` 的 `plot_embedding_voyage_3_large` 浮点数据，共 3,403 份文档、3,278 个片名与年份组合。10 条年份范围取起始年份。这里用电影键代表一个组合，重名且同年的不同作品也可能被合并。

每条记录是 8,200 字节，两个小端 uint32 依次为电影键和年份，随后是 2,048 个小端 float32。第一条记录是查询。其余记录按原始文档 ID 排列。各程序都用相同规则剔除查询自身，按电影取最大分数，再按分数降序、电影键升序截取五项。

分数为 `(1 + cosine) / 2`，取值在 0 与 1 之间。它只描述该模型的向量相似程度。程序必须逐行匹配五个电影键，分数绝对误差上限为 `0.00001`，还须正确输出文档数与去重电影数。

## 如何复核

[Hello Docker 的数据准备工具](https://github.com/xy2401/hello-docker/tree/main/scripts/vectors) 从现有官方归档生成 `movies.f32`，核对输入摘要，并独立计算参考排名。容器只读挂载数据文件和本次程序需要的源码，校验器在容器外读取答案。浏览本页不会下载归档或调用嵌入 API。

在 WSL 中将 `HELLO_DOCKER_HOME` 指向该工具仓库，备好锁定的语言镜像和向量文件。从 Hello Lang 仓库根目录运行。普通的 `--lang` 只选不依赖外部数据的示例。可以按路径选择一份电影程序，也可以按数据文件选取全部语言。

```sh
# 只列出当前使用该文件的程序、镜像与执行命令
npm run collect:examples -- --dataset movies.f32 --plan
# 复测 Python 示例
npm run collect:examples -- --engine podman --example demos/python/vectors/movies.py
# 复测整批电影程序
npm run collect:examples -- --engine podman --dataset movies.f32
```

跨语言核对只使用一部查询电影。数据库侧另外测试三部查询、年份过滤与近似检索，详见 [Hello SQL 的检索记录](https://github.com/xy2401/hello-sql/blob/main/docs/matrix/vector-benchmark.md)。
