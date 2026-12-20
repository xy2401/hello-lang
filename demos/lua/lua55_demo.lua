global print, table, collectgarbage, assert
global release_line = "Lua 5.5"

local function named_varargs(first, ... rest)
  return first, rest
end

local first, rest = named_varargs("alpha", "beta", "gamma")
print("global=" .. release_line)
print("named-varargs=" .. first .. "," .. table.concat(rest, ","))
collectgarbage("incremental")
local previous = collectgarbage("generational")
assert(previous == "incremental")
print("previous-gc-mode=" .. previous)

