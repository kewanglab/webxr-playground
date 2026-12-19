import { useMemo } from 'react'
import { BoxGeometry, Color, Float32BufferAttribute } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { usePlaygroundTheme } from '../theme/PlaygroundThemeContext'

// Preserve the route's 24 cm envelope. Batch the cap, lit reveal, vertical
// fins and recessed core into one opaque mesh per section.
export function Parapet({ depth }: { depth: number }) {
  const { id, xr } = usePlaygroundTheme()
  const geometry = useMemo(() => {
    const tidal = id === 'tidal-archive'
    const day = id === 'cloud-park'
    const pieces: BoxGeometry[] = []
    function block(w: number, h: number, d: number, y: number, z: number, hex: string) {
      const part = new BoxGeometry(w, h, d)
      part.translate(0, y, z)
      const color = new Color(hex)
      const rgb = []
      for (let i = 0; i < part.attributes.position.count; i++) {
        const height = part.attributes.position.getY(i)
        rgb.push(...color.clone().multiplyScalar(.75 + height * .65).toArray())
      }
      part.setAttribute('color', new Float32BufferAttribute(rgb, 3))
      pieces.push(part)
    }
    block(.14, .92, depth, 0, 0, tidal ? xr.accent.seal : day ? '#58988c' : '#514557')
    block(.23, .10, depth, -.47, 0, xr.arch.stone)
    block(.24, .075, depth, .4825, 0, tidal ? xr.accent.mustard : xr.arch.stone)
    block(.20, .025, depth, .421, 0, tidal ? xr.accent.cyan : day ? '#fff7b9' : '#ffca82')
    for (let i = 0; i <= 16; i++) {
      const end = i === 0 || i === 16
      const z = (depth-.12)*(i/16-.5)
      block(.21, .84, end ? .12 : .034, 0, z, tidal && i%4 === 0 ? xr.accent.mustard : xr.arch.stone)
      if (tidal && i%4 === 0) {
        block(.225, .036, .122, .272, z, xr.accent.cyan)
        block(.225, .036, .122, -.272, z, xr.accent.cyan)
      }
    }
    return mergeGeometries(pieces)
  }, [id, xr, depth])
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial vertexColors roughness={.74} />
    </mesh>
  )
}
