from math import sqrt, isfinite
from struct import Struct

row = Struct('<II2048f')


def records(stream):
    while block := stream.read(row.size):
        key, year, *vector = row.unpack(block)
        yield key, year, vector


def score(x, y):
    dot = sum(a * b for a, b in zip(x, y, strict=True))
    norms = sqrt(sum(a * a for a in x) * sum(b * b for b in y))
    if not norms or not isfinite(norms):
        raise ValueError('invalid vector')
    return (1 + dot / norms) / 2


with open('/dataset/movies.f32', 'rb') as f:
    rows = records(f)
    seed, _, query = next(rows)
    best = {}
    count = 1
    for key, year, vector in rows:
        count += 1
        if key != seed:
            best[key] = max(best.get(key, -1), score(query, vector))

print(count, len(best) + 1)
for key in sorted(best, key=lambda k: (-best[k], k))[:5]:
    print(key, f'{best[key]:.9f}')
