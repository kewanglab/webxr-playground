import { useXRMode } from '../core/hooks'
import { usePlaygroundTheme } from '../theme/PlaygroundThemeContext'

export function SharedScene() {
  const { xr, id } = usePlaygroundTheme()
  const ar = useXRMode() === 'immersive-ar' && id === 'default'

  return (
    <>
      <hemisphereLight
        color={ar ? '#8298A0' : xr.light.hemi.sky}
        groundColor={xr.light.hemi.ground}
        intensity={ar ? .56 : xr.light.hemi.intensity}
      />
      <directionalLight
        position={xr.light.key.position}
        intensity={ar ? 1.08 : xr.light.key.intensity}
        color={xr.light.key.color}
        castShadow
      />
    </>
  )
}
