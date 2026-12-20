import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.LongAdder;
import java.util.concurrent.locks.StampedLock;

public class JEP155_CompletableFuture {
    public static void main(String[] args) {
        LongAdder counter = new LongAdder();
        CompletableFuture<?>[] jobs = new CompletableFuture<?>[4];
        for (int i = 0; i < jobs.length; i++) {
            jobs[i] = CompletableFuture.runAsync(() -> {
                for (int j = 0; j < 1000; j++) counter.increment();
            });
        }
        long total = CompletableFuture.allOf(jobs).thenApply(done -> counter.sum()).join();
        StampedLock lock = new StampedLock();
        long stamp = lock.tryOptimisticRead();
        boolean before = lock.validate(stamp);
        long write = lock.writeLock();
        long snapshot;
        try {
            snapshot = total;
        } finally {
            lock.unlockWrite(write);
        }
        boolean after = lock.validate(stamp);
        assert snapshot == 4000 && before && !after;
        System.out.println("LongAdder sum: " + snapshot);
        System.out.println("Optimistic stamp valid before/after write: " + before + "/" + after);
    }
}
