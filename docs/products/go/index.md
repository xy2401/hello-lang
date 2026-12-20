# Go 总览


- 🐹 [**Go 1.18 泛型**](/products/go/version/go-118) (Type Parameters / Generics)
- 🐹 [**Go 1.22 循环变量作用域**](/products/go/version/go-122) (For Loop Variable Scope Fix)

[向量与数值计算](./vectors) · [电影相似度实测](./vectors#movies)

## 适用边界

适合并发服务与命令行工具；goroutine 需要显式管理退出和错误，不能假定调度顺序。

## 版本阅读范围

[完整版本目录](./version/)收录本仓库已有专题（如 go-1.11、go-1.13、go-1.23）。这些是教学与兼容性对照入口；运行环境的具体版本以安装页、工作台或采集证据为准。

## 推荐学习路线

[安装与环境](./install) → [基础语法](./basic) → [数据结构](./data-structures) → [算法](./algorithms) → [完整版本目录](./version/)。先完成最小示例，再阅读版本差异。

## 实验入口与范围

[容器浏览器工作台](/playground/container-go)提供 RISC-V 容器体验，首次使用可能需要较大的运行时下载，先阅读页面资源说明。 [Docker 验证证据](./docker-tooling)展示已有采集结果与缺口。
