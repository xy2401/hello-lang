# C++23：expected、print 与标准库改进

> **参考官方标准**: [ISO/IEC 14882:2023 C++23 Standard](https://en.cppreference.com/w/cpp/23)  
> C++23 引入了 **`std::expected` 错误处理容器**、**`std::print` 格式化输出** 和 **`deducing this` 显式对象参数**。

---

## 🐳 容器运行环境 (Runtime Environment)

在 WSL 的 Rootless Podman 中运行 `gcc --version`，下方记录给出容器的实际版本。

<DockerOutput
  image="gcc:14"
  sourceFile="demos/cpp/gcc14_env"
/>

---

## 1. 🛡️ `std::expected` 函数式错误处理
`std::from_chars` 解析输入，`std::expected` 携带数值或错误原因。`42.5` 能完整解析，`42px` 还剩下未消费的字符。程序检查两个分支，再用 `std::println` 输出结果。

<<< ../../../../demos/cpp/cpp23_demo.cpp

<DockerOutput
  image="gcc:14"
  sourceFile="demos/cpp/cpp23_demo.cpp"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2023 年
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** 编译器对目标 ISO C/C++ 标准及所用标准库的实现支持

**迁移影响：** 升级构建标准前，必须在全部目标编译器上开启对应 `-std=` 选项，处理被收紧或删除的语法、标准库差异和 ABI 边界，并保留旧工具链回归构建。

## 版本确认

```bash
gcc --version
clang --version
```

资料核对日期：2026-08-27。
