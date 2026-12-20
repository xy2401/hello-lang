# Docker 验证说明

语言示例的源码和记录保存在 [demos](https://github.com/xy2401/hello-lang/tree/main/demos) 中。打开页面只读取已保存的记录。「参考镜像」用于说明配方，「复制采集命令」用于选择示例。实际运行平台、引擎版本与镜像 ID 见「采集信息」。

## 怎样阅读示例状态

| 标记 | 能确认的内容 |
| --- | --- |
| 容器实测通过 | GitHub Actions 上的 Docker 或 Podman，或者 WSL 的 Rootless Podman。已核对版本、镜像 ID、执行命令、输入、输出和断言 |
| 历史实测已复核 | 独立复核了原始批次。JDK 版本查询只覆盖对应版本命令，[Python 基础示例](../products/python/docker-pilot)只覆盖该次试点 |
| 历史快照 | 保留了历史输出，尚未核验 |
| 来源待核验 | 原记录写有成功状态，但无法确认执行来源。只可参考输出 |
| 待采集或占位记录 | 尚无可核对的输出。自动生成的固定成功文案不作为运行结果展示 |
| 执行或核验失败 | 程序执行失败，或记录的格式、来源、输入输出与当前文件不符 |

## 如何核对来源

新教学示例记录以 `.example.json` 结尾。采集脚本记录示例路径、源码 SHA-256 和输出 SHA-256。版本探测等没有独立源文件的示例使用登记命令作为输入。源码摘要计算时统一 CRLF 与 LF 换行。旧的 `.out.txt` 作为原始快照保留。

页面会核对来源与内容，单独的 `verified` 字段不能证明某次执行通过。示例执行失败时，工作流会报告错误并保留上次快照。查看历史结果时请同时核对采集时间。

## 2026-12-20 的 WSL 采集

本次使用 WSL 的 Rootless Podman 5.7.0 和 19 个已有镜像，按示例路径去重，共采集 **108 个程序和 14 条独立版本查询**。每个程序的记录也包含版本命令，不再重复计数。此前复核的 5 条 JDK 版本查询和 Python 基础示例单独保留。

| 示例入口 | 程序 | 版本查询 | 实际环境 |
| --- | ---: | ---: | --- |
| [Java](../products/java/version/jdk-21) | 41 | 0 | Temurin 8u492、11.0.31、17.0.19、21.0.11、25.0.3 |
| [JavaScript](../products/javascript/version/node-22) | 9 | 5 | Node.js 14.21.3、16.20.2、18.20.8、20.20.2、22.23.2 |
| [C](../products/cpp/data-structures) | 4 | 0 | GCC 13.4.0 |
| [C++](../products/cpp/version/cpp-23) | 15 | 2 | GCC 13.4.0、14.4.0 |
| [Python](../products/python/version/py-312) | 9 | 2 | Python 3.10.21、3.12.14 |
| [PHP](../products/php/version/php-8) | 6 | 1 | PHP 8.3.33 |
| [Ruby](../products/ruby/version/ruby-3) | 5 | 1 | Ruby 3.3.12 |
| [Go](../products/go/version/go-122) | 6 | 1 | Go 1.22.12 |
| [Rust](../products/rust/version/edition-2021) | 7 | 1 | rustc 1.75.0 |
| [C#](../products/csharp/version/dotnet-8) | 6 | 1 | .NET SDK 8.0.424，运行时 8.0.30 |
| **合计** | **108** | **14** | **122 条记录** |

程序的输出会逐行校验。例如，虚拟线程示例要返回全部 1000 个任务的结果，且总和为 500500。随机数按取值范围检查，元空间按已使用、已提交和上限之间的关系检查。页面耗时包含版本命令和程序命令，编译型示例还包含编译时间，不能用于比较语言性能。

本次容器禁用外部网络。[JDK 11 HTTP 示例](../products/java/version/jdk-11)只连接同一容器内临时启动的服务，[Node.js 18 示例](../products/javascript/version/node-18)读取进程内的 `data:` URL。Java 使用已按版本核验的 Temurin 镜像 ID，其余程序使用锁定的仓库摘要。要复现某条结果，可在对应卡片上复制带有镜像引用的命令。

## 电影向量专项采集

2026-12-20 另用 WSL Rootless Podman 5.7.0 跑了 [19 份电影检索程序](/matrix/vector-movies)，单独记录在各语言的 `vectors` 目录中。每份程序只读取相同的 float32 输入。容器外的校验器核对文档数、去重电影数、前五名与分数误差。这个批次独立于上表，未改动原来各版本的采集记录。

## 相关记录

产品的工具清单与会话记录见 [Docker 构建、运行与工具矩阵](/matrix/docker-tools)。Java 的分层采集结果可按版本查看[容器内命令](../products/java/docker-commands)和[命令示例与结果](../products/java/docker-command-ops)。两者均单独记录，不会自动将演示程序标为已验证。
