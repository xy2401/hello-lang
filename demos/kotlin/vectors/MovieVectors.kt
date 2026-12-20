import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.Locale
import kotlin.math.sqrt

fun main() {
    val bytes = File("/dataset/movies.f32").readBytes()
    val data = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
    val seed = data.int
    data.getInt() // year
    val q = FloatArray(2048) { data.float }
    val best = mutableMapOf<Int, Double>()
    var count = 1
    while (data.hasRemaining()) {
        val id = data.int
        data.getInt()
        count++
        var dot = 0.0
        var xx = 0.0
        var yy = 0.0
        for (v in q) {
            val x = v.toDouble()
            val y = data.float.toDouble()
            dot += x * y
            xx += x * x
            yy += y * y
        }
        if (id == seed) continue
        val score = (1 + dot / sqrt(xx * yy)) / 2
        require(score.isFinite())
        best[id] = maxOf(score, best[id] ?: -1.0)
    }
    println("$count ${best.size + 1}")
    best.entries.sortedWith(compareByDescending<Map.Entry<Int, Double>> { it.value }
        .thenBy { it.key }).take(5).forEach { (key, score) ->
        println("%d %.9f".format(Locale.ROOT, key, score))
    }
}
