export type Dot = {
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
  order: number
  kind: number
}

const GLYPH = ' .:1il|8B$#'

export function paintGlyphs(
  ctx: CanvasRenderingContext2D,
  dots: Dot[],
  head: number,
  spin: number,
  tilt: number,
  w: number,
  h: number,
) {
  const cols = 78
  const rows = 46
  const cw = w / cols
  const ch = h / rows
  const depth = new Float32Array(cols * rows)
  const shade = new Float32Array(cols * rows)
  const kind = new Uint8Array(cols * rows)
  depth.fill(1e9)

  const cy = Math.cos(spin)
  const sy = Math.sin(spin)
  const cx = Math.cos(tilt)
  const sx = Math.sin(tilt)
  const light = norm(0.15, 0.85, 0.35)
  const rim = norm(Math.sin(spin * 0.7), 0.2, Math.cos(spin * 0.7))

  for (const d of dots) {
    if (d.order > head) continue
    let x = d.x * cy + d.z * sy
    let z = -d.x * sy + d.z * cy
    let y = d.y
    const y2 = y * cx - z * sx
    const z2 = y * sx + z * cx
    y = y2
    z = z2
    let nx = d.nx * cy + d.nz * sy
    let nz = -d.nx * sy + d.nz * cy
    let ny = d.ny
    const ny2 = ny * cx - nz * sx
    const nz2 = ny * sx + nz * cx
    ny = ny2
    nz = nz2
    const nl = Math.max(0, nx * light.x + ny * light.y + nz * light.z)
    const nr = Math.max(0, nx * rim.x + ny * rim.y + nz * rim.z)
    const spec = nl * nl * nl * nl
    let bright = Math.min(1, nl * 0.75 + nr * 0.35 + spec * 0.9)
    if (head - d.order < 0.035) bright = 1
    const persp = 3.6 / (z + 4.4)
    const px = w * 0.52 + x * persp * h * 0.33
    const py = h * 0.58 - y * persp * h * 0.33
    const c = Math.floor(px / cw)
    const r = Math.floor(py / ch)
    if (c < 0 || r < 0 || c >= cols || r >= rows) continue
    const i = r * cols + c
    if (z < depth[i]) {
      depth[i] = z
      shade[i] = bright
      kind[i] = d.kind
    }
  }

  ctx.fillStyle = '#070707'
  ctx.fillRect(0, 0, w, h)
  ctx.font = `${Math.floor(ch * 0.92)}px ui-monospace, SFMono-Regular, monospace`
  ctx.textBaseline = 'top'
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      if (depth[i] > 1e8) continue
      const edge =
        (c === 0 || depth[i - 1] > 1e8) ||
        (c === cols - 1 || depth[i + 1] > 1e8) ||
        (r === 0 || depth[i - cols] > 1e8) ||
        (r === rows - 1 || depth[i + cols] > 1e8)
      const s = shade[i]
      const g = edge ? '|' : GLYPH[Math.min(GLYPH.length - 1, Math.floor(s * (GLYPH.length - 1)))]
      ctx.fillStyle = colorOf(kind[i], s)
      ctx.globalAlpha = 0.45 + s * 0.55
      ctx.fillText(s > 0.92 ? '*' : g, c * cw, r * ch)
    }
  }
  ctx.globalAlpha = 1
}

function colorOf(kind: number, s: number) {
  if (kind === 1) {
    if (s > 0.82) return Math.random() < 0.18 ? '#ffd0e8' : '#f4fbff'
    return s > 0.45 ? '#d7e6f2' : '#8ea4b8'
  }
  if (kind === 2) return s > 0.7 ? '#ff4d68' : '#c81e3a'
  if (kind === 3) return s > 0.65 ? '#7dffa8' : '#1f9a45'
  return s > 0.72 ? '#ffe7a3' : '#e0b15a'
}

function norm(x: number, y: number, z: number) {
  const l = Math.hypot(x, y, z) || 1
  return { x: x / l, y: y / l, z: z / l }
}
