# Groovy 算法

一次导入成绩后，需要按不同分数线反复统计人数。成绩允许重复，也要保留原始导入顺序供核对。先按原始顺序保存输入，再对副本排序。

## 在排序副本中定位第一条达标记录

将下列脚本保存为 `Threshold.groovy`，执行 `groovy Threshold.groovy`。`sort(false)` 在这里生成排好序的新列表。若去掉参数，排序可能修改原列表。

```groovy
int lowerBound(List<Integer> scores, int target) {
    int lo = 0
    int hi = scores.size()
    while (lo < hi) {
        int mid = lo + (hi - lo).intdiv(2)
        if (scores[mid] < target) {
            lo = mid + 1
        } else {
            hi = mid
        }
    }
    return lo
}

def imported = [75, 60, 55, 60, 90]
def sorted = imported.sort(false)
assert imported == [75, 60, 55, 60, 90]
assert sorted == [55, 60, 60, 75, 90]
assert lowerBound(sorted, 60) == 1
assert lowerBound(sorted, 61) == 3
assert lowerBound(sorted, 91) == 5
assert lowerBound([], 60) == 0
println sorted.size() - lowerBound(sorted, 60)
```

Groovy 的 `/` 运算可能得到小数，计算数组下标时用 `intdiv` 取整数商。先将区间长度折半，再加左端点计算中点，也避免直接相加两个大下标。

## 为什么相等时还要找左边

搜索区间为左闭右开的 `[lo, hi)`。小于 `lo` 的位置均未达标，从 `hi` 开始的位置均达标。第一次看到 60 时，中点下标为 2，但下标 1 也等于 60。把 `hi` 缩至 2，下一轮仍可检查更早的记录。最终返回 1，共 4 人达标。

若数据是数组列表，二分查询需要 `O(log n)` 时间与常数额外空间。建立排序副本另需 `O(n)` 空间，比较排序通常需要 `O(n log n)` 时间。对只能顺序读取的数据，单次统计直接计数更简单。

## 用独立实现核对边界

在同一个文件末尾追加下面的断言。用线性扫描作为核对，既覆盖重复值，也覆盖全部达标与无人达标。

```groovy
[0, 55, 60, 61, 90, 91].each { target ->
    int passing = sorted.size() - lowerBound(sorted, target)
    assert passing == imported.count { score -> score >= target }
}
```

练习把需求改成严格超过分数线。对 60 分，预期只剩 2 人。先改核对用的闭包，再推导二分比较条件。

可回看[数据结构](./data-structures)与[编译与运行](./cli)。方法与操作符详见 [Groovy 官方文档](https://docs.groovy-lang.org/latest/html/documentation/)。
