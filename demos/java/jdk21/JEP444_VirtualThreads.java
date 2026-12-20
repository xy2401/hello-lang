import java.util.ArrayList;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class JEP444_VirtualThreads {
    public static void main(String[] args) throws Exception {
        var results = new ArrayList<Future<Integer>>();
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 1; i <= 1000; i++) {
                int value = i;
                results.add(executor.submit(() -> {
                    if (!Thread.currentThread().isVirtual()) throw new IllegalStateException("Platform thread");
                    return value;
                }));
            }
            // get() 会传播任务内的异常，不能只统计提交成功的任务。
            long sum = 0;
            for (var result : results) sum += result.get();
            assert results.size() == 1000 && sum == 500500;
            System.out.println("Completed virtual tasks: " + results.size());
            System.out.println("Sum: " + sum);
        }
    }
}
