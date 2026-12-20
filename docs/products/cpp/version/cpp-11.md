# C++11：类型推导、移动语义与 Lambda

> **参考官方标准**: [ISO/IEC 14882:2011 C++11 Standard](https://en.cppreference.com/w/cpp/11)  
> C++11 是现代 C++ (Modern C++) 的奠基之作，引入了 **`auto` 自动类型推导**、**Lambda 表达式**、**移动语义与右值引用 (`std::move`)** 以及 **智能指针 (`std::unique_ptr`, `std::shared_ptr`)**。

---

## 🐳 容器运行环境 (Runtime Environment)

在 WSL 的 Rootless Podman 中运行 `gcc --version`，下方记录给出容器的实际版本。

<DockerOutput
  image="gcc:13"
  sourceFile="demos/cpp/gcc13_env"
/>

---

## 1. ⚡ 自动类型推导与递归 Lambda
用 `std::function` 保存递归 Lambda，计算 5 的阶乘。再用范围 `for` 和 `auto` 依次访问向量中的元素。

<<< ../../../../demos/cpp/cpp11_demo.cpp

<DockerOutput
  image="gcc:13"
  sourceFile="demos/cpp/cpp11_demo.cpp"
/>

## 版本信息与迁移

- **发布时间 / 标准时间：** 2011 年
- **维护状态：** 截至 2026-08-27，以页面所链接的官方生命周期或规范状态为准
- **运行时或平台基线：** 编译器对目标 ISO C/C++ 标准及所用标准库的实现支持

**迁移影响：** 升级构建标准前，必须在全部目标编译器上开启对应 `-std=` 选项，处理被收紧或删除的语法、标准库差异和 ABI 边界，并保留旧工具链回归构建。

## 版本确认

```bash
gcc --version
clang --version
```

资料核对日期：2026-08-27。
