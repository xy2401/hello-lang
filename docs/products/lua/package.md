# Lua 依赖与包管理

假设有两个脚本都要按及格线统计人数。先把函数放进可复用的本地模块，弄清楚 `require` 从哪里找文件，再决定是否使用 LuaRocks 管理发行包。这样即使外部仓库不可用，核心计算仍然可以独立验证。

## 用本地文件提供一个模块

新建项目目录，在其中建立 `course` 子目录。将以下内容保存到 `course/scores.lua`。模块把公开函数放在返回的表中，调用方无需依赖全局变量。

```lua
local M = {}

function M.passing(values, limit)
  local count = 0
  for _, value in ipairs(values) do
    if value >= limit then
      count = count + 1
    end
  end
  return count
end

return M
```

在项目根目录创建 `check.lua`。这里显式把项目中的 Lua 文件加入搜索路径，保证不依赖用户有没有配置同名目录。只应在自己信任的项目目录中这么做。

```lua
package.path = "./?.lua;" .. package.path
local scores = require("course.scores")
assert(scores.passing({55, 60, 60, 75, 90}, 60) == 4)
assert(scores.passing({}, 60) == 0)
assert(require("course.scores") == scores)
print("checks passed")
```

```bash
lua -E check.lua
lua -e 'print(package.path)'
lua -e 'print(package.cpath)'
```

`require("course.scores")` 按模块名查找代码。搜索模板中的 `?` 被替换为按平台目录分隔符连接的模块名。`./?.lua` 在这里指向当前工作目录下的 `course/scores.lua`。如果从父目录执行 `lua project/check.lua`，相对路径的起点仍是父目录，加载结果可能改变。

## 如何判断实际加载的文件

```lua
local file, reason = package.searchpath("course.scores", package.path)
if file then
  print(file)
else
  print(reason)
end
```

把这段代码放在 `check.lua` 设置完路径之后。`package.searchpath` 只按给出的模板查找文件，不执行模块。文件存在仍可能因语法错误或依赖缺失而无法加载。诊断 `require` 时还要区分三个位置。

| 位置 | 职责 | 常见问题 |
| --- | --- | --- |
| `package.loaded` | 以模块名缓存已加载的结果 | 长时间运行的进程仍在使用修改前的模块对象 |
| `package.path` | 搜索 Lua 源码 | 工作目录、路径顺序或文件名大小写不同 |
| `package.cpath` | 搜索 C 扩展的动态库 | 找到文件但缺少关联库、架构或 ABI 不匹配 |

同一进程里，示例模块返回的表会被再次使用。改代码后建议重新启动检查进程。直接清除缓存项不会自动替换其他模块已经保存的引用。嵌入式应用还可能预加载模块或定制搜索器，排查时要查看应用实际创建的 Lua 状态。

## 何时使用 LuaRocks

| 选择 | 优点 | 限制 |
| --- | --- | --- |
| 项目自带少量纯 Lua 源码 | 路径明确，代码审查与离线执行方便 | 更新和传递依赖需自行管理 |
| 用 LuaRocks 安装依赖 | 统一登记包、版本和安装树，可描述构建过程 | 需要核对解释器与安装树，C 扩展还可能要求编译器和系统库 |
| 由宿主打包模块 | 可把插件与目标应用一起发布 | 宿主可能不开放普通文件或动态库加载能力 |

LuaRocks 使用 `rockspec` 描述包名、版本、上游来源、依赖和构建规则。一个 rock 可以提供多个模块，安装包名和 `require` 的参数可能不同。下列片段展示内置构建方式下的模块映射，完整发布文件还需说明版本、来源和许可。

```lua
build = {
  type = "builtin",
  modules = {
    ["course.scores"] = "course/scores.lua"
  }
}
```

若已安装 LuaRocks，先查看版本、本地安装树和解析出的搜索路径。这组命令不要求先安装任何第三方包。

```bash
luarocks --version
luarocks list
luarocks path
```

`luarocks path` 输出的环境设置要与当前 Shell 匹配。先检查它列出的目录，再决定是否应用。LuaRocks 可见某个包而解释器无法加载时，核对双方选择的 Lua 主次版本、用户或项目安装树和环境变量。使用 `lua -E` 运行时还要考虑环境变量被忽略的影响。

## 可重复构建与维护

应用发布时建议记录解释器完整版本、平台、包版本和 rock 修订号。保存直接与传递依赖清单，校验源码包摘要以及原生模块的构建参数。仅保留下载缓存不能锁定依赖版本，也不能保证另一种架构下的二进制扩展可用。升级含 C 扩展的依赖时，要核对宿主的头文件、链接库和运行时加载路径。

接入第三方包前检查维护者、上游发布记录和漏洞公告，审阅构建脚本。避免把来源不明的可写目录放在生产服务模块搜索路径的最前面。对于离线交付，先在已准备好源码和依赖的机器上验证启动行为，并保留清单和许可信息。

练习把 `course/scores.lua` 移到 `src/course/scores.lua`，只改搜索模板，保持 `require("course.scores")` 不变。确认 `package.searchpath` 返回新的文件路径，再重新执行两组计数断言。

相关入口有 [Lua 官方模块说明](https://www.lua.org/manual/5.5/manual.html#6.3)、[LuaRocks 文档](https://luarocks.org/docs)、[编译与运行](./cli)和[包管理对比](../../matrix/package-management)。

资料核对日期：2026-12-20。
