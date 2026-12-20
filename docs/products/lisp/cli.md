# Lisp 家族编译与运行

用四种方言处理同一组数据。输入为 `2、3、4`，筛出偶数并求平方和，预期得到 `20`。下面的命令采用 POSIX Shell 引号规则，均可在当前练习目录按所选方言单独执行。

## Common Lisp 与 SBCL

将代码保存到 `scores.lisp`。`loop` 按列表顺序处理元素，`format` 的 `~D` 按十进制打印数字，`~%` 输出换行。

```lisp
(defun even-squares (xs)
  (loop for x in xs when (evenp x) sum (* x x)))

(assert (= 0 (even-squares '())))
(format t "~D~%" (even-squares '(2 3 4)))
```

```bash
sbcl --script scores.lisp
sbcl --noinform --non-interactive --eval '(compile-file "scores.lisp")'
```

第一条直接执行文件内的顶层表达式。第二条编译文件，生成依赖当前实现的编译产物。不要把编译成功当成断言已经执行。要在交互环境里调试，启动 `sbcl`，输入 `(load "scores.lisp")` 后再试 `(even-squares '(1 5))`。

## Scheme 与 Guile

保存为 `scores.scm`。命名 `let` 让每一步带着剩余输入和当前累计值继续执行，空列表直接返回累计值。

```scheme
(display
 (let loop ((xs '(2 3 4)) (total 0))
   (if (null? xs)
       total
       (let ((x (car xs)))
         (loop (cdr xs) (if (even? x) (+ total (* x x)) total))))))
(newline)
```

```bash
guile -s scores.scm
guile -c '(display (+ 4 16)) (newline)'
```

`-s` 接脚本路径，`-c` 接表达式。Guile 可能在首次运行时自动编译并向标准错误输出提示，核对计算结果时应把这部分和标准输出分开。

## Clojure 与 JVM

保存为 `scores.clj`，在已经具备依赖的目录执行。命令行应用从 `-M` 进入 `clojure.main`，不要把整个 Shell 命令粘进 REPL。

```clojure
(println (->> [2 3 4] (filter even?) (map #(* % %)) (reduce + 0)))
```

```bash
clojure -M scores.clj
```

## Racket

保存为 `scores.rkt`。第一行的 `#lang` 决定模块使用的语言，`#:when` 只让偶数进入求和步骤。

```racket
#lang racket
(displayln (for/sum ([x '(2 3 4)] #:when (even? x)) (* x x)))
```

```bash
racket scores.rkt
```

## 练习与排错

将输入改成只有奇数的列表，四个程序的预期结果均为 0。再加入 `-2`，预期变为 4。若脚本启动就报语法错误，先按[安装与切换](./install)核对实现。找不到模块时检查[依赖与包管理](./package)中的搜索路径。只有加载成功后，才需要排查过滤条件和初值。

官方参考有 [SBCL 手册](https://www.sbcl.org/manual/index.html)、[GNU Guile 手册](https://www.gnu.org/software/guile/manual/guile.pdf)、[Clojure CLI](https://clojure.org/reference/clojure_cli) 和 [Racket 命令行](https://docs.racket-lang.org/guide/racket.html)。

资料核对日期：2026-12-20。
