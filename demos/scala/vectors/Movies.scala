import java.nio.{ByteBuffer, ByteOrder}
import java.nio.file.{Files, Path}
import java.util.Locale
import scala.collection.mutable

object Movies {
  def main(args: Array[String]): Unit = {
    val data = ByteBuffer.wrap(Files.readAllBytes(Path.of("/dataset/movies.f32")))
      .order(ByteOrder.LITTLE_ENDIAN)
    val seed = data.getInt()
    data.getInt()
    val q = Array.fill(2048)(data.getFloat().toDouble)
    val best = mutable.Map.empty[Int, Double]
    var count = 1
    while (data.hasRemaining) {
      val key = data.getInt()
      data.getInt()
      count += 1
      var xx, yy, xy = 0.0
      var i = 0
      while (i < q.length) {
        val x = q(i)
        val y = data.getFloat().toDouble
        xy += x * y
        xx += x * x
        yy += y * y
        i += 1
      }
      val score = (1 + xy / math.sqrt(xx * yy)) / 2
      require(score.isFinite)
      if (key != seed) best(key) = math.max(best.getOrElse(key, -1.0), score)
    }
    println(s"$count ${best.size + 1}")
    best.toList.sortBy { case (key, s) => (-s, key) }.take(5).foreach { case (key, s) =>
      println(String.format(Locale.ROOT, "%d %.9f", Int.box(key), Double.box(s)))
    }
  }
}
