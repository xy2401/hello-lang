import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

public class MovieVectors {
    public static void main(String[] args) throws Exception {
        var data = ByteBuffer.wrap(Files.readAllBytes(Path.of("/dataset/movies.f32")))
            .order(ByteOrder.LITTLE_ENDIAN);
        int rows = 0, seed = 0;
        double[] query = new double[2048];
        var best = new HashMap<Integer, Double>();
        while (data.hasRemaining()) {
            int key = data.getInt();
            data.getInt(); // year
            if (++rows == 1) {
                seed = key;
                for (int j = 0; j < query.length; ++j) query[j] = data.getFloat();
                continue;
            }
            double dot = 0, xx = 0, yy = 0;
            for (double x : query) {
                double y = data.getFloat();
                dot += x * y;
                xx += x * x;
                yy += y * y;
            }
            if (key == seed) continue;
            double score = (1 + dot / Math.sqrt(xx * yy)) / 2;
            if (!Double.isFinite(score)) throw new IllegalArgumentException("Invalid vector");
            best.merge(key, score, Math::max);
        }
        System.out.println(rows + " " + (best.size() + 1));
        best.entrySet().stream()
            .sorted(Map.Entry.<Integer, Double>comparingByValue().reversed()
                .thenComparing(Map.Entry.comparingByKey()))
            .limit(5)
            .forEach(e -> System.out.printf(Locale.ROOT, "%d %.9f%n", e.getKey(), e.getValue()));
    }
}
