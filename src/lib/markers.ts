import type { Frame } from './camera'

type Rect = [number, number, number, number]
type Size = { w: number; h: number }
type Point = { key: string; at: number[]; label: string; priority: number }

// Offset nearby markers just enough to keep separate tap areas. Leader lines retain
// the true location. Reserve space for every marker before placing its text.
export function arrange(points: Point[], frame: Frame, { w, h }: Size) {
  const half = w >= 744 ? 16 : 22
  const used: Rect[] = [[0, h - 68, 156, h]]
  const fits = ([x, y, r, b]: Rect) => x >= 2 && y >= 2 && r <= w - 2 && b <= h - 2 &&
    used.every(([l, t, right, bottom]) => x >= right || y >= bottom || r <= l || b <= t)
  const positions = new Map<string, { x: number; y: number; ox: number; oy: number; side: string }>()
  const sorted = [...points].sort((a,b) => b.priority - a.priority)
  for (const p of sorted) {
    const ox = p.at[0] * frame.k + frame.x
    const oy = p.at[1] * frame.k + frame.y
    if (ox < 0 || oy < 0 || ox > w || oy > h) continue
    search: for (let radius = 0; radius <= 96; radius += 4) {
      for (let j = 0; j < 16; j++) {
        const x = ox + radius * Math.cos(j * Math.PI / 8)
        const y = oy + radius * Math.sin(j * Math.PI / 8)
        const rect: Rect = [x - half, y - half, x + half, y + half]
        if (!fits(rect)) continue
        used.push(rect)
        positions.set(p.key, { x, y, ox, oy, side: '' })
        break search
      }
    }
  }
  for (const p of sorted) {
    const pos = positions.get(p.key)
    if (!pos || !p.label) continue
    const { x, y } = pos
    const width = Math.ceil(p.label.length * 7.7) + 20
    const choices: Record<string, Rect> = {
      left: [x - width - 22, y - 14, x - 22, y + 14],
      right: [x + 22, y - 14, x + width + 22, y + 14],
      above: [x - width / 2, y - 50, x + width / 2, y - 22],
      below: [x - width / 2, y + 22, x + width / 2, y + 50],
    }
    for (const [side, rect] of Object.entries(choices)) {
      if (!fits(rect)) continue
      used.push(rect)
      pos.side = side
      break
    }
  }
  return positions
}
