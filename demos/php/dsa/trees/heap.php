<?php
echo "=== PHP SplPriorityQueue (Max Heap) ===\n";
$pq = new SplPriorityQueue();
$pq->insert("Task Low", 10);
$pq->insert("Task High", 50);
$pq->insert("Task Mid", 30);

$order = [];
while (!$pq->isEmpty()) $order[] = $pq->extract();
if ($order !== ["Task High", "Task Mid", "Task Low"]) {
    throw new RuntimeException("Unexpected priority order");
}
echo "Extracted: " . implode(", ", $order) . "\n";
