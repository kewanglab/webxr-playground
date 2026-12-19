import { useMemo } from 'react'
import { Color, DoubleSide } from 'three'
import { randomSequence, useSky, type Sky } from './Skydome'

type Point = [number, number, number]

// Three continuous ridges, with real parallax on the locomotion route.
// Bake face lighting into one static batch, including the tree silhouettes.
function terrain(sky: Sky) {
  const random = randomSequence(127)
  const positions: number[] = []
  const colors: number[] = []
  function triangle(a: Point, b: Point, c: Point, color: Color, base = color) {
    positions.push(...a, ...b, ...c)
    colors.push(...color.toArray(), ...base.toArray(), ...base.toArray())
  }
  const palette = {
    night: ['#765773', '#413e61', '#212a43', '#121c32'],
    sunset: ['#bf6976', '#794765', '#453453', '#221f39'],
    day: ['#98c4c9', '#64a6ab', '#427f87', '#255665'],
  }[sky].map(hex => new Color(hex))
  for (let layer = 0; layer < 3; layer++) {
    const radius = 39 - layer * 9
    const ridge: Point[] = []
    for (let i = 0; i < 240; i++) {
      const a = Math.PI * i / 120
      const profile = .052 * Math.sin(9*a + layer) + .028 * Math.cos(21*a - layer)
        + .014 * Math.sin(53*a) + .027 * random()
      const h = .14 - layer * .055 + .115 * Math.abs(Math.sin(a*2)) + profile
      ridge.push([radius * Math.sin(a), radius * h, -radius * Math.cos(a)])
    }
    ridge.forEach((p, i) => {
      const q = ridge[(i+1) % ridge.length]
      const foot = ([x,,z]: Point): Point => [x*.94, -.5, z*.94]
      const tint = palette[layer].clone().multiplyScalar(p[1] > q[1] ? 1.09 : .95)
      triangle(foot(p), p, q, palette[layer+1], tint)
      triangle(q, foot(p), foot(q), tint, palette[layer+1])
      if (layer !== 2) return
      for (let j = 0; j < 3; j++) {
        const a = ((i + random()) / 120) * Math.PI
        const x = Math.sin(a), z = -Math.cos(a)
        const h = 1 + random() ** 3 * 3.6
        const r = 17 + random()*2
        for (let k = 0; k < 3; k++) {
          const width = h * (.16 - k*.032)
          const y = h * k * .22
          triangle([x*r, y + h*.56, z*r], [x*r-z*width,y,z*r+x*width],
            [x*r+z*width,y,z*r-x*width], palette[3], palette[2])
        }
      }
    })
  }
  return { positions: new Float32Array(positions), colors: new Float32Array(colors) }
}

export function Highlands() {
  const sky = useSky()
  const data = useMemo(() => terrain(sky), [sky])
  return (
    <mesh raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.colors, 3]} />
      </bufferGeometry>
      <meshBasicMaterial side={DoubleSide} vertexColors fog={false} toneMapped={false} />
    </mesh>
  )
}
