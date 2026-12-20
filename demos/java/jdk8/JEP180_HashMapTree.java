import java.util.HashMap;
import java.util.Map;

public class JEP180_HashMapTree {
    // 不同的键刻意使用同一哈希值，触发当前 JDK 的冲突处理。
    static final class Key implements Comparable<Key> {
        final int id;
        Key(int id) { this.id = id; }
        public int hashCode() { return 1; }
        public boolean equals(Object other) { return other instanceof Key && id == ((Key) other).id; }
        public int compareTo(Key other) { return Integer.compare(id, other.id); }
    }

    public static void main(String[] args) {
        Map<Key, Integer> values = new HashMap<>(64);
        for (int i = 0; i < 32; i++) values.put(new Key(i), i);
        int sum = 0;
        for (int i = 0; i < 32; i++) sum += values.get(new Key(i));
        assert values.size() == 32 && sum == 496;
        System.out.println("Colliding keys: " + values.size());
        System.out.println("Lookup sum: " + sum);
        // 节点类型是具体实现的观测结果，Map 接口不保证此类型。
        System.out.println("Entry class: " + values.entrySet().iterator().next().getClass().getName());
    }
}
