import { useEffect, useMemo } from 'react'
import { BackSide, CanvasTexture, SRGBColorSpace } from 'three'
import { usePlaygroundTheme } from '../theme/PlaygroundThemeContext'

export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function useSky() {
  const preset = usePlaygroundTheme()
  if (preset.id === 'cloud-park') return 'day'
  return new URLSearchParams(location.search).get('sky') === 'sunset' ? 'sunset' : 'night'
}

export type Sky = ReturnType<typeof useSky>

// Bake the atmospheric scattering, stars and lunar halo once per palette.
// Three's sphere UV puts the forward (-Z) meridian at 0.75.
function paintSky(sky: Sky) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const c = canvas.getContext('2d')!
  const ramp = c.createLinearGradient(0, 0, 0, 530)
  const stops = {
    night: ['#060e22', '#122344', '#384369', '#996079', '#ffc595'],
    sunset: ['#1c254b', '#555481', '#ce7080', '#ffad76', '#ffe6aa'],
    day: ['#277bba', '#53bce0', '#93deeb', '#ffeac5', '#fff6da'],
  }[sky]
  stops.forEach((color, i) => ramp.addColorStop([0, .52, .78, .93, 1][i], color))
  c.fillStyle = ramp
  c.fillRect(0, 0, 2048, 1024)
  const random = randomSequence(41)
  if (sky !== 'day') {
    for (let i = 0; i < 2300; i++) {
      const x = random() * 2048
      const y = 100 + random() * 340
      const size = .5 + random() ** 6 * 1.8
      c.fillStyle = 'rgba(255,243,211,' + (.15 + random() * .8) + ')'
      c.fillRect(x, y, size, size)
    }
  }
  const x = 1536 + 273
  const y = sky === 'sunset' ? 404 : 391
  const glow = c.createRadialGradient(x, y, 18, x, y, 202)
  glow.addColorStop(0, '#ffdea984')
  glow.addColorStop(.22, '#ffc98936')
  glow.addColorStop(1, '#ffb78200')
  c.fillStyle = glow
  c.fillRect(x - 204, y - 204, 408, 408)
  c.fillStyle = '#fff5d5'
  c.beginPath()
  c.ellipse(x, y, 17, 16, 0, 0, Math.PI * 2)
  c.fill()
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function Skydome() {
  const sky = useSky()
  const map = useMemo(() => paintSky(sky), [sky])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh raycast={() => null} renderOrder={10}>
      <sphereGeometry args={[48, 64, 32]} />
      <meshBasicMaterial map={map} side={BackSide} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
  )
}
