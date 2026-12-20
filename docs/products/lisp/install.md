# Lisp 家族安装与切换

拿到一份 Lisp 程序，先确认文件属于哪条方言路线。`(mapcar #'1+ '(1 2))` 和 `(map inc [1 2])` 都把元素加一，所用的函数名和读取语法却不同。选错解释器，即使安装完整也无法运行。

## 从文件反查工具

| 项目线索 | 本卷采用的实现 | 官方安装入口 |
| --- | --- | --- |
| `.lisp`、`.asd`、`defpackage` | Common Lisp，SBCL 2.6.8 | [SBCL 二进制与安装说明](https://www.sbcl.org/getting.html) |
| `.scm`、`use-modules` | Scheme，GNU Guile 3.0.11 | [GNU Guile](https://www.gnu.org/software/guile/) |
| `.clj`、`deps.edn` | JVM Clojure 1.12.5 | [Clojure CLI 安装指南](https://clojure.org/guides/install_clojure) |
| `.rkt`、`#lang racket` | Racket 9.3 | [Racket 安装包](https://download.racket-lang.org/) |

扩展名只能提供线索。遇到 `.scm`，还应查看项目是否要求特定 Scheme 实现、报告版本或 SRFI。上表是[本卷运行基线](./version/runtime-baselines)，没有要求读者同时安装四套工具。

## 把 SBCL 装到单独目录

下面的示例假设已取得匹配操作系统与 CPU 的官方 Unix 二进制发行包，并进入解压后的目录。先核实来源和发行说明，再执行包内的 `install.sh`。使用自己的安装前缀，可以保留系统已有的实现。

```bash
prefix="$HOME/tools/sbcl-2.6.8"
INSTALL_ROOT="$prefix" sh install.sh
SBCL_HOME="$prefix/lib/sbcl" "$prefix/bin/sbcl" --version
```

SBCL 需要与可执行文件配套的核心映像。找不到 `sbcl.core` 时先检查 `SBCL_HOME` 是否仍指向另一个版本。Windows 用户可选择对应平台的安装包，在 PowerShell 中用 `Get-Command sbcl -All` 查看实际入口。

## 安装验证

以下命令按所选实现分别执行。第一行跑一次不加载用户初始化文件的计算，预期打印 `42`。其余几行分别确认工具入口，Clojure 的 JVM 与 CLI 版本需要单独记录。

```bash
sbcl --noinform --non-interactive --eval '(print (+ 19 23))'
guile --version
java -version
clojure -Sdescribe
racket --version
```

若要确认当前项目的 Clojure **语言**版本，在已准备好依赖的项目根目录执行 `clojure -M -e '(println (clojure-version))'`。首次解析依赖可能访问远程仓库，离线使用前先确认缓存。

## 版本切换

在同一个终端以绝对路径分别执行两个版本的 `--version`，再对同一份源文件做验证。SBCL 应一起切换核心映像，Guile 检查模块搜索路径，Racket 检查当前安装范围内的包，Clojure 还要复核 `deps.edn` 与 JDK。不要跨实现或跨架构直接搬运编译缓存。

## Docker

四条方言路线各自维护运行环境。已有[工具验证页](./docker-tooling)列出计划所用的镜像与采集状态。查看脚本不需要启动容器，也不能从宿主机的版本号推断镜像内的工具版本。

练习任选一份[基础语法](./basic)示例，记录方言、实现、版本及可执行文件路径，再按[编译与运行](./cli)执行。依赖管理见[包管理](./package)。

资料核对日期：2026-12-20。
