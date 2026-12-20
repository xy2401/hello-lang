using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
using var input = new BinaryReader(File.OpenRead("/dataset/movies.f32"));
var query = new double[2048];
var best = new Dictionary<uint, double>();
uint seed = 0;
int count = 0;
while (input.BaseStream.Position < input.BaseStream.Length)
{
    var key = input.ReadUInt32();
    _ = input.ReadUInt32(); // year
    if (++count == 1)
    {
        seed = key;
        for (int j = 0; j < query.Length; j++) query[j] = input.ReadSingle();
        continue;
    }
    double dot = 0, xx = 0, yy = 0;
    foreach (double x in query)
    {
        double y = input.ReadSingle();
        dot += x * y;
        xx += x * x;
        yy += y * y;
    }
    if (key == seed) continue;
    double score = (1 + dot / Math.Sqrt(xx * yy)) / 2;
    if (!double.IsFinite(score)) throw new InvalidDataException("Invalid vector");
    best[key] = Math.Max(score, best.GetValueOrDefault(key, -1));
}
Console.WriteLine($"{count} {best.Count + 1}");
foreach (var hit in best.OrderByDescending(x => x.Value).ThenBy(x => x.Key).Take(5))
    Console.WriteLine($"{hit.Key} {hit.Value:F9}");
