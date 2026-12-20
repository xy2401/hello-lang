package main

import (
	"fmt"
	"slices"
)

type Number interface {
	int | int64 | float64
}

func Sum[T Number](numbers []T) T {
	var total T
	for _, n := range numbers {
		total += n
	}
	return total
}

func Keys[K comparable, V any](values map[K]V) []K {
	keys := make([]K, 0, len(values))
	for key := range values {
		keys = append(keys, key)
	}
	return keys
}

func main() {
	fmt.Println("Go 1.18+ Generics Demo:")
	ints := []int{10, 20, 30}
	floats := []float64{1.5, 3.14, 5.35}

	fmt.Printf("Sum Ints: %d\n", Sum(ints))
	fmt.Printf("Sum Floats: %.2f\n", Sum(floats))
	keys := Keys(map[string]int{"go": 1, "rust": 2, "java": 3})
	slices.Sort(keys)
	fmt.Println("Generic Map Keys:", keys)
}
