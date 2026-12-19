import type { LabId } from './labs'
import type { PlaygroundThemePreset, ShellTheme } from './playgroundTheme'

export const tidalBriefs: Record<LabId, string> = {
  selection: 'Light the pearl beacons that guide the mantas home.',
  placement: 'Place a survey crystal to mark the migration route.',
  manipulation: 'Calibrate the tide gauge or arrange a miniature reef.',
  locomotion: 'Follow the tide markers to the listening gate.',
}

const coral = '#FF8058'
const aqua = '#69F5E2'
const amber = '#FFD390'
const ivory = '#FFF6DC'
const enamel = '#113443'
const ink = '#071D31'

export function tidalArchive(base: ShellTheme): PlaygroundThemePreset {
  return {
    id: 'tidal-archive',
    label: 'Tidal Archive',
    shell: {
      ...base,
      bg: { canvas: '#092734', elevated: '#103645', subtle: '#0B222F' },
      border: { subtle: '#28505D', default: '#497781' },
      text: { primary: '#EDF9F5', muted: '#ADD3D5', inverse: ink },
      accent: { primary: '#72E2D0', primaryHover: '#A0F9E8', soft: '#1F5961' },
      focus: { ring: amber },
      state: { success: aqua, warning: amber, danger: '#FF997F' },
      shadow: { soft: 'rgba(1, 15, 28, .32)' },
      overlay: { scrim: 'rgba(1, 15, 28, .6)' },
    },
    xr: {
      void: { clear: ink },
      skydome: { top: '#87EEE2', horizon: '#0A4566', bottom: ink },
      fog: { color: '#0B4262', near: 3.5, far: 22 },
      floor: { albedo: '#102F44', emissive: '#052238' },
      grid: { cell: '#195468', section: '#398C92' },
      light: {
        key: { color: '#FFF4DF', intensity: 2.38, position: [-4, 6, 3.5] },
        hemi: { sky: '#AEF4FF', ground: '#567792', intensity: 1.28 },
      },
      accent: { cyan: aqua, amber, orange: coral, mustard: '#E2AC67', stone: '#579598', seal: enamel },
      hud: {
        panelFill: ink,
        panelOpacity: 0.86,
        panelBorder: aqua,
        textPrimary: ivory,
        textMetric: aqua,
        textMuted: '#BFE5E8',
      },
      ar: { stroke: aqua, opacity: 0.5 },
      arch: {
        stone: '#39797D',
        rim: amber,
        rimSoft: aqua,
        haloOuter: aqua,
        haloOuterOp: 0.23,
        haloOuterTube: 0.04,
        haloInner: amber,
        haloInnerOp: 0.18,
        haloInnerTube: 0.02,
      },
      orb: {
        idle: { core: ivory, mid: coral, rim: enamel, base: coral },
        targeted: {
          core: ivory,
          mid: coral,
          rim: enamel,
          base: coral,
          ring: { color: amber, opacity: 0.9 },
          ringOuter: { color: ivory, opacity: 0.58 },
        },
        confirmed: {
          core: ivory,
          mid: aqua,
          rim: enamel,
          base: aqua,
          halo: { color: aqua, opacity: 0.35 },
        },
      },
      affordance: {
        rayArrow: { color: amber, opacity: 0.88 },
        pinchCalipers: { color: amber, opacity: 0.92 },
        touchRing: { color: aqua, opacity: 0.86 },
        controllerRay: { color: amber, opacity: 0.88 },
        proximityRing: { color: aqua, opacity: 0.55 },
        dockEmpty: { color: amber, opacity: 0.62 },
        dockActive: { color: aqua, opacity: 0.8 },
      },
      glow: {
        archRim: { shadowBlur: 0, strokeWidth: 3 },
        hudBorder: { shadowBlur: 0, strokeWidth: 1.4 },
      },
      locomotion: { destinationBloom: { color: aqua, opacity: 0.36 } },
    },
    labAccents: {
      selection: { primary: coral, secondary: amber },
      placement: { primary: aqua, secondary: amber },
      locomotion: { primary: aqua, secondary: amber },
      manipulation: { primary: coral, secondary: '#50CFC2' },
    },
  }
}
