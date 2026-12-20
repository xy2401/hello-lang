#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

// The capture target is little-endian Linux with IEEE 754 binary32 floats.
typedef struct { uint32_t key, year; float v[2048]; } Movie;
typedef struct { uint32_t key; double score; } Match;
_Static_assert(sizeof(Movie) == 8200, "Unexpected record layout");

static int compare(const void *lhs, const void *rhs) {
    const Match *a = lhs, *b = rhs;
    if (a->score != b->score) return a->score < b->score ? 1 : -1;
    return (a->key > b->key) - (a->key < b->key);
}

int main(void) {
    FILE *f = fopen("/dataset/movies.f32", "rb");
    Movie seed, row;
    if (!f || fseek(f, 0, SEEK_END)) return 1;
    long bytes = ftell(f);
    if (bytes <= 0 || bytes % sizeof(Movie)) return 2;
    rewind(f);
    size_t rows = bytes / sizeof(Movie), used = 0;
    Match *best = calloc(rows + 1, sizeof *best);
    if (!best || fread(&seed, sizeof seed, 1, f) != 1) return 3;
    for (size_t n = 1; n < rows; n++) {
        if (fread(&row, sizeof row, 1, f) != 1 || !row.key || row.key > rows) return 4;
        if (row.key == seed.key) continue;
        double dot = 0, xx = 0, yy = 0;
        for (size_t j = 0; j < 2048; j++) {
            double x = seed.v[j], y = row.v[j];
            dot += x*y; xx += x*x; yy += y*y;
        }
        if (!(xx > 0 && yy > 0)) return 5;
        double score = (1 + dot / sqrt(xx * yy)) / 2;
        if (!isfinite(score)) return 6;
        Match *hit = &best[row.key];
        if (!hit->key || score > hit->score) *hit = (Match){row.key, score};
    }
    fclose(f);
    for (size_t key = 1; key <= rows; key++)
        if (best[key].key) best[used++] = best[key];
    qsort(best, used, sizeof *best, compare);
    printf("%zu %zu\n", rows, used + 1);
    for (size_t i = 0; i < used && i < 5; i++)
        printf("%u %.9f\n", best[i].key, best[i].score);
    free(best);
}
