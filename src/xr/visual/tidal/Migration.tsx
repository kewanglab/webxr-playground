import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Float32BufferAttribute, type Mesh, type Group } from 'three'
import { randomSequence } from '../Skydome'
import { Batch, curve, type XYZ } from './batch'

function manta() {
  const b = new Batch()
  // Local +Z points towards the mouth. Two curved surfaces meet along the
  // margins of the pectoral fins. The chord narrows to a point at each tip.
  function skin(x: number, t: number, side: number): XYZ {
    const d = Math.abs(x)
    const front = 0.42 - 0.73 * d ** 1.55
    const back = -0.51 + 0.37 * Math.sin(d * Math.PI) ** 0.86 + 0.2 * d
    const thickness = (0.135 * Math.exp(-20 * d * d) + 0.052 * (1 - d)) * Math.sin(t * Math.PI) ** 0.54
    return [x, side * thickness + 0.13 * d * d - 0.048 * Math.sin(d * 5), back * (1 - t) + front * t]
  }
  for (const side of [-1, 1]) {
    b.patch(38, 14, (u, t) => {
      const x = 2 * u - 1
      const p = skin(x, t, side)
      const edge = t < 0.05 || t > 0.95 || Math.abs(x) > 0.94
      const belly = side < 0 && Math.abs(x) < 0.46 && t > 0.17 && t < 0.93
      const color = edge ? '#55e7d9' : belly ? '#73a6b6' : '#103559'
      b.vertex(...p, color, 0.42 + 0.58 * Math.sin(t * Math.PI))
    })
    // Paired cephalic fins curl inward around the mouth.
    b.tube(
      curve(10, (t) => [side * (0.154 + 0.04 * Math.sin(4 * t)), 0.075 * t * t - 0.018, 0.316 + 0.29 * t]),
      (t) => 0.071 - 0.056 * t,
      '#124365',
      8,
    )
    b.oval([side * 0.206, 0.002, 0.32], [0.028, 0.026, 0.034], '#98fcef', 8, 0.67)
    for (let i = 0; i < 5; i++) {
      b.tube(
        curve(6, (t) => {
          const [x, y, z] = skin(side * (0.075 + 0.102 * t), 0.65 - 0.062 * i + 0.041 * Math.sin(t * 3), -1)
          return [x, y - 0.004, z]
        }),
        0.006,
        '#183651',
        4,
      )
    }
    // Photophores on the dark margins, visible from above and below.
    for (let i = 0; i < 12; i++) {
      const x = side * (0.28 + 0.05 * i)
      for (const face of [-1, 1]) {
        const [px, py, pz] = skin(x, 0.8 - 0.15 * Math.sin(i * 0.44), face)
        const r = 0.019 - i * 0.00094
        b.oval([px, py + face * 0.004, pz], [r, 0.009, r], '#85fff2', 4, 0.75)
      }
    }
  }
  b.tube(
    curve(16, (t) => [0.09 * Math.sin(5 * t) * t, -0.1 * t * t, -0.43 - 1.08 * t]),
    (t) => 0.029 - 0.026 * t,
    '#113858',
  )
  const g = b.finish()
  // Two relative morphs form a travelling wave, delayed towards the fin tips
  // and trailing edge. Only two weights per animal change on the CPU.
  const pos = g.getAttribute('position')
  g.morphTargetsRelative = true
  g.morphAttributes.position = [0, Math.PI / 2].map((offset) => {
    const delta = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const x = Math.abs(pos.getX(i)),
        z = pos.getZ(i)
      const wave = Math.sin(2.32 * x - 0.84 * z + offset)
      delta[3 * i + 1] = 0.39 * x * x * wave
      if (z < -0.51) delta[3 * i] = 0.11 * (z + 0.51) * Math.sin(z * 4 + offset)
    }
    return new Float32BufferAttribute(delta, 3)
  })
  return g
}

function shoals() {
  const b = new Batch()
  const rand = randomSequence(957)
  const fish: { start: number; tail: number; end: number }[] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i < 43; i++) {
      const t = rand()
      const x = side * (3.2 + 5.5 * t)
      const y = 1.87 + 0.78 * Math.sin(4 * t) + 0.98 * rand() + (side === 1 ? -0.29 : 0.12)
      const z = -5.5 - rand() * 2.5 + 2 * t
      const w = 0.035 + rand() * 0.095
      const tint = rand() > 0.32 ? '#e2a452' : '#b6ffe8'
      // Fusiform bodies, forked tails and dorsal fins.
      const start = b.vertexCount
      b.oval([x, y, z], [w, 0.39 * w, 0.22 * w], tint, 6, 0.2)
      const tail = b.vertexCount
      b.patch(1, 2, (u, v) => {
        b.vertex(
          x + side * w * (0.76 + u * (0.49 + Math.abs(2 * v - 1) * 0.35)),
          y + (v - 0.5) * w * (0.2 + u * 0.81),
          z,
          tint,
        )
      })
      b.patch(1, 1, (u, v) =>
        b.vertex(x + w * side * (u - 0.5 + v * 0.28), y + w * (0.26 + v * 0.31 * (1 - u)), z, tint),
      )
      fish.push({ start, tail, end: b.vertexCount })
    }
  }
  const g = b.finish()
  const pos = g.getAttribute('position')
  g.morphTargetsRelative = true
  g.morphAttributes.position = [0, Math.PI / 2].map((phase) => {
    const delta = new Float32Array(pos.count * 3)
    fish.forEach(({ start, tail, end }, index) => {
      const a = phase + index * 1.27
      for (let i = start; i < end; i++) {
        delta[3 * i] = 0.057 * Math.cos(a)
        delta[3 * i + 1] = 0.037 * Math.sin(a)
      }
      for (let i = 0; i < 3; i++) delta[3 * (tail + 2 * i + 1) + 2] = 0.038 * Math.cos(a)
    })
    return new Float32BufferAttribute(delta, 3)
  })
  return g
}

// Ellipses are offset in both depth and height, never intersecting the
// gate, desktop interaction volume or navigation path at standing height.
const paths = [
  { start: -0.69, speed: 0.064, depth: -3.05, height: 4.46, rx: 10, rz: 4, scale: 1.78 },
  { start: 0.81, speed: -0.046, depth: -4.64, height: 5.36, rx: 11, rz: 5.4, scale: 1.97 },
  { start: 1.05, speed: -0.046, depth: -5.11, height: 5.04, rx: 11.7, rz: 5.4, scale: 1.06 },
]

export function Migration({ moving, story }: { moving: boolean; story: boolean }) {
  const elapsed = useRef(0)
  const initialized = useRef(false)
  const pod = useRef<Group>(null)
  const fish = useRef<Mesh>(null)
  const geometry = useMemo(manta, [])
  const school = useMemo(shoals, [])
  useEffect(
    () => () => {
      geometry.dispose()
      school.dispose()
    },
    [geometry, school],
  )
  useFrame((_, dt) => {
    if (initialized.current && !moving) return
    initialized.current = true
    if (moving) elapsed.current += Math.min(dt, 0.08)
    const t = elapsed.current
    // Stage the camera pass near the gate. Only travel slows down in the
    // film, so the pectoral fins keep beating at the same natural cadence.
    const travel = story ? 21 + t * 0.2 : t
    paths.forEach(({ start, speed, depth, height, rx, rz }, i) => {
      const ray = pod.current!.children[i] as Mesh
      const a = start + speed * travel
      const beat = t * 1.27 + i * 1.9 + 0.95
      ray.position.set(rx * Math.sin(a), height + 0.18 * Math.sin(beat * 0.5), depth - rz * Math.cos(a))
      const yaw = Math.atan2(speed * rx * Math.cos(a), speed * rz * Math.sin(a))
      ray.rotation.set(-0.18 + 0.055 * Math.sin(beat), yaw, -0.55 * Math.sign(speed), 'YXZ')
      ray.morphTargetInfluences![0] = Math.cos(beat)
      ray.morphTargetInfluences![1] = Math.sin(beat)
    })
    fish.current!.morphTargetInfluences![0] = Math.sin(3 * t)
    fish.current!.morphTargetInfluences![1] = Math.cos(3 * t)
    fish.current!.position.set(
      0.37 * Math.sin(0.46 * t),
      0.092 * Math.sin(0.7 * t),
      0.3 * Math.cos(0.39 * t),
    )
  })
  return (
    <>
      <group ref={pod}>
        {paths.map((p) => (
          <mesh key={p.start} args={[geometry]} scale={p.scale} raycast={() => null}>
            <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh ref={fish} args={[school]} raycast={() => null}>
        <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false} />
      </mesh>
    </>
  )
}
