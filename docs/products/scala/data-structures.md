# Scala 数据结构

同一学员多次报名时，需要按第一次提交的先后顺序发放名额，同时保留每人的提交次数。输入为 `C、A、C、B`，预期名单为 `C、A、B`，学员 `C` 的计数为 2。

## 用类型表达名单

`Vector[String]` 保存顺序，`Map[String, Int]` 负责按学号定位。将二者放在同一个不可变的值里，可以给调用方返回一份完整的报名结果。以下示例使用 Scala 3，保存为 `Roster.scala`，按[编译与运行](./cli)一节启动 `rosterDemo`。

```scala
case class Roster(order: Vector[String], counts: Map[String, Int]):
  def enroll(id: String): Roster =
    val previous = counts.getOrElse(id, 0)
    val nextOrder = if previous == 0 then order :+ id else order
    Roster(nextOrder, counts.updated(id, previous + 1))

@main def rosterDemo(): Unit =
  val empty = Roster(Vector.empty, Map.empty)
  val first = List("C", "A").foldLeft(empty)((r, id) => r.enroll(id))
  val result = List("C", "B").foldLeft(first)((r, id) => r.enroll(id))
  assert(result.order == Vector("C", "A", "B"))
  assert(result.counts == Map("C" -> 2, "A" -> 1, "B" -> 1))
  assert(first.counts.get("C") == Some(1))
  assert(result.counts.get("D").isEmpty)
  println(result.order.mkString(","))
```

每次报名只会增加计数，故已有成员的值总是正数。如果系统允许清零后仍保留报名资格，条件应按 `counts.contains(id)` 判断。读取时，`get` 用 `Option` 区分存在和缺失，`getOrElse` 适合首次报名从零起步的情形。

## 根据操作选择集合

| 需求 | 结构 | 需要留意的操作 |
| --- | --- | --- |
| 后进先出 | `List` | `id :: stack` 在头部添加，`headOption` 安全查看栈顶 |
| 按位置读取 | `Vector` | 索引和末尾追加通常很快，避免在循环内对链表反复追加 |
| 按学号查找 | `Map` | 键负责定位，不能假设普通映射的遍历顺序等于提交顺序 |
| 只判断是否已报名 | `Set` | 不需要次数时，可用它代替计数映射 |

此实现存储量随不同学号数增长。不可变集合能共享未发生变动的部分，`first` 和 `result` 可以同时使用。若成员对象本身包含可变字段，还需要单独处理对象的历史状态。

## 练习

增加一个返回重复报名学号的函数，用 `order.filter` 配合 `counts` 查找，要求保留第一次出现的顺序。先试空输入，再试 `C、A、A、C`，后者应返回 `C、A`。

继续阅读[算法](./algorithms)，也可对照 [Groovy](../groovy/data-structures) 和 [Clojure](../clojure/data-structures)。操作复杂度见 [Scala 官方集合性能表](https://docs.scala-lang.org/overviews/collections-2.13/performance-characteristics.html)。
