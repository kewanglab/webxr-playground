import { useEffect, useMemo } from 'react'
import { DoubleSide, type BufferGeometry } from 'three'
import { Batch, curve, tau, type XYZ } from './batch'

export const gold = '#f4b96f'
export const jade = '#24777c'
export const lacquer = '#10364b'
export const opal = '#85ffeb'

// Shell insignia shared by the gate, pearl beacons and tide gauge.
// The scalloped rim and radiating ribs stand proud of the enamel.
export function shell(b: Batch, [x, y, z]: XYZ, r: number) {
  const point = (u: number, t: number): XYZ => {
    const a = (u - 0.5) * 2.49
    const d = r * t * (0.94 - 0.06 * Math.cos(u * 9 * tau))
    return [x + Math.sin(a) * d, y + d * Math.cos(a), z + r * (0.23 * Math.sin(t * Math.PI) + 0.07)]
  }
  b.patch(36, 5, (u, v) => {
    const [px, py, pz] = point(u, v)
    b.vertex(px, py, pz, v > 0.82 ? '#77e8d9' : jade, 0.5 + 0.45 * v - 0.32 * Math.cos(u * 9 * tau))
  })
  b.tube(
    curve(36, (u) => point(u, 1)),
    r * 0.024,
    gold,
    5,
    0.32,
  )
  for (let i = 0; i <= 9; i++) {
    b.tube(
      curve(5, (t) => point(i / 9, t)),
      r * 0.019,
      gold,
      4,
      0.38,
    )
  }
  b.oval([x, y + 0.18 * r, z + 0.28 * r], [0.215 * r, 0.215 * r, 0.215 * r], '#fff2c5', 16, 0.68)
}

function gateway() {
  const b = new Batch()
  // Same centre and feet as SharedArch, before its 1.5x world scale.
  const arc = (r: number, z: number, t: number): XYZ => [
    Math.cos(t * Math.PI) * r,
    0.72 + Math.sin(t * Math.PI) * r,
    z,
  ]
  const band = (r: number, z: number, width: number, tint: string, glow = 0) =>
    b.tube(
      curve(64, (t) => arc(r, z, t)),
      width,
      tint,
      width > 0.04 ? 9 : 5,
      glow,
    )
  band(1.205, 0, 0.105, lacquer)
  band(1.23, 0.05, 0.063, jade)
  band(1.305, 0, 0.015, gold, 0.18)
  band(1.12, 0.054, 0.018, gold, 0.24)
  band(1.16, 0.091, 0.009, opal, 0.68)
  band(1.28, 0.088, 0.012, gold)
  band(1.336, -0.01, 0.005, opal, 0.54)
  for (let i = 0; i < 32; i++) {
    const leaf = (s: number) => arc(1.277 - 0.082 * Math.sin(s * Math.PI), 0.116, (i + s) / 32)
    b.tube(curve(6, leaf), 0.006, gold, 4, 0.36)
    b.oval(arc(1.247, 0.113, (i + 0.5) / 32), [0.012, 0.012, 0.012], opal, 4, 0.68)
  }
  // A turned pedestal and an opaline lamp on each side.
  for (const side of [-1, 1]) {
    const x = side * 1.2
    b.lathe(
      [x, 0, 0],
      [
        [0, 0.274, lacquer],
        [0.042, 0.274, jade],
        [0.052, 0.248, gold],
        [0.072, 0.248, gold],
        [0.084, 0.218, lacquer],
        [0.12, 0.185, jade],
        [0.137, 0.187, gold],
        [0.146, 0.168, lacquer],
        [0.53, 0.12, jade],
        [0.568, 0.144, gold],
        [0.582, 0.146, lacquer],
        [0.626, 0.186, jade],
        [0.638, 0.19, gold],
        [0.682, 0.19, lacquer],
        [0.71, 0.17, gold],
        [0.722, 0, gold],
      ],
      24,
    )
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      b.tube(
        curve(1, (t) => {
          const r = 0.172 - 0.048 * t
          return [x + Math.cos(a) * r, 0.142 + 0.402 * t, Math.sin(a) * r]
        }),
        0.007,
        gold,
        5,
        0.18,
      )
    }
    const sx = side * 1.52
    b.tube(
      curve(18, (t) => [x + side * 0.32 * Math.sin((t * Math.PI) / 2), 0.19 + 0.43 * t ** 2, 0]),
      0.034,
      gold,
      7,
    )
    b.tube(
      curve(16, (t) => [x + side * 0.32 * t, 0.52 - 0.11 * Math.sin(Math.PI * t) + 0.09 * t, 0]),
      0.013,
      gold,
    )
    b.lathe(
      [sx, 0.58, 0],
      [
        [0, 0.04, gold],
        [0.05, 0.11, jade],
        [0.065, 0.11, gold],
        [0.075, 0.05, gold],
      ],
      16,
    )
    b.oval([sx, 0.77, 0], [0.072, 0.14, 0.072], '#ffe8a2', 16, 0.96)
    for (const s of [-1, 1]) {
      b.tube(
        curve(12, (t) => [sx + s * 0.104 * Math.sin(t * Math.PI), 0.63 + 0.275 * t, 0]),
        0.009,
        gold,
      )
    }
    b.lathe(
      [sx, 0.89, 0],
      [
        [0, 0.074, gold],
        [0.022, 0.074, gold],
        [0.052, 0.037, jade],
        [0.124, 0, gold],
      ],
    )
    // A pair of scrolled braces sweep up the shoulders of the arch.
    for (const h of [0.11, 0.24]) {
      b.tube(
        curve(24, (t) => [
          side * (1.24 + h * Math.sin(t * Math.PI) - 0.22 * t * t),
          0.703 + 0.832 * t,
          -0.055,
        ]),
        (t) => 0.023 - 0.014 * t,
        gold,
        6,
        0.18,
      )
    }
    for (const offset of [0.17, 0.265, 0.355]) {
      b.tube(
        curve(12, (t) => [
          side * (offset + 0.38 * t),
          1.966 + 0.115 * Math.sin(Math.PI * t) - 0.235 * t,
          -0.08,
        ]),
        (t) => 0.022 * (1 - 0.82 * t),
        gold,
        5,
        0.15,
      )
    }
  }
  shell(b, [0, 1.86, 0.125], 0.338)
  return b.finish()
}

// The same aqua pennant as the route markers, with a double hem and
// a folded surface so the destination reads from either side of the gate.
export function pennant() {
  const b = new Batch()
  b.lathe(
    [0, 0, 0],
    [
      [0.032, 0.08, jade],
      [0.047, 0.061, gold],
      [0.055, 0.061, gold],
      [0.07, 0.022, lacquer],
      [0.095, 0.014, gold],
      [0.77, 0.01, gold],
      [0.776, 0.018, jade],
      [0.794, 0.018, gold],
      [0.8, 0.012, gold],
      [0.97, 0.012, gold],
      [0.975, 0.018, jade],
      [0.994, 0.017, gold],
    ],
    12,
  )
  b.oval([0, 1.01, 0], [0.026, 0.034, 0.026], '#fff5cf', 10, 0.53)
  const silk = (t: number, v: number): XYZ => [
    0.012 + 0.264 * t,
    0.881 + v * 0.089 * (1 - t) + 0.011 * Math.sin(6.4 * t),
    0.023 * Math.sin(t * 8),
  ]
  b.patch(22, 4, (u, v) => b.vertex(...silk(u, v * 2 - 1), opal, 0.68 + 0.27 * Math.cos(u * 13)))
  for (const side of [-1, 1]) {
    b.tube(
      curve(22, (t) => silk(t, side)),
      0.005,
      gold,
      5,
    )
    b.tube(
      curve(22, (t) => silk(t, side * 0.81)),
      0.003,
      jade,
      4,
    )
  }
  b.oval([0.072, 0.891, 0.022], [0.034, 0.034, 0.006], lacquer, 12)
  b.oval([0.072, 0.891, 0.022], [0.019, 0.019, 0.011], '#fff7ce', 10, 0.62)
  return b.finish()
}

export function StaticModel({ build }: { build: () => BufferGeometry }) {
  const geometry = useMemo(build, [build])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} raycast={() => null}>
      <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false} />
    </mesh>
  )
}

export function ListeningGate() {
  return <StaticModel build={gateway} />
}
