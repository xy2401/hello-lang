# Docker 验证证据

<DockerTooling product="typescript" />

## 复现离线编译

本次采集复用项目已安装的 TypeScript 5.9.3 与已有的 Node.js 20 镜像。构建上下文只包含 `node_modules/typescript`。在 WSL 中从 hello-lang 根目录执行以下命令。

```bash
. ./.env.versions
podman build --pull=never --network=none --layers=false \
  --build-arg NODE_IMAGE="docker.io/library/$NODE_20_ALPINE_IMAGE" \
  -f demos/typescript/Dockerfile -t localhost/hello-capture/typescript:5.9.3-node20 node_modules/typescript
podman image inspect --format '{{.Id}} {{.Digest}}' localhost/hello-capture/typescript:5.9.3-node20
```

构建时间等元数据会影响镜像摘要。复核既有结果时使用快照中的镜像 ID。重新构建后，按本次实际摘要更新 `HELLO_LANG_TYPESCRIPT_5_9_3_NODE20_IMAGE`，再用 `--lang typescript` 依次执行示例采集和工具盘点。
