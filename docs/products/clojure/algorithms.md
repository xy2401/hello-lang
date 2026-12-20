# Clojure 算法

成绩按升序为 `[55 60 60 75 90]`，及格线是 60。若二分查找碰到任意一个 60 就返回，可能漏算前一个人。需要找到**第一个大于等于阈值的位置**，即下界。

## 用 loop 和 recur 收缩区间

输入须为已排序向量。保存为 `threshold.clj`，执行 `clojure -M threshold.clj`。`lo` 包含在搜索区间内，`hi` 排除在外，初始右端取向量长度。

```clojure
(defn lower-bound [scores target]
  (loop [lo 0 hi (count scores)]
    (if (= lo hi)
      lo
      (let [mid (+ lo (quot (- hi lo) 2))]
        (if (< (nth scores mid) target)
          (recur (inc mid) hi)
          (recur lo mid))))))

(def scores [55 60 60 75 90])
(assert (= 1 (lower-bound scores 60)))
(assert (= 3 (lower-bound scores 61)))
(assert (= 5 (lower-bound scores 91)))
(assert (zero? (lower-bound [] 60)))
(println (- (count scores) (lower-bound scores 60)))
```

`recur` 位于尾部，直接带着新的边界回到 `loop`。当中间值太小时，连同它左边的元素都可排除。否则中间位置仍可能就是答案，因此把右边界移到 `mid`。边界重合时，即使向量为空也不会读取越界下标。

| 进入时的区间 | 中间值 | 剩余区间 |
| --- | --- | --- |
| `[0,5)` | 60 | `[0,2)` |
| `[0,2)` | 60 | `[0,1)` |
| `[0,1)` | 55 | `[1,1)` |

答案是 1，及格人数为 5 − 1 = 4。若下界恰好等于长度，说明没有符合要求的记录。

## 一次统计与多次查询

如果只有一次查询，而且数据没有排序，可以直接扫描。

```clojure
(defn count-passing [xs limit]
  (transduce (filter #(>= % limit)) (completing (fn [n _] (inc n))) 0 xs))

(assert (= 4 (count-passing [75 60 55 60 90] 60)))
```

一次扫描需要线性时间。反复查询时可先用 `(vec (sort xs))` 生成向量。二分每次只比较约 `log₂ n` 次，循环状态只保留两个边界。向量的索引访问经过浅层树，若改用链表或惰性序列，`nth` 需要逐个前进，会失去快速定位的优势。

## 练习

把比较条件从 `<` 改成 `<=`，得到第一个严格大于阈值的位置。上下界相减能算出恰好 60 分的人数，本例应为 2。再试所有成绩相同的情形。

相关章节有[数据结构](./data-structures)和[编译与运行](./cli)。控制流规则见 [Clojure 官方特殊形式参考](https://clojure.org/reference/special_forms)。
