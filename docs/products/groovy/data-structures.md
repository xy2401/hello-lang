# Groovy 数据结构

课程收到 `C、A、C、B` 四次报名。页面按首次报名顺序发放名额，还要按学号展示提交次数。Groovy 的映射字面量会保留插入顺序，可以同时完成这两个任务。

## 用映射记录提交次数

保存为 `Roster.groovy`，在文件目录执行 `groovy Roster.groovy`。输入都是非空学号，计数从 1 开始。

```groovy
def requests = ['C', 'A', 'C', 'B']
def counts = [:]
requests.each { id ->
    counts[id] = counts.getOrDefault(id, 0) + 1
}

def order = counts.keySet().toList()
assert order == ['C', 'A', 'B']
assert counts == [C: 2, A: 1, B: 1]
assert counts.getOrDefault('D', 0) == 0
assert !counts.containsKey('D')
println order
```

第三次请求会更新键 `C` 的值，首次插入的位置保留。比较两张映射时，相同的键值对不保证相同的遍历顺序，所以对 `order` 另做断言。`getOrDefault` 读缺失键时不会插入默认值。若采用 `withDefault`，要留意读操作是否会写入新条目。

## 用队列发放名额

名单持续增加，而批次开始后只处理当时排队的人。`keySet()` 是原映射的视图，先复制到列表，再交给队列。把以下片段接在前一个脚本后面运行。

```groovy
def waiting = new ArrayDeque<String>(order)
counts['D'] = 1
def accepted = []
2.times {
    if (!waiting.isEmpty()) accepted << waiting.removeFirst()
}
assert accepted == ['C', 'A']
assert waiting.toList() == ['B']
assert order == ['C', 'A', 'B']
assert counts.containsKey('D')
```

这里名单和队列各有一份独立的成员顺序。若元素换成可修改的个人资料对象，浅复制仍可能共享对象本身。需要保留当时资料时，明确复制所需的字段。

| 操作 | 建议结构 | 原因 |
| --- | --- | --- |
| 按学号更新 | `LinkedHashMap` | 通常可常数时间定位，并按首次插入顺序遍历 |
| 通过位置读取 | `ArrayList` | 按索引读取方便，删除表头会移动后面的元素 |
| 队尾加入、队首取出 | `ArrayDeque` | 两端操作均摊常数时间，禁止插入 `null` |
| 只判断是否已见 | `Set` | 无需额外计数时保留唯一成员即可 |

## 练习

把名额从 2 改成 5，检查所有报名者都只获得一次名额。再尝试使用 `[:]` 和 `[id: 1]` 构造映射，观察后者的键为什么是字符串 `'id'`。动态键可写成 `[(id): 1]`。

继续阅读[算法](./algorithms)或[编译与运行](./cli)。横向对照 [Clojure](../clojure/data-structures) 和 [Scala](../scala/data-structures)。集合与闭包的具体用法见 [Groovy 官方语言文档](https://docs.groovy-lang.org/latest/html/documentation/)。
