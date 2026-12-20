using System;
using System.Collections.Generic;
using System.Linq;

public class HeapDemo
{
    public static void Main()
    {
        Console.WriteLine("=== C# PriorityQueue<TElement, TPriority> ===");
        var pq = new PriorityQueue<string, int>();
        pq.Enqueue("Low Priority", 30);
        pq.Enqueue("High Priority", 10);
        pq.Enqueue("Medium Priority", 20);

        var order = new List<string>();
        while (pq.TryDequeue(out var item, out _)) order.Add(item);
        string[] expected = ["High Priority", "Medium Priority", "Low Priority"];
        if (!order.SequenceEqual(expected)) throw new Exception("PriorityQueue failed");
        Console.WriteLine("Dequeued: " + string.Join(", ", order));
    }
}
