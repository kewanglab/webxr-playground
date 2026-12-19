import { Batch, curve, tau, type XYZ } from './batch'
import { gold, jade, lacquer, opal, shell } from './Station'

function circle(b: Batch, radius: number, width: number, z: number, tint: string) {
  b.tube(
    curve(40, (t) => [radius * Math.cos(t * tau), radius * Math.sin(t * tau), z]),
    width,
    tint,
    5,
    0.2,
  )
}

// The face sits in a turned bezel. Its centre is slightly above the sphere
// surface, so the controls still look spherical at oblique viewing angles.
function beacon() {
  const b = new Batch()
  b.patch(48, 4, (u, _, j) => {
    const r = [0, 0.39, 0.413, 0.46, 0.49][j]
    b.vertex(
      r * Math.cos(u * tau),
      r * Math.sin(u * tau),
      [1.006, 1.006, 0.996, 0.919, 0.856][j],
      [lacquer, lacquer, gold, jade, gold][j],
      0.84 + 0.33 * Math.sin(tau * u),
    )
  })
  circle(b, 0.406, 0.018, 0.998, gold)
  circle(b, 0.463, 0.013, 0.915, opal)
  shell(b, [0, -0.19, 1.01], 0.364)
  for (let i = 0; i < 8; i++) {
    // Curved ribs wrap the shell from the front bezel to the back pole.
    b.tube(
      curve(18, (t) => {
        const a = 0.488 + t * 2.4
        const w = (i * tau) / 8 + 0.24 * Math.sin(a * 3)
        return [Math.sin(a) * Math.cos(w), Math.sin(a) * Math.sin(w), Math.cos(a)]
      }),
      (t) => 0.021 - 0.009 * Math.sin(t * Math.PI),
      gold,
      5,
      0.24,
    )
    for (let j = 0; j < 3; j++) {
      const a = 0.58 + 0.095 * j,
        w = ((i + 0.5) * tau) / 8 + 0.23
      const r = 0.032 - j * 0.008
      b.oval([Math.sin(a) * Math.cos(w), Math.sin(a) * Math.sin(w), Math.cos(a)], [r, r, r], opal, 4, 0.46)
    }
  }
  circle(b, 0.26, 0.025, -0.962, gold)
  return b.finish()
}

function sample() {
  const b = new Batch()
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4
    const x = 0.25 * Math.cos(a),
      z = 0.25 * Math.sin(a)
    b.tube(
      [
        [0, -0.49, 0],
        [x, 0, z],
        [0, 0.49, 0],
      ],
      0.009,
      gold,
      6,
      0.18,
    )
    // Swags joining the four ribs, leaving the crystal facets visible.
    for (const s of [-1, 1]) {
      b.tube(
        curve(10, (t) => {
          const h = 0.11 * Math.sin(t * Math.PI)
          return [(x * (1 - t) - z * t) * (1 - 1.76 * h), s * h, (z * (1 - t) + x * t) * (1 - 1.76 * h)]
        }),
        0.0095,
        gold,
        5,
      )
    }
    b.oval([x, 0, z], [0.027, 0.027, 0.027], '#fff4d6', 10, 0.6)
  }
  for (const s of [-1, 1]) {
    b.lathe(
      [0, 0.4 * s, 0],
      [
        [-0.024, 0.066, jade],
        [-0.014, 0.07, gold],
        [0.014, 0.07, gold],
        [0.024, 0.066, jade],
      ],
      12,
    )
    b.oval([0, 0.468 * s, 0], [0.032, 0.032, 0.032], opal, 8, 0.65)
  }
  return b.finish()
}

function gauge() {
  const b = new Batch()
  shell(b, [0, 0.146, 0.128], 0.24)
  for (const s of [-1, 1]) {
    const z = s * 0.064
    b.patch(1, 1, (u, v) => b.vertex((u - 0.5) * 0.184, v * 0.52 - 0.45, z, lacquer, 0.58 + 0.4 * v))
    for (let i = 0; i < 5; i++) {
      b.tube(
        curve(10, (t) => [(t - 0.5) * 0.174, -0.36 + 0.085 * i + 0.021 * Math.sin(t * tau), z * 1.03]),
        0.007,
        i === 4 ? opal : gold,
        5,
        0.15,
      )
    }
  }
  for (const y of [-0.45, 0.07]) {
    b.tube(
      [
        [-0.123, y, 0.06],
        [0.123, y, 0.06],
        [0.123, y, -0.06],
        [-0.123, y, -0.06],
        [-0.123, y, 0.06],
      ],
      0.014,
      gold,
      6,
    )
  }
  return b.finish()
}

function marker() {
  const b = new Batch()
  for (const r of [0.69, 0.96]) {
    b.tube(
      curve(48, (t) => [r * Math.cos(t * tau), 0, r * Math.sin(t * tau)]),
      0.016,
      gold,
      5,
      0.34,
    )
  }
  for (let i = 0; i < 12; i++) {
    b.tube(
      curve(8, (t) => {
        const r = 0.94 - 0.21 * Math.sin(t * Math.PI),
          a = (tau * (i + t)) / 12
        return [r * Math.cos(a), 0, r * Math.sin(a)]
      }),
      0.019,
      opal,
      5,
      0.33,
    )
  }
  return b.finish()
}

function chart() {
  const b = new Batch()
  // Bathymetric contours and two routes inlaid in the instrument table.
  b.patch(20, 10, (u, v) =>
    b.vertex(1.45 * (u - 0.5), 0.004, 0.78 * (v - 0.5), lacquer, 0.72 + 0.38 * Math.sin(u * tau)),
  )
  for (const s of [-1, 1]) {
    const rim: XYZ[] = [
      [s * 0.723, 0.004, -0.389],
      [s * 0.723, 0.004, 0.389],
      [-s * 0.723, 0.004, 0.389],
    ]
    b.tube(rim, 0.008, gold, 6)
    b.tube(
      [
        [s * 0.725, -0.039, -0.39],
        [s * 0.725, -0.039, 0.39],
        [-s * 0.725, -0.039, 0.39],
      ],
      0.004,
      gold,
    )
    for (const h of [0.024, 0.172, 0.222]) {
      b.tube(
        [
          [s * 0.47, h, -0.24],
          [s * 0.47, h, 0.08],
          [s * 0.57, h, 0.08],
          [s * 0.57, h, -0.24],
          [s * 0.47, h, -0.24],
        ],
        0.006,
        gold,
      )
    }
    shell(b, [s * 0.52, 0.066, 0.084], 0.052)
    for (let i = 0; i < 9; i++) {
      b.tube(
        curve(26, (t) => {
          const a = t * tau
          const r = 0.018 + 0.015 * i + 0.024 * Math.sin(a * 3) * Math.sin(a)
          return [s * (0.246 + r * Math.cos(a)), 0.006, r * 1.44 * Math.sin(a)]
        }),
        0.0014,
        i % 4 ? jade : gold,
        4,
      )
    }
    b.tube(
      curve(32, (t) => [s * 0.12 * Math.sin(t * tau), 0.008, t * 0.55 - 0.275]),
      0.0027,
      opal,
      4,
      0.28,
    )
  }
  for (let i = -40; i <= 40; i++) {
    b.tube(
      [
        [i * 0.016, 0.008, 0.363],
        [i * 0.016, 0.008, i % 5 ? 0.344 : 0.323],
      ],
      0.0018,
      gold,
      4,
    )
  }
  return b.finish()
}

export const tidalInstruments = {
  globe: beacon,
  prism: sample,
  key: gauge,
  waypoint: marker,
  bench: chart,
}
