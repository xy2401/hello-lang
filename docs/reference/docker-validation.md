# Docker 验证说明

语言示例的源码和运行快照保存在 [demos](https://github.com/xy2401/hello-lang/tree/main/demos) 中。每个示例的输出文件以 `.out.txt` 结尾。示例页读取快照中的运行时间、退出码和验证状态，打开页面不会启动 Docker。

`snapshot` 表示已保存示例输出，`verified` 表示采集器已完成验证。产品的构建和运行环境见 [Docker 构建、运行与工具矩阵](/matrix/docker-tools)。Java 的分层采集结果可以按版本查看[容器内命令](../products/java/docker-commands)和[命令示例与结果](../products/java/docker-command-ops)。
