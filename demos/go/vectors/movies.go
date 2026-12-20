package main

import (
    "bufio"
    "encoding/binary"
    "fmt"
    "io"
    "math"
    "os"
    "sort"
)

type movie struct {
    Key, Year uint32
    Values [2048]float32
}

func main() {
    f, err := os.Open("/dataset/movies.f32")
    if err != nil { panic(err) }
    defer f.Close()
    reader := bufio.NewReader(f)
    var q, row movie
    if err := binary.Read(reader, binary.LittleEndian, &q); err != nil { panic(err) }
    count := 1
    best := make(map[uint32]float64)
    for {
        err := binary.Read(reader, binary.LittleEndian, &row)
        if err == io.EOF { break }
        if err != nil { panic(err) }
        count++
        if row.Key == q.Key { continue }
        var xx, yy, xy float64
        for i, v := range row.Values {
            x, y := float64(q.Values[i]), float64(v)
            xx += x*x
            yy += y*y
            xy += x*y
        }
        s := (1 + xy/math.Sqrt(xx*yy)) / 2
        if math.IsNaN(s) || math.IsInf(s, 0) { panic("invalid vector") }
        if past, ok := best[row.Key]; !ok || s > past { best[row.Key] = s }
    }
    ids := make([]uint32, 0, len(best))
    for id := range best { ids = append(ids, id) }
    sort.Slice(ids, func(i, j int) bool {
        a, b := ids[i], ids[j]
        if best[a] == best[b] { return a < b }
        return best[a] > best[b]
    })
    fmt.Println(count, len(best)+1)
    for _, id := range ids[:5] { fmt.Printf("%d %.9f\n", id, best[id]) }
}
