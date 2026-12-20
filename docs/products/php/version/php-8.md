# PHP 8.3

> **参考官方文档**: [PHP 8.3 Official Release Notes](https://www.php.net/releases/8.3/en.php)  
> PHP 8.x 引入了 **JIT 编译器**、**Typed Class Constants（类型化常量）**、**`readonly` 类与属性**、**`enum` 枚举** 和 **`match` 表达式**。

---

## 🐳 容器运行环境 (Runtime Environment)

在 WSL 的 Rootless Podman 中运行 `php -v`，下方记录给出容器的实际版本。

<DockerOutput
  image="php:8.3-alpine"
  sourceFile="demos/php/env"
/>

---

## 1. 🔀 `match` 表达式与 `enum` 枚举
`ServerStatus` 定义两个枚举分支，`match` 根据当前用户的状态选择消息。

---

## 2. 🛡️ `readonly` 只读属性与只读类 (PHP 8.1 / 8.2)
`UserProfile` 是只读类，使用命名参数构造。下方程序输出用户名、ID、枚举值及匹配结果。

<<< ../../../../demos/php/php8_demo.php

<DockerOutput
  image="php:8.3-alpine"
  sourceFile="demos/php/php8_demo.php"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2020 年 11 月
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** PHP 引擎、SAPI、扩展 ABI 与 Composer 平台约束

**迁移影响：** 先运行兼容性扫描并处理错误级别、类型系统、已删除函数和扩展变化，再分别验证 CLI、FPM/Web SAPI、Composer 锁文件和生产配置。

## 版本确认

```bash
php --version
php --modules
```

资料核对日期：2026-08-27。
