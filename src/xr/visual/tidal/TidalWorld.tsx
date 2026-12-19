import { Bioluminescence } from './Bioluminescence'
import { readCaptureMode, readDirectorPaused, readDirectorPresetId } from '../../../app/captureOptions'
import { Suspense, useEffect } from 'react'
import { useLoader } from '@react-three/fiber'
import { BackSide, SRGBColorSpace, TextureLoader } from 'three'
import { usePlaygroundStore } from '../../../app/store'
import { Batch, tau } from './batch'
import { Migration } from './Migration'
import { reef } from './reef'
import { StaticModel } from './Station'

const assets = `${import.meta.env.BASE_URL}assets/tidal/`

function terrace() {
  const b = new Batch()
  b.patch(48, 6, (u, t) => {
    const x = Math.sin(u * tau) * t * 36
    const z = Math.cos(u * tau) * t * 36 - 5.5
    b.vertex(
      x,
      -0.008,
      z,
      '#0d354e',
      0.64 + 0.21 * Math.sin(5 * u * tau + t * 6) + 0.19 * Math.cos(13 * u * tau),
    )
  })
  return b.finish()
}

function Causeway() {
  const path = useLoader(TextureLoader, `${assets}causeway.webp`)
  path.colorSpace = SRGBColorSpace
  path.anisotropy = 4
  useEffect(() => () => path.dispose(), [path])
  return (
    <mesh position={[0, -0.002, -4]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
      <planeGeometry args={[5, 12]} />
      <meshBasicMaterial map={path} toneMapped={false} />
    </mesh>
  )
}

function WaterAndMosaic({ route }: { route: boolean }) {
  const [water, tiles] = useLoader(TextureLoader, [`${assets}lightwell.webp`, `${assets}mosaic.webp`])
  water.colorSpace = tiles.colorSpace = SRGBColorSpace
  tiles.anisotropy = 4
  useEffect(
    () => () => {
      water.dispose()
      tiles.dispose()
    },
    [water, tiles],
  )
  return (
    <>
      <mesh position={[0, 1.5, -5]} raycast={() => null} renderOrder={10}>
        <sphereGeometry args={[52, 64, 32]} />
        <meshBasicMaterial map={water} side={BackSide} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
      <mesh
        position={[0, 0.001, route ? -12.2 : -2.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <circleGeometry args={[4.8, 128]} />
        <meshBasicMaterial map={tiles} toneMapped={false} />
      </mesh>
    </>
  )
}

export function TidalWorld() {
  const story = readDirectorPresetId() === 'return-tide'
  const moving =
    usePlaygroundStore((s) => s.reefMotion) &&
    readCaptureMode() !== 'scene' &&
    !(story && readDirectorPaused())
  const route = usePlaygroundStore((s) => s.currentLab === 'locomotion')
  return (
    <>
      <Suspense fallback={null}>
        <WaterAndMosaic route={route} />
      </Suspense>
      <StaticModel build={terrace} />
      <StaticModel build={reef} />
      <Migration moving={moving} story={story} />
      <Bioluminescence moving={moving} route={route} />
      {route && (
        <Suspense fallback={null}>
          <Causeway />
        </Suspense>
      )}
    </>
  )
}
