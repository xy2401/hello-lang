const snapshots = import.meta.glob<string>('../../../../demos/*/docker/*.out.txt', {
  query: '?raw', import: 'default', eager: true,
})

export function dockerEvidence(product: string, kind: 'inventory' | 'session' | 'assert'): string {
  return snapshots[`../../../../demos/${product}/docker/${kind}.out.txt`] ?? ''
}
