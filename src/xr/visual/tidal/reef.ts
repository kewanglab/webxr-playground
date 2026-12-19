import { randomSequence } from '../Skydome'
import { Batch, curve, tau, type XYZ } from './batch'

// A continuous valley long enough to see down the whole 12.2 m travel path.
// Nothing on the reef participates in raycasts, navigation or proximity tests.
export function reef() {
  const b = new Batch()
  const rand = randomSequence(819)
  const range = (low: number, high: number) => low + (high - low) * rand()

  function rock([x, y, z]: XYZ, r: number, h: number, near = true) {
    const phase = tau * rand()
    const radii = [1, 0.86, 0.72, 0.47, 0.01]
    const levels = [0, 0.53, 0.86, 0.96, 1]
    const stone = near
      ? ['#06162c', '#08283e', '#104356', '#1c6870', '#246775']
      : ['#06223f', '#103958', '#175878', '#23778a', '#20617e']
    b.patch(near ? 8 : 6, 4, (u, _, j) => {
      const a = u * tau
      const width = r * radii[j] * (1 + 0.16 * Math.sin(3 * a + phase) + 0.08 * Math.cos(5 * a + j))
      const height = levels[j] * (1 + 0.05 * Math.sin(a + phase))
      b.vertex(
        x + Math.cos(a) * width + 0.12 * r * height,
        y + height * h,
        z + Math.sin(a) * width,
        stone[j],
        0.63 + 0.3 * Math.cos(a - 2.65) + 0.12 * Math.sin(7 * a + phase),
      )
    })
  }

  // Ancient signal towers receding into the haze outside the observation deck.
  function tower(x: number, z: number, h: number) {
    const w = h * 0.082
    b.lathe(
      [x, -0.32, z],
      [
        [0, w * 1.6, '#102841'],
        [0.18 * h, w * 1.2, '#1a425f'],
        [0.2 * h, w, '#165069'],
        [0.82 * h, w * 0.72, '#1a4f67'],
        [0.84 * h, w * 0.94, '#31647c'],
        [0.87 * h, w, '#1b4462'],
        [0.91 * h, w, '#39778a'],
        [0.94 * h, w * 0.59, '#154363'],
        [h, 0, '#2c7182'],
      ],
      7,
    )
    b.oval([x, h - 0.29, z], [w * 0.2, w * 0.55, w * 0.2], '#56bebb', 5, 0.4)
  }
  for (let i = 0; i < 42; i++) {
    const a = (tau * i) / 42
    const x = 19 * Math.sin(a),
      z = -6 - 18 * Math.cos(a)
    const h = range(1.8, 6.2) * (0.66 + 0.46 * Math.abs(Math.sin(a)))
    rock([x, -1, z], range(2.2, 4.8), h, false)
    if (i % 3 && Math.abs(x) > 3) {
      const spire = h + range(1, 5.5)
      tower(x, z, z < -16 ? spire : spire * 0.66)
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      tower(side * (5.7 + 2.3 * i), -14.8 + i * 2, 4.14 + i * 0.23)
    }
  }

  // Bifurcating gorgonians. The taper and slight depth offsets prevent the
  // fan from reading as a flat cutout when viewed from the side.
  function fan(origin: XYZ, h: number, yaw: number, tint: string) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    function branch(p: XYZ, a: number, len: number, depth: number) {
      const dx = Math.sin(a) * len
      const dz = range(-0.18, 0.18) * len
      const q: XYZ = [p[0] + c * dx - s * dz, p[1] + Math.cos(a) * len, p[2] + s * dx + c * dz]
      const bend: XYZ = [
        (p[0] + q[0]) * 0.5 - 0.13 * dx * c,
        (p[1] + q[1]) * 0.5 + 0.086 * len,
        (p[2] + q[2]) * 0.5 - 0.13 * dx * s,
      ]
      b.tube([p, bend, q], (t) => len * (0.094 - t * 0.044), depth > 2 ? '#ac4263' : tint, 3, 0.17)
      if (depth > 0) {
        branch(q, a * 0.78 + range(0.26, 0.79), len * 0.74, depth - 1)
        branch(q, a * 0.78 - range(0.26, 0.79), len * 0.74, depth - 1)
      } else {
        b.oval(q, [h * 0.019, h * 0.025, h * 0.019], '#ffca87', 4, 0.32)
      }
    }
    for (const angle of [-0.93, 0, 0.93]) branch(origin, angle, h * 0.36, 3)
  }

  // Draw all random dimensions before culling small details. The seeded
  // placement of later colonies stays stable when these budgets change.
  function kelp([x, y, z]: XYZ, h: number, near: boolean) {
    for (let k = 0; k < 7; k++) {
      const angle = k * 2.4
      const length = h * range(0.55, 1.14)
      const lean = length * range(0.1, 0.48)
      const tint = ['#1aa694', '#238699', '#43ceae', '#2e8b9f'][k % 4]
      if (!near && k >= 4) continue
      b.patch(near ? 2 : 1, near ? 6 : 5, (u, t) => {
        const a = angle + 0.7 * Math.sin(6 * t + angle)
        const w = (u - 0.5) * length * 0.1 * Math.sin(t * Math.PI) ** 0.64
        const bend = lean * t + 0.055 * length * Math.sin(t * 7)
        b.vertex(
          x + Math.sin(angle) * bend + Math.cos(a) * w + 0.15 * length * t * t,
          y + t * length,
          z + Math.cos(angle) * bend - Math.sin(a) * w,
          tint,
          (0.09 + 1.05 * t) * (u === 0.5 ? 1.1 : 0.55 + 0.27 * Math.sin(6 * t + a)),
        )
      })
    }
  }

  function sponge([x, y, z]: XYZ, h: number) {
    const color = rand() < 0.5 ? '#fa7865' : '#ae6fca'
    for (let i = 0; i < 5; i++) {
      const r = h * range(0.068, 0.148),
        height = h * range(0.46, 1.06)
      if (i > 2) continue
      b.lathe(
        [x + Math.cos(2.4 * i) * h * 0.23, y, z + Math.sin(2.4 * i) * h * 0.23],
        [
          [0, r * 0.72, '#521e54'],
          [0.79 * height, r, color],
          [height, r * 1.22, color],
          [height + 0.008, r * 0.78, '#ffd795'],
          [0.75 * height, 0, '#441747'],
        ],
        5,
      )
    }
  }

  function outcrop(x: number, z: number, size: number, near: boolean) {
    rock([x, -0.32, z], size, size * 0.8 + 0.32, near)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4
      const px = x + Math.cos(a) * size * 0.78,
        pz = z + Math.sin(a) * size * 0.78
      const h = size * range(0.18, 0.6)
      rock([px, -0.2, pz], size * 0.56, h + 0.2, near)
      if (i % 3 === 0) kelp([px, h * 0.81, pz], size * range(0.55, 1.25), near)
      else if (near) sponge([px, h * 0.86, pz], size * 0.36)
    }
    if (near) {
      fan([x, size * 0.7, z], size * 0.9, Math.atan2(x, -z) * 0.74, rand() > 0.5 ? '#ea7c62' : '#de5875')
      // Tiered colonies of plate coral on the inward-facing rock slopes.
      for (let i = 0; i < 6; i++) {
        const a = Math.atan2(z, x) + range(-0.65, 0.65)
        const w = size * range(0.18, 0.39)
        b.oval(
          [x - size * 0.72 * Math.cos(a), size * (0.23 + 0.08 * i), z - size * 0.72 * Math.sin(a)],
          [w, w * 0.12, w * 0.8],
          i % 2 ? '#ce527b' : '#f8835e',
          6,
          0.06,
        )
      }
    }
  }
  for (const side of [-1, 1]) {
    for (const z of [8, 3, -1, -6, -10, -15]) {
      outcrop(side * range(9, 12), z, range(1.55, 2.4), false)
    }
    for (const [x, z, size] of [
      [5.6, 3, 1.4],
      [4.9, -2.8, 1.28],
      [5.6, -5.1, 0.94],
      [4.7, -7.6, 1.41],
      [5.7, -11, 1.12],
      [5.1, -14, 1.85],
    ]) {
      outcrop(x * side, z + range(-0.4, 0.4), size * range(0.9, 1.18), true)
    }
    outcrop(side * 3.8, -18.6, 1.7, true)
    outcrop(side * 4.1, 7.2, 1.62, true)
  }
  return b.finish()
}
