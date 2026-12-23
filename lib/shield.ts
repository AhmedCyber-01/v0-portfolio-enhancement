/* My shield, drawn around its own middle. */
export const SHIELD =
  "M0 -9.6C2.500 -7.800 5 -6.600 7 -6.600C7.600 -6.600 8 -6.200 8 -5.600L8 1.400C8 6.400 4.500 8.900 0 10.500C-4.500 8.900 -8 6.400 -8 1.400L-8 -5.600C-8 -6.200 -7.600 -6.600 -7 -6.600C-5 -6.600 -2.500 -7.800 0 -9.600Z"

export const shieldAt = (x: number, y: number, size: number) => {
  let odd = false
  return SHIELD.replace(/-?\d+(\.\d+)?/g, (n) => {
    odd = !odd
    return (Number(n) * size + (odd ? x : y)).toFixed(1)
  })
}

/* The same outline as a CSS polygon for a 16:9 picture, so it can grow with a transition. */
export const shieldPolygon = (size: number) => {
  const n = SHIELD.match(/-?\d+(\.\d+)?/g)!.map(Number)
  const points: string[] = []
  const put = (x: number, y: number) =>
    points.push(`${(50 + x * size * 0.5625).toFixed(1)}% ${(50 + y * size).toFixed(1)}%`)
  // right half as straight runs and curves, then the same mirrored
  const half: number[][] = []
  const curve = (p: number[]) => {
    for (let i = 0; i < 8; i++) {
      const t = i / 8
      const u = 1 - t
      const at = (k: number) => u ** 3 * p[k] + 3 * u * u * t * p[k + 2] + 3 * u * t * t * p[k + 4] + t ** 3 * p[k + 6]
      half.push([at(0), at(1)])
    }
  }
  curve(n.slice(0, 8))
  curve(n.slice(6, 14))
  curve(n.slice(14, 22))
  half.push([0, 10.5])
  half.forEach(([x, y]) => put(x, y))
  half
    .slice(1, -1)
    .reverse()
    .forEach(([x, y]) => put(-x, y))
  return `polygon(${points.join(",")})`
}
