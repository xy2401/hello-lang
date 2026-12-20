<?php
declare(strict_types=1);
$stream = fopen('/dataset/movies.f32', 'rb');
$width = 2048;
$size = 8 + 4 * $width;
$best = [];
$count = 0;
while (($bytes = fread($stream, $size)) !== '') {
    if ($bytes === false || strlen($bytes) !== $size) {
        throw new RuntimeException('Truncated record');
    }
    ['key' => $key] = unpack('Vkey/Vyear', $bytes);
    $values = unpack('g*', $bytes, 8); // Indexing starts at 1.
    if (++$count === 1) {
        $query = $values;
        $seed = $key;
        continue;
    }
    if ($key === $seed) continue;
    $xy = $xx = $yy = 0.0;
    foreach ($values as $i => $b) {
        $a = $query[$i];
        $xy += $a * $b;
        $xx += $a * $a;
        $yy += $b * $b;
    }
    $score = (1 + $xy / sqrt($xx * $yy)) / 2;
    if (!is_finite($score)) throw new RuntimeException('Invalid vector');
    $best[$key] = max($best[$key] ?? -1, $score);
}
fclose($stream);
uksort($best, fn($a, $b) => ($best[$b] <=> $best[$a]) ?: ($a <=> $b));
printf("%d %d\n", $count, count($best) + 1);
foreach (array_slice($best, 0, 5, true) as $key => $score) {
    printf("%d %.9f\n", $key, $score);
}
