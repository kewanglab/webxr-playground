import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { usePlaygroundStore } from '../../app/store'
import { randomSequence, useSky, type Sky } from './Skydome'

// A brushed, graduated instrument plate beneath the gateway. The contact
// shadows and reflected lamplight share its texture, with no shadow maps.
function dial(sky: Sky) {
  const day = sky === 'day'
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.translate(512, 512)
  const random = randomSequence(73)
  const paint = c.createRadialGradient(0, 0, 30, 0, 0, 512)
  paint.addColorStop(0, day ? '#b5d7bb' : '#544051')
  paint.addColorStop(.58, day ? '#94c8b1' : '#373044')
  paint.addColorStop(.94, day ? '#78b8a2' : '#252338')
  paint.addColorStop(1, day ? '#a7d9bd' : '#403448')
  c.fillStyle = paint
  c.fillRect(-512,-512,1024,1024)
  const ring = (r: number, width: number, color: string) => {
    c.beginPath()
    c.arc(0, 0, r, 0, 2*Math.PI)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  for (let i = 0; i < 850; i++) {
    ring(random()*510, .65, random() > .5 ? '#ffffff09' : '#100a1c10')
  }
  const brass = day ? '#ffefb3' : '#d49a73'
  ring(504, 7, '#19132366')
  ring(499, 3, brass)
  ring(486, 1.5, brass)
  ring(449, 2, brass)
  ring(436, 1.5, '#ffe4c24a')
  ring(304, 3, '#20192e50')
  ring(300, 1, '#ffe4c26e')
  for (let i = 0; i < 180; i++) {
    c.rotate(Math.PI / 90)
    const major = i % 15 === 0
    c.fillStyle = major ? '#fff2ce' : brass
    c.fillRect(-1,455, major ? 4 : 1.5, major ? 25 : i % 5 ? 7 : 16)
    if (major) {
      c.fillStyle = '#170f2338'
      c.fillRect(0,305,2,129)
    }
  }
  for (const x of [-230,230]) {
    const light = c.createRadialGradient(x,0,10,x,0,196)
    light.addColorStop(0, '#ffca81c0')
    light.addColorStop(1, '#ff8c5500')
    c.fillStyle = light
    c.fillRect(x-196,-196,392,392)
    c.shadowColor = '#100918b0'
    c.shadowBlur = 22
    c.fillStyle = '#23152880'
    c.fillRect(x-52,-52,104,104)
    c.shadowBlur = 0
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function Astrolabe() {
  const sky = useSky()
  const route = usePlaygroundStore(s => s.currentLab === 'locomotion')
  const map = useMemo(() => dial(sky), [sky])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh position={[0,.0005,route ? -12.2 : -2.5]} rotation={[-Math.PI/2,0,0]} raycast={() => null}>
      <circleGeometry args={[4,128]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}
