import heapq

def main():
    print("=== Python heapq Priority Queue ===")
    heap: list[int] = []
    heapq.heappush(heap, 50)
    heapq.heappush(heap, 15)
    heapq.heappush(heap, 30)

    assert heap[0] == 15
    order = [heapq.heappop(heap) for _ in range(len(heap))]
    assert order == [15, 30, 50] and not heap
    print("Extracted:", order)


if __name__ == "__main__":
    main()
