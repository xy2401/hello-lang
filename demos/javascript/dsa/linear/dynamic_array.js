import assert from 'node:assert/strict';

console.log("=== JavaScript Array & Deque Demo ===");
const arr = [10, 20];
arr.push(30);
assert.ok(arr.length === 3, "Length assertion failed");
assert.ok(arr[1] === 20, "Index assertion failed");
assert.ok(arr.pop() === 30, "Pop assertion failed");

const deque = ["center"];
deque.unshift("front");
deque.push("back");
assert.ok(deque[0] === "front" && deque[2] === "back", "Deque assertion failed");

console.log("Array:", JSON.stringify(arr));
console.log("Deque:", JSON.stringify(deque));
