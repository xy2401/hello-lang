# Clojure 数据结构

一门课程收到四次报名，学号依次为 `"C" "A" "C" "B"`。要求保留第一次报名的顺序，还要能回答每人提交了几次。只用集合去重会丢掉顺序，只用向量则要反复查找。

## 用一个映射保存两个视角

用向量 `:order` 保存首次报名顺序，用映射 `:counts` 按学号计数。`reduce` 每次传给下一步一个新状态。保存为 `roster.clj`，按[命令行用法](./cli)执行 `clojure -M roster.clj`。

```clojure
(def empty-roster {:order [] :counts {}})

(defn enroll [{:keys [counts] :as roster} id]
  (let [counted (update-in roster [:counts id] (fnil inc 0))]
    (if (contains? counts id)
      counted
      (update counted :order conj id))))

(def first-two (reduce enroll empty-roster ["C" "A"]))
(def complete (reduce enroll first-two ["C" "B"]))

(assert (= ["C" "A" "B"] (:order complete)))
(assert (= {"C" 2 "A" 1 "B" 1} (:counts complete)))
(assert (= 1 (get-in first-two [:counts "C"])))
(println (:order complete))
```

第三次报名时，`counts` 已含 `"C"`，所以只更新计数。判断用更新前的映射，如果查 `counted`，新学号也会被当作重复。`fnil` 为缺少的计数提供初值 0。

最后一条断言展示持久化集合的用途。即使后面又有人报名，先前的状态仍可直接用于审计。新版本会与旧版本共享未改动的结构，应用仍应控制保留多少历史版本。

## 向量、列表与集合的三个易错点

```clojure
(assert (= ["A" "B"] (conj ["A"] "B")))
(assert (= '("B" "A") (conj '("A") "B")))
(assert (contains? #{"A" "B"} "A"))
(assert (contains? ["A" "B"] 0))
```

- `conj` 在向量末尾追加，在列表开头插入。需要栈时，对向量配合 `peek`、`pop` 操作尾部，弹出前检查是否为空。
- `contains?` 对向量检查索引，对映射检查键，对集合检查成员。要保留顺序又要判断成员，可以将向量与集合配对使用。
- 这里已有计数映射，可直接查键。每次扫描已报名向量，最坏会做平方级比较。按学号查哈希映射能避免反复扫描，额外保留的数据规模随不同学号数增长。

## 练习

把输入改成空向量和 `["A" "A" "A"]`，预期分别得到空名单和只有一个成员、计数为 3 的名单。再按首次报名顺序找出所有重复提交者，提示用 `filterv` 遍历 `:order` 并查 `:counts`。

继续阅读[算法](./algorithms)，比较[Groovy](../groovy/data-structures) 和 [Scala](../scala/data-structures) 的名单实现。集合操作语义见 [Clojure 官方数据结构参考](https://clojure.org/reference/data_structures)。
