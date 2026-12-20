# Lisp Docker 验证证据

<DockerTooling product="lisp" />

Lisp 是聚合产品，证据目录同时覆盖四个真实运行时：SBCL 2.6.8、GNU Guile 3.0.9、Clojure 1.12.5 与 Racket 9.3。点击各输出组件可复制对应方言的一键复现命令。

Scheme 的实测镜像是 `xgqt/ci-alpine-guile:3.1.0.2025.02.19.21.03-alpine3.23.0`。标签中的版本号属于镜像项目，解释器版本以 `guile --version` 为准。另存的源码构建配方锁定 3.0.11，本次采集使用的是镜像内置的 3.0.9。

查看盘点范围可执行 `npm run collect:tools -- --lang lisp --plan`。四个方言分别核对实际镜像与教学示例的来源。缺少真实采集记录时保留未采集状态。

