use std::collections::BinaryHeap;

fn main() {
    println!("=== Rust BinaryHeap (Priority Queue) ===");
    let mut heap = BinaryHeap::new();
    heap.push(15);
    heap.push(50);
    heap.push(30);

    assert_eq!(heap.peek(), Some(&50));
    let mut order = Vec::new();
    while let Some(value) = heap.pop() {
        order.push(value);
    }
    assert_eq!(order, [50, 30, 15]);
    println!("Extracted: {:?}", order);
}
