# Lisp 家族依赖与包管理

假设要把“只统计偶数的平方和”从脚本中抽成一个库。Common Lisp 的 `defpackage` 可以限制公开哪些符号，但只写它不会告诉构建工具源码位于哪里，也不会从仓库取回外部代码。先分清命名空间、构建单元和分发工具，再选择项目布局。

## 按方言选择工具

| 方言 | 源码中的边界 | 依赖或构建入口 | 分发与查找 |
| --- | --- | --- | --- |
| Common Lisp | `defpackage` 与导出符号 | ASDF 的 `.asd` 系统 | 本地源码注册表或 Quicklisp 的发行快照 |
| Guile Scheme | `define-module` | 模块名和源码目录 | `-L`、`GUILE_LOAD_PATH` 与系统软件包 |
| Clojure | `ns` 和 `:require` | `deps.edn` | JVM 类路径、Maven 坐标或 Git 修订 |
| Racket | `#lang`、`provide` 与 `require` | 包目录和 `info.rkt` | `raco pkg`、包目录服务和本地路径 |

同一个仓库可以包含多个系统，单个系统也可以定义多个命名空间。排查缺包时先读出报错中的对象名，例如“找不到系统”和“符号未导出”需要检查不同的文件。

## 在本地建立一个 ASDF 系统

新建空目录，保存以下三个文件。这个练习仅依赖 SBCL 已附带的 ASDF，不需要先配置外部包源。

第一份 `score-kit.asd` 给系统命名，声明由哪个文件提供实现。`:file` 后的名称省略 `.lisp` 后缀，路径相对于系统定义文件解析。

```lisp
(asdf:defsystem "score-kit"
  :description "Even-square totals"
  :version "1.0.0"
  :components ((:file "scores")))
```

第二份 `scores.lisp` 只公开一个函数。库加载时不打印示例结果，方便脚本和其他程序分别调用。

```lisp
(defpackage #:score-kit
  (:use #:cl)
  (:export #:even-squares))
(in-package #:score-kit)

(defun even-squares (xs)
  (loop for x in xs when (evenp x) sum (* x x)))
```

第三份 `check.lisp` 负责加载定义、构建系统并核对结果。`truename` 把本地文件解析为实际路径。检查脚本应在这三个文件所在目录执行。

```lisp
(require :asdf)
(asdf:load-asd (truename "score-kit.asd"))
(asdf:load-system "score-kit")
(assert (= 20 (score-kit:even-squares '(2 3 4))))
(assert (= 0 (score-kit:even-squares '())))
(format t "checks passed~%")
```

```bash
sbcl --script check.lisp
```

如果删除 `:export`，从包外用单冒号读取符号时就会暴露接口问题。若修改了 `:components` 却没改文件名，ASDF 会在找到函数之前报告文件问题。两种错误都不应该通过反复安装依赖来解决。

## 引入第三方库

ASDF 的优点是能声明系统之间的依赖关系并决定编译和加载顺序。它的限制是系统定义本身无法确保另一台机器具备相同来源的外部库。项目增加外部系统时，在 `defsystem` 中添加相应的 `:depends-on`，同时记录系统从哪里获取。

已经配置 Quicklisp 的环境可先查看发行信息，再决定是否从该发行快照加载外部系统。在已初始化 Quicklisp 的 REPL 中核对发行名称和版本。

```lisp
(mapcar (lambda (dist)
          (list (ql-dist:name dist) (ql-dist:version dist)))
        (ql-dist:all-dists))
```

Quicklisp 的优势在于按发行快照组织一批库，`ql:quickload` 还能取得所需依赖。限制是本地项目可能覆盖同名系统，首次加载也可能联网。要重现构建，应同时核对发行快照、本地覆盖目录和实际选中的源码路径。`sbcl --script` 通常跳过个人初始化文件，交互会话里可访问的 `ql` 包在脚本中未必已载入。

## 其他方言如何定位库

- Guile 的模块 `(course scores)` 通常对应 `course/scores.scm`。若文件是 `src/course/scores.scm`，可用 `guile -L src -s main.scm` 指定搜索根目录。把根目录误写成 `src/course` 会额外拼接一层路径。
- Clojure 的 `deps.edn` 可用 `:paths ["src"]` 指定源码目录。`clojure -Spath` 显示实际类路径，`clojure -Stree` 检查解析后的依赖树。版本冲突和别名配置详见 [Clojure 依赖页](../clojure/package)。
- Racket 可以用 `raco pkg show` 查看已装包。包名与 `require` 使用的模块路径未必一一对应。遇到机器间差异，检查包安装的作用域、Racket 版本及集合路径。

## 锁定、缓存与维护

建议对每个项目记录实现版本、依赖快照、来源和完整性校验值。使用 Git 依赖时保存具体提交号。构建缓存可节省重复编译的时间，但不同实现、CPU 架构或构建参数产生的编译文件不宜混用。遇到升级后无法加载的旧缓存时，先确认源码位置，再只对受影响的系统重新构建。

依赖更新时要核对直接与传递依赖的漏洞公告、维护状态及许可证。编译宏、系统定义和安装脚本可能执行代码，接入外部来源前要审阅这些文件。校验摘要只能确认取到的内容与给定记录相同。

练习将 `even-squares` 拆成两个源文件，先定义筛选函数，再在统计函数中调用。用 `:depends-on` 在组件之间注明依赖，验证从全新进程启动时仍能加载。

相关参考有 [ASDF 官方手册](https://asdf.common-lisp.dev/asdf.html)、[Quicklisp](https://www.quicklisp.org/beta/)、[Guile 手册](https://www.gnu.org/software/guile/manual/guile.pdf)、[Racket 包命令](https://docs.racket-lang.org/pkg/cmdline.html)和[包管理对比](../../matrix/package-management)。

资料核对日期：2026-12-20。
