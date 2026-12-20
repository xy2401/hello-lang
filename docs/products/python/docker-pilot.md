# Python：公共 Docker 采集试点

**WSL Podman 历史实测已复核**。2026-10-04 的批次 `local-20261004-e8ece368` 使用 Podman 5.7.0，在 Linux amd64 执行，退出码为 0。原始批次没有记录 Rootless 和工作区修改状态，保留为未知。此页只覆盖 [Python 基础程序](./basic)，工具盘点见[工具证据](./docker-tooling)。

程序输出中的语言为 `Python`，奖金为 `$850.05`，对象信息为 `Alice (25 years old)`。三项断言均通过。导入时重新核对了场景定义、镜像锁、挂载源码、执行步骤、标准输出与清理记录。可在 `demos/python/docker-pilot/review.json` 中查阅镜像和原始产物摘要。

## 场景与边界

使用 `PYTHON_3_12_SLIM_IMAGE` 的固定 digest，只读挂载 `demos/python/basic_demo.py`。断言语言名称、奖金计算和对象输出。此容器是 **Python 3.12**，与浏览器实验台的 Python 3.14 分别标注；不会自动升级既有镜像锁。

## 本地查看计划

```powershell
npm run docker:check
npm run docker:plan -- --shell powershell
```

先获取独立的 [hello-docker 工具仓库](https://github.com/xy2401/hello-docker/tree/main)，将 `HELLO_DOCKER_HOME` 设置为该仓库的绝对路径，再在 hello-lang 仓库根目录执行以上命令。这两个入口只检查配置和生成计划。

## WSL Podman 执行和复核

获得执行许可后，在 WSL 的产品仓库中选择一个新的产物目录。采用 Rootless Podman 时只使用已缓存且与摘要匹配的镜像。缺少镜像会停止。下列导入步骤不执行 Git 操作。

```bash
dir=.artifacts/python-basic-001
npm run docker:plan -- --engine podman
npm run docker:run -- --engine podman --output "$dir"
npm run docker:verify -- --evidence "$dir"
npm run docker:import -- --evidence "$dir"
```

## Actions 执行与回写

发布公共工具后，在 `collect-docker-pilot.yml` 手动输入其完整 40 位提交 SHA。成功结果写入 `demos/python/docker-pilot/` 并生成本页，原采集结果保留。

普通代码推送不会触发容器采集。失败日志作为 Artifact 保留，不发布失败结果。
