# Lua 安装与切换

在终端里执行 `lua`，与从编辑器或游戏里运行脚本，可能用到完全不同的解释器。本卷以 Lua 5.5.1 为教学基线。先查入口、版本和模块路径，再决定是否需要另一套安装。

## 先分清解释器和宿主

独立发行版里的 `lua` 用来执行脚本和交互求值，`luac` 可以检查语法或生成预编译文件，开发头文件与库供宿主程序通过 C API 调用。嵌入 Lua 的应用可能只暴露脚本接口，未必同时提供 `lua` 或 `luac` 命令。

在 POSIX Shell 中可用 `command -v lua` 和 `command -v luac` 检查路径，Windows PowerShell 中用 `Get-Command lua,luac -All`。如果同一命令有多个结果，记录优先命中的文件。

## 从已取得的源码安装到用户目录

官方提供 [Lua 源码归档和 SHA-256](https://www.lua.org/ftp/) 与 [5.5 安装说明](https://www.lua.org/manual/5.5/readme.html)。下列示例面向已准备好 C 编译器、Make 和源码归档的 Linux 环境。先把压缩包的实际摘要与官方记录核对，一致后再执行后续命令。

```bash
sha256sum lua-5.5.1.tar.gz
```

```bash
tar -xzf lua-5.5.1.tar.gz
cd lua-5.5.1
make
make test
make install INSTALL_TOP="$HOME/tools/lua-5.5.1"
```

平台识别失败时先查看 `make help` 及源码包说明，确认工具链与平台选项。使用单独的安装前缀，便于明确选择解释器和对应的开发文件。Windows 用户可采用适配目标架构的预编译发行包，核对可执行文件、动态库和原生模块的位数。

## 安装验证

先用绝对路径检查刚安装的命令，避免终端仍在调用另一套工具。

```bash
bin="$HOME/tools/lua-5.5.1/bin"
"$bin/lua" -v
"$bin/luac" -v
"$bin/lua" -E -e 'print(_VERSION, 6 * 7)'
```

预期乘积为 `42`。`_VERSION` 只指示语言主次版本，记录具体补丁号还应保留 `-v` 输出。嵌入式宿主内可尝试 `print(_VERSION)`，并查看宿主允许使用的标准库。某些宿主会禁用文件访问或模块加载。

## 版本切换

针对单次运行，可以显式指定 `"$bin/lua" app.lua`。若要切换整个终端会话，则在当前会话内执行 `export PATH="$bin:$PATH"` 并重新检查路径。使用原生模块时，核对 Lua 版本、体系结构与模块二进制接口是否一致。不要把一套解释器生成的字节码当成跨版本发行文件。

## Docker

本卷[构建与验证说明](./docker-tooling)记录了源码版本和校验值。容器环境与本机安装相互独立，查看安装方法和执行本机语法练习不依赖容器。实际采集范围以对应的证据页为准。

练习分别在宿主和命令行查看 `_VERSION`，再对照 [Lua 5.5 语法](./lua-55)核实哪些语法适合当前入口。常见选项见[编译与运行](./cli)，第三方扩展见[依赖与包管理](./package)。

资料核对日期：2026-12-20。
