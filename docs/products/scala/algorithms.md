# Scala 算法

将 `55、60、60、75、90` 按升序保存。给定分数线，如何找到第一位达到分数线的学员？当 60 重复出现时，任意命中一个下标不足以计算达标人数。

## 使用 IndexedSeq 和尾递归

按下标访问是二分查找的基本操作。函数参数使用 `IndexedSeq[Int]`，传入向量。下面是一个完整的 Scala 3 文件，可保存为 `Threshold.scala` 后按[编译与运行](./cli)一节启动 `thresholdDemo`。

```scala
import scala.annotation.tailrec

def lowerBound(scores: IndexedSeq[Int], target: Int): Int =
  @tailrec
  def search(lo: Int, hi: Int): Int =
    if lo == hi then lo
    else
      val mid = lo + (hi - lo) / 2
      if scores(mid) < target then search(mid + 1, hi)
      else search(lo, mid)

  search(0, scores.length)

@main def thresholdDemo(): Unit =
  val input = Vector(75, 60, 55, 60, 90)
  val scores = input.sorted
  assert(lowerBound(scores, 60) == 1)
  assert(lowerBound(scores, 61) == 3)
  assert(lowerBound(scores, 91) == scores.length)
  assert(lowerBound(Vector.empty, 60) == 0)
  for target <- Vector(55, 60, 61, 90, 91) do
    val passing = scores.length - lowerBound(scores, target)
    assert(passing == input.count(_ >= target))
  println(scores.length - lowerBound(scores, 60))
```

`@tailrec` 要求编译器检查递归调用是否能改写成循环。递归分支直接返回下一次搜索的结果，额外栈空间保持常数级。将递归调用改成 `1 + search(...)` 后再编译，观察注解如何捕捉不再处于尾部的调用。

## 边界为什么落在第一个 60

左闭右开区间从 `[0,5)` 开始。中间元素 60 已达标，所以保留下标 2 作为候选右边界，继续搜索 `[0,2)`。再遇到 60，边界变为 1。最后发现下标 0 的 55 太小，搜索在 1 结束，达标人数是 4。

二分共需 `O(log n)` 次比较。若输入为链表，反复按位置访问会增加开销。一次查询可直接用 `count` 扫描。多次查询则可先排序并转换为向量，重复使用同一份有序输入。

## 练习

要求同时报告第一名达标者的成绩时，下界恰好等于长度的情况必须单独处理。试用 `scores.lift(lowerBound(scores, target))` 返回 `Option[Int]`，分别检查阈值 60、91 和空输入。

相关章节有[数据结构](./data-structures)和[基础语法](./basic)。参考 [Scala 官方集合性能表](https://docs.scala-lang.org/overviews/collections-2.13/performance-characteristics.html)。
