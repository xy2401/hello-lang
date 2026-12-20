import java.lang.management.ManagementFactory;
import java.lang.management.MemoryPoolMXBean;
import java.lang.management.MemoryUsage;

public class JEP122_Metaspace {
    public static void main(String[] args) {
        MemoryPoolMXBean pool = ManagementFactory.getMemoryPoolMXBeans().stream()
                .filter(p -> p.getName().equals("Metaspace"))
                .findFirst().orElseThrow(() -> new IllegalStateException("Metaspace not found"));
        MemoryUsage usage = pool.getUsage();
        assert usage.getUsed() > 0 && usage.getUsed() <= usage.getCommitted();
        System.out.println("Memory pool: " + pool.getName());
        System.out.println("Used bytes: " + usage.getUsed());
        System.out.println("Committed bytes: " + usage.getCommitted());
        System.out.println("Max bytes: " + (usage.getMax() < 0 ? "undefined" : usage.getMax()));
    }
}
