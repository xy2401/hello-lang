# Lua 编译与运行

要把交互环境中的一段计算保存成可重复运行的程序，先区分三个环节。解释器可以执行表达式，编译器可以检查语法，脚本还需要自行判断输入是否有效。以下命令使用独立发行版的命令行工具，字符串引号按 POSIX Shell 书写。

## 从表达式到文件

```bash
lua -v
lua -e 'print(_VERSION, 6 * 7)'
lua -E -e 'print(package.path)'
```

`-e` 后跟要执行的 Lua 源码。诊断路径时可用 `-E` 忽略环境变量，再和普通启动方式比较。若去掉 `-E` 才能找到模块，需检查 `LUA_PATH`、`LUA_CPATH` 以及可能存在的版本专用变量。

将下面的程序保存为 `threshold.lua`。命令行第一个参数是及格线，其余参数是成绩。用 `tonumber` 转换输入，并拒绝超出范围的数字。

```lua
local function score(value)
  local n = tonumber(value)
  assert(n and n >= 0 and n <= 100, "expected a score in [0, 100]")
  return n
end

local limit = score(arg[1])
local count = 0
for i = 2, #arg do
  if score(arg[i]) >= limit then
    count = count + 1
  end
end
print(count)
```

`arg[0]` 通常是当前脚本名，`arg[1]` 才是脚本的第一个参数。`#arg` 统计正下标部分，循环从 2 开始以跳过及格线。该程序要求使用独立命令行提供的参数表，嵌入式宿主可能需要自行传入参数。

## 分别检查语法、结果和退出状态

```bash
luac -p threshold.lua
lua threshold.lua 60 55 60 60 75 90
lua threshold.lua 60
lua threshold.lua 60 unknown
echo "$?"
```

`luac -p` 只做语法检查，不运行程序，也不会发现最后一次调用中的无效参数。前两次执行预期分别输出 4 和 0。第三次应触发断言，独立解释器返回非零退出状态。请在执行其他命令之前读取退出状态。PowerShell 中外部进程的退出码可通过 `$LASTEXITCODE` 查看。

## 交互调试与预编译

```bash
lua -i threshold.lua 60 35 75
luac -o threshold.luac threshold.lua
lua threshold.luac 60 35 75
```

`-i` 在脚本运行后进入交互会话。检查参数时可执行 `print(arg[1])`。脚本内部的 `local count` 属于原代码块，不能直接在后续交互输入中读取。结束交互后再执行余下两行。预编译文件供匹配的解释器加载，分发时保留源文件与版本记录。

## 练习

在计数之外再打印不及格人数，并断言两者之和等于成绩个数。分别测试等于阈值、负数、分数超过 100 和没有参数的情况。若要把校验逻辑抽成公共函数，可继续阅读[依赖与包管理](./package)。

工具安装见[安装与切换](./install)。官方参考有 [独立解释器选项](https://www.lua.org/manual/5.5/manual.html#7)与 [luac 命令手册](https://www.lua.org/manual/5.5/luac.html)。

资料核对日期：2026-12-20。
