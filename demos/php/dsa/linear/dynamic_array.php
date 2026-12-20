<?php
echo "=== PHP Dynamic Arrays & SplDoublyLinkedList ===\n";
$arr = [10, 20];
$arr[] = 30;
if ($arr !== [10, 20, 30]) throw new RuntimeException("Unexpected array values");

$dll = new SplDoublyLinkedList();
$dll->push("tail");
$dll->unshift("head");
$items = iterator_to_array($dll, false);
if ($items !== ["head", "tail"]) throw new RuntimeException("Unexpected list order");

echo "Array: " . implode(", ", $arr) . "\n";
echo "List: " . implode(", ", $items) . "\n";
