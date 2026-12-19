import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Float32BufferAttribute, Matrix4, RingGeometry, type Group, type InstancedMesh } from 'three'

// Soft contact patches under the nursery pieces. One draw for the whole tray,
// no shadow map. The group holds the manipulable bodies in definition order.
export function SandShadows({
  pieces,
  radii,
  size,
}: {
  pieces: RefObject<Group | null>
  radii: number[]
  size: number
}) {
  const shadows = useRef<InstancedMesh>(null)
  const mat = useMemo(() => new Matrix4(), [])
  const patch = useMemo(() => {
    const g = new RingGeometry(0, 1, 16, 4).rotateX(-Math.PI / 2)
    const pos = g.getAttribute('position')
    const rgba = []
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getZ(i))
      rgba.push(0.035, 0.072, 0.085, 0.66 * Math.max(0, 1 - r * r) ** 2)
    }
    g.setAttribute('color', new Float32BufferAttribute(rgba, 4))
    return g
  }, [])
  useEffect(() => () => patch.dispose(), [patch])
  useFrame(() => {
    const mesh = shadows.current
    const group = pieces.current
    if (!mesh || !group || group.children.length !== radii.length) return
    for (let i = 0; i < radii.length; i++) {
      const { x, y, z } = group.children[i].position
      const height = Math.max(0, y - 0.8)
      const radius = Math.max(
        0,
        Math.min(size * radii[i] - height * 0.42, 0.34 - Math.abs(x), 0.24 - Math.abs(z + 0.78)),
      )
      mesh.setMatrixAt(i, mat.makeScale(radius, 1, radius).setPosition(x, 0.7596, z))
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={shadows}
      args={[patch, undefined, radii.length]}
      raycast={() => null}
      frustumCulled={false}
    >
      <meshBasicMaterial vertexColors transparent depthWrite={false} toneMapped={false} />
    </instancedMesh>
  )
}
