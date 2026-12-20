local f = assert(io.open('/dataset/movies.f32', 'rb'))
local dims, best, ids = 2048, {}, {}
local function read()
  local row = f:read(8 + dims * 4)
  if not row then return end
  assert(#row == 8 + dims * 4, 'Truncated row')
  local id, year, pos = string.unpack('<I4I4', row)
  local v = {}
  for j = 1, dims do v[j], pos = string.unpack('<f', row, pos) end
  return id, v
end

local seed, q = read()
local count = 1
while true do
  local id, v = read()
  if not id then break end
  count = count + 1
  if id ~= seed then
    local xx, yy, xy = 0, 0, 0
    for j = 1, dims do
      local x, y = q[j], v[j]
      xx, yy, xy = xx + x*x, yy + y*y, xy + x*y
    end
    local score = (1 + xy / math.sqrt(xx * yy)) / 2
    assert(score == score and math.abs(score) < math.huge)
    if not best[id] then ids[#ids+1] = id end
    best[id] = math.max(best[id] or -1, score)
  end
end
f:close()
table.sort(ids, function(a, b)
  if best[a] == best[b] then return a < b end
  return best[a] > best[b]
end)
print(('%d %d'):format(count, #ids + 1))
for i = 1, 5 do print(('%d %.9f'):format(ids[i], best[ids[i]])) end
