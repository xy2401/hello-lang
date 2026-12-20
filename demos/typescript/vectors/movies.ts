// This example needs only the Node.js runtime and tsc, without external declarations.
declare function require(name: 'node:fs'): { readFileSync(path: string): Uint8Array }
const { readFileSync } = require('node:fs')

const data = readFileSync('/dataset/movies.f32')
const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
const width: number = 2048, stride = 8 + width * 4
if (data.length % stride) throw new Error('Truncated record')
const best = new Map<number, number>()
const queryId = view.getUint32(0, true)
for (let offset = stride; offset < data.length; offset += stride) {
  const id = view.getUint32(offset, true)
  if (id === queryId) continue
  let dot = 0, xx = 0, yy = 0
  for (let i = 0; i < width; i++) {
    const x = view.getFloat32(8 + 4 * i, true)
    const y = view.getFloat32(offset + 8 + 4 * i, true)
    dot += x * y
    xx += x * x
    yy += y * y
  }
  const score = (1 + dot / Math.sqrt(xx * yy)) / 2
  if (!Number.isFinite(score)) throw new Error('Invalid vector')
  best.set(id, Math.max(best.get(id) ?? -Infinity, score))
}
const topMovies = Array.from(best).sort(([a, x], [b, y]) => y - x || a - b).slice(0, 5)
console.log(data.length / stride, best.size + 1)
for (const [id, score] of topMovies) console.log(id, score.toFixed(9))
