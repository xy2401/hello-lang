package main

import (
	"fmt"
	"slices"
)

func main() {
	values := []string{"a", "b", "c"}
	var readers []func() string
	for _, value := range values {
		readers = append(readers, func() string { return value })
	}

	// 循环结束后再调用闭包，观察每次迭代捕获的值。
	var captured []string
	for _, read := range readers {
		captured = append(captured, read())
	}
	if !slices.Equal(captured, values) {
		panic("unexpected captured values")
	}
	fmt.Println("Captured values:", captured)

	var indices []int
	for i := range 5 {
		indices = append(indices, i)
	}
	fmt.Println("Range over 5:", indices)
}
