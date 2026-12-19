import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'

export const tau = Math.PI * 2
export type XYZ = [number, number, number]
type Ring = [height: number, radius: number, color: string]

// Bake diffuse light, edge highlights and ambient occlusion into vertex colors.
// The underwater sets have no per-fragment lighting or real-time shadow passes.
export class Batch {
  private xyz: number[] = []
  private rgb: number[] = []
  private indices: number[] = []
  private palette = new Map<string, Color>()

  get vertexCount() {
    return this.xyz.length / 3
  }

  vertex(x: number, y: number, z: number, tint: string, light = 1) {
    let c = this.palette.get(tint)
    if (!c) {
      c = new Color(tint)
      this.palette.set(tint, c)
    }
    this.xyz.push(x, y, z)
    this.rgb.push(c.r * light, c.g * light, c.b * light)
  }

  // Each sample emits one vertex. Adjacent facets share positions and colors.
  patch(columns: number, rows: number, sample: (u: number, v: number, row: number) => void, poles = false) {
    const first = this.xyz.length / 3
    const stride = columns + 1
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        sample(i / columns, j / rows, j)
        if (!i || !j) continue
        const p = first + j * stride + i
        // The first and last rows of a spheroid collapse to single points.
        if (!poles || j !== 1) this.indices.push(p - 1 - stride, p - stride, p)
        if (!poles || j !== rows) this.indices.push(p - 1 - stride, p, p - 1)
      }
    }
  }

  // Turned metal, enamel and glass. The narrow reflection on the left is
  // aligned with the bright patch of ocean above the reef.
  lathe([x, y, z]: XYZ, rings: Ring[], sides = 16) {
    this.patch(sides, rings.length - 1, (u, _, j) => {
      const [h, r, tint] = rings[j]
      const a = u * tau
      const light =
        0.36 +
        0.52 * Math.max(0, Math.cos(a + 0.65)) +
        0.85 * Math.max(0, Math.cos(a + 0.88)) ** 30 +
        0.48 * Math.max(0, Math.sin(a)) ** 8
      this.vertex(x + r * Math.sin(a), y + h, z + r * Math.cos(a), tint, light)
    })
  }

  oval([x, y, z]: XYZ, [rx, ry, rz]: XYZ, tint: string, sides = 10, glow = 0) {
    this.patch(
      sides,
      Math.ceil(sides / 2),
      (u, v) => {
        const a = u * tau
        const b = (v - 0.5) * Math.PI
        const dx = Math.sin(a) * Math.cos(b),
          dy = Math.sin(b),
          dz = Math.cos(a) * Math.cos(b)
        const key = Math.max(0, -0.48 * dx + 0.74 * dy + 0.47 * dz)
        const glint = Math.max(0, -0.35 * dx + 0.54 * dy + 0.76 * dz) ** 20
        this.vertex(x + rx * dx, y + ry * dy, z + rz * dz, tint, 0.18 + 0.86 * key + glint + glow)
      },
      true,
    )
  }

  // Parallel-transport a cross section down a polyline. Useful for sea fans,
  // twisted filigree and the tapered tips of the animals' tails.
  tube(path: XYZ[], radius: number | ((v: number) => number), tint: string, sides = 6, glow = 0) {
    const tangent = new Vector3(),
      normal = new Vector3(0, 0, 1),
      binormal = new Vector3()
    this.patch(sides, path.length - 1, (u, v, j) => {
      if (u === 0) {
        tangent
          .fromArray(path[Math.min(path.length - 1, j + 1)])
          .sub(binormal.fromArray(path[Math.max(0, j - 1)]))
          .normalize()
        if (Math.abs(tangent.dot(normal)) > 0.999) normal.set(1, 0, 0)
        binormal.crossVectors(tangent, normal).normalize()
        normal.crossVectors(binormal, tangent)
      }
      const [x, y, z] = path[j]
      const c = Math.cos(u * tau),
        s = Math.sin(u * tau)
      const dx = c * normal.x + s * binormal.x
      const dy = c * normal.y + s * binormal.y
      const dz = c * normal.z + s * binormal.z
      const r = typeof radius === 'number' ? radius : radius(v)
      const shine = Math.max(0, -0.35 * dx + 0.6 * dy + 0.72 * dz) ** 12
      this.vertex(
        x + dx * r,
        y + dy * r,
        z + dz * r,
        tint,
        glow + 0.33 + Math.max(0, -0.33 * dx + 0.63 * dy + 0.36 * dz) + 0.8 * shine,
      )
    })
  }

  finish() {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(this.xyz, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(this.rgb, 3))
    geometry.setIndex(this.indices)
    return geometry
  }
}

export function curve(steps: number, point: (t: number) => XYZ) {
  return Array.from({ length: steps + 1 }, (_, i) => point(i / steps))
}
