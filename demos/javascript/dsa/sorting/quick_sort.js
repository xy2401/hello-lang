import assert from 'node:assert/strict';

function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter(x => x < pivot);
  const middle = arr.filter(x => x === pivot);
  const right = arr.filter(x => x > pivot);
  return [...quickSort(left), ...middle, ...quickSort(right)];
}

console.log("=== JavaScript QuickSort ===");
const data = [64, 25, 12, 22, 11];
const sorted = quickSort(data);
assert.deepEqual(sorted, [11, 12, 22, 25, 64]);
console.log("Sorted:", JSON.stringify(sorted));
