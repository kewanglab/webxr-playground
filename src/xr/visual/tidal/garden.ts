import { Batch, curve, tau, type XYZ } from './batch'
import { gold, jade, opal, shell } from './Station'

// Small additions on the existing garden bodies. The parent keeps its
// original local pinch bounds and ray-intersection geometry.
export function staghorn() {
  const b = new Batch()
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? -1 : 1
    const y = -0.66 + i * 0.19
    const z = 0.093 * Math.cos(i * 2.4)
    const path = curve(6, (t) => [side * 0.32 * Math.sin(t * 1.52), y + 0.36 * t * t, z * t])
    b.tube(path, (t) => 0.058 - 0.033 * t, '#ff7764', 6)
    b.oval(path[6], [0.041, 0.064, 0.041], '#ffb586', 6, 0.42)
  }
  return b.finish()
}

export function anemone() {
  const b = new Batch()
  for (let i = 0; i < 20; i++) {
    const a = 2.4 * i
    const r = 0.19 + 0.036 * Math.sin(i)
    const path = curve(6, (t) => [r * Math.cos(a) * t, 0.12 + t * 0.33, r * Math.sin(a) * t])
    b.tube(path, 0.024, i % 2 ? jade : '#58c6ab', 5)
    b.oval(path[6], [0.03, 0.044, 0.03], opal, 6, 0.35)
  }
  return b.finish()
}

export function nursery() {
  const b = new Batch()
  for (const s of [-1, 1]) {
    b.tube(
      [
        [s * 0.355, 0.78, -1.03],
        [s * 0.355, 0.78, -0.54],
        [-s * 0.355, 0.78, -0.54],
      ],
      0.003,
      gold,
    )
    // Pearl studs along the front lip.
    for (let i = 1; i <= 8; i++) {
      b.oval([s * i * 0.04, 0.758, -0.527], [0.003, 0.003, 0.003], opal, 6, 0.35)
    }
    for (let i = 0; i < 11; i++) {
      const x = s * (0.295 + 0.023 * Math.sin(i * 2.4))
      const h = 0.035 + 0.061 * (0.5 + 0.5 * Math.sin(i))
      const z = -0.92 + i * 0.023
      // A flared mouth, rolled lip and dark cavity distinguish each tube sponge.
      b.lathe(
        [x, 0.758, z],
        [
          [0, 0.011, '#873958'],
          [h * 0.75, 0.008, '#c05363'],
          [h, 0.014, '#ff9577'],
          [h + 0.002, 0.01, '#ffd491'],
          [h - 0.012, 0, '#541c4d'],
        ],
        8,
      )
      for (let k = 0; k < 3; k++) {
        const angle = (i + k / 3) * 2.4
        const length = h * (0.4 + 0.34 * k)
        b.patch(2, 5, (u, v) => {
          const width = (u - 0.5) * 0.012 * Math.sin(v * Math.PI)
          const r = 0.019 + 0.013 * v * v
          b.vertex(
            x + Math.cos(angle) * r + Math.sin(angle) * width,
            0.758 + v * length,
            z + Math.sin(angle) * r - Math.cos(angle) * width,
            k === 2 ? '#55dfc6' : jade,
            (0.36 + 0.62 * v) * (u === 0.5 ? 1.3 : 0.85),
          )
        })
      }
    }
  }
  b.tube(
    [
      [0.355, 0.78, -1.03],
      [-0.355, 0.78, -1.03],
    ],
    0.003,
    gold,
  )
  // A scalloped brass wire along the front of the enamel tray.
  b.tube(
    curve(112, (t) => [(t - 0.5) * 0.69, 0.741 + 0.007 * Math.cos(8 * t * tau), -0.507]),
    0.0017,
    gold,
  )
  shell(b, [0, 0.731, -0.506], 0.047)
  return b.finish()
}
