import groovy.transform.CompileStatic
import java.nio.ByteBuffer
import java.nio.ByteOrder

@CompileStatic
def rank(File file) {
    ByteBuffer data = ByteBuffer.wrap(file.bytes).order(ByteOrder.LITTLE_ENDIAN)
    int seed = data.getInt()
    data.getInt()
    double[] q = new double[2048]
    for (int i = 0; i < q.length; ++i) q[i] = data.getFloat()
    Map<Integer, Double> best = [:]
    int count = 1
    while (data.hasRemaining()) {
        int id = data.getInt()
        data.getInt()
        count++
        double dot = 0d, xx = 0d, yy = 0d
        for (int i = 0; i < q.length; ++i) {
            double x = q[i], y = data.getFloat()
            dot += x * y
            xx += x * x
            yy += y * y
        }
        if (id == seed) continue
        double score = (1d + dot / Math.sqrt(xx * yy)) / 2d
        assert Double.isFinite(score)
        best[id] = Math.max(score, best.getOrDefault(id, -1d))
    }
    println "$count ${best.size() + 1}"
    best.keySet().toList().sort { Integer a, Integer b ->
        (best[b] <=> best[a]) ?: (a <=> b)
    }.take(5).each { Integer id ->
        println String.format(Locale.ROOT, "%d %.9f", id, best[id])
    }
}
rank(new File('/dataset/movies.f32'))
