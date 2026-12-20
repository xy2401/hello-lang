use std::{collections::HashMap, fs};

fn main() -> std::io::Result<()> {
    let bytes = fs::read("/dataset/movies.f32")?;
    let mut rows = bytes.chunks_exact(8 + 4 * 2048);
    assert!(rows.remainder().is_empty());
    let count = rows.len();
    let key = |row: &[u8]| u32::from_le_bytes(row[..4].try_into().unwrap());
    let value = |b: &[u8]| f32::from_le_bytes(b.try_into().unwrap()) as f64;
    let query = rows.next().expect("missing query");
    let q: Vec<_> = query[8..].chunks_exact(4).map(value).collect();
    let mut best = HashMap::new();
    for row in rows {
        if key(row) == key(query) { continue; }
        let (mut dot, mut xx, mut yy) = (0.0, 0.0, 0.0);
        for (&x, y) in q.iter().zip(row[8..].chunks_exact(4).map(value)) {
            dot += x * y;
            xx += x * x;
            yy += y * y;
        }
        let score = (1.0 + dot / (xx * yy).sqrt()) / 2.0;
        assert!(score.is_finite());
        best.entry(key(row)).and_modify(|s: &mut f64| *s = s.max(score)).or_insert(score);
    }
    println!("{} {}", count, best.len() + 1);
    let mut hits: Vec<_> = best.into_iter().collect();
    hits.sort_unstable_by(|a, b| b.1.total_cmp(&a.1).then(a.0.cmp(&b.0)));
    for (id, s) in hits.iter().take(5) { println!("{id} {s:.9}"); }
    Ok(())
}
