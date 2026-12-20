public class HeapDemo {
    public static void main(String[] args) {
        System.out.println("=== Java PriorityQueue (Min Heap) ===");
        java.util.PriorityQueue<Integer> minHeap = new java.util.PriorityQueue<>();
        minHeap.offer(50);
        minHeap.offer(15);
        minHeap.offer(30);

        if (minHeap.peek() != 15) throw new RuntimeException("Heap peek failed");
        var extracted = new java.util.ArrayList<Integer>();
        while (!minHeap.isEmpty()) extracted.add(minHeap.remove());
        if (!extracted.equals(java.util.List.of(15, 30, 50))) throw new IllegalStateException("Heap order");
        System.out.println("Extracted: " + extracted);
    }
}
