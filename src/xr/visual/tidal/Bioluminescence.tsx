import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, type ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { randomSequence } from '../Skydome'

// One small billboard batch. Expand in each eye's view space so a glow
// stays attached to its source without tracking or copying the camera.
function lights(route: boolean) {
  const rand = randomSequence(408)
  const xyz: number[] = [],
    corners: number[] = [],
    rgb: number[] = [],
    indices: number[] = []
  function light(
    x: number,
    y: number,
    z: number,
    radius: number,
    tint: string,
    strength: number,
    drift = 0,
  ) {
    const first = xyz.length / 3
    const color = new Color(tint)
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      xyz.push(x, y, z)
      rgb.push(color.r, color.g, color.b, strength)
      corners.push(u, v, radius, drift)
    }
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  const gate = route ? -12.2 : -2.5
  for (const s of [-1, 1]) {
    light(s * 2.28, 1.155, gate, 0.52, '#ffac4d', 0.52)
    light(s * 1.8, 0.13, gate, 0.61, '#ffaa44', 0.23)
    for (const z of [-2.9, -5.1, -7.6, -11, -14]) {
      for (let i = 0; i < 13; i++) {
        const x = s * (3.84 + rand() * 0.9)
        const y = 0.33 + rand() * 0.84
        const depth = z + 0.64 * rand()
        light(x, y, depth, 0.034 + rand() * 0.037, '#9bffea', 0.85)
        light(x, y, depth, 0.21, '#33ffec', 0.1)
      }
    }
  }
  light(0, 2.88, gate + 0.3, 0.38, '#ffdb96', 0.39)
  for (let i = 0; i < 730; i++) {
    const x = (rand() - 0.5) * 17,
      z = 6 - rand() * 24
    if (Math.abs(x) < 2.45 && z > -15) continue
    light(
      x,
      0.27 + rand() * 5.6,
      z,
      0.009 + rand() * 0.034,
      rand() > 0.28 ? '#abfff5' : '#fff0ac',
      0.26 + 0.42 * rand(),
      0.4 + rand(),
    )
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  g.setAttribute('corner', new Float32BufferAttribute(corners, 4))
  g.setAttribute('tint', new Float32BufferAttribute(rgb, 4))
  g.setIndex(indices)
  return g
}

const vertex = /* glsl */ `
  attribute vec4 corner;
  attribute vec4 tint;
  uniform float time;
  varying vec4 hue;
  varying vec2 uvLocal;
  void main() {
    vec3 p = position;
    float seed = p.x * 9.0 + p.z;
    float t = time * .29 + seed;
    p.xy += corner.w * vec2(.14 * sin(t), .24 * cos(t * .63));
    vec4 eye = modelViewMatrix * vec4(p, 1.);
    eye.xy += corner.xy * corner.z;
    eye.z += .32 * corner.z;
    gl_Position = projectionMatrix * eye;
    hue = tint;
    hue.a *= smoothstep(0.15, 1.25, -eye.z) * (1. - smoothstep(7., 19., -eye.z));
    if (corner.w > 0.) hue.a *= .74 + .26 * sin(t);
    uvLocal = corner.xy;
  }
`
const fragment = /* glsl */ `
  varying vec4 hue;
  varying vec2 uvLocal;
  void main() {
    float d = max(0., 1. - length(uvLocal));
    gl_FragColor = vec4(hue.rgb, hue.a * d*d*d);
    #include <colorspace_fragment>
  }
`

export function Bioluminescence({ route, moving }: { route: boolean; moving: boolean }) {
  const geometry = useMemo(() => lights(route), [route])
  const ref = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_, dt) => {
    if (moving) ref.current!.uniforms.time.value += Math.min(dt, 0.08)
  })
  return (
    <mesh geometry={geometry} raycast={() => null} renderOrder={1}>
      <shaderMaterial
        ref={ref}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
