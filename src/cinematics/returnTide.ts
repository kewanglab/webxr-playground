import { deriveYawPitchDeg, type Keyframe } from './director'

type Point = [number, number, number]

// Each shot starts in its own lab's coordinates. Keep the target in the
// centre while the camera moves, with a short dip to black on lab changes.
function shot(
  lab: Keyframe['lab'],
  caption: string,
  eye: Point,
  end: Point,
  target: Point,
  fov: number,
): Keyframe {
  const start = deriveYawPitchDeg(eye, target)
  return {
    lab,
    caption,
    fromPosX: eye[0],
    fromPosY: eye[1],
    fromPosZ: eye[2],
    fromYawDeg: start.yawDeg,
    fromPitchDeg: start.pitchDeg,
    fromFov: fov,
    posX: end[0],
    posY: end[1],
    posZ: end[2],
    fov,
    ...deriveYawPitchDeg(end, target),
    tweenMs: 4200,
    holdMs: 800,
    fadeInMs: 440,
    fadeOutMs: 450,
  }
}

const frames: Keyframe[] = [
  {
    lab: 'locomotion',
    themePresetId: 'tidal-archive',
    posX: -0.52,
    posY: 1.04,
    posZ: -9.1,
    yawDeg: 8,
    pitchDeg: 10,
    fov: 69,
    caption: 'Last spring, two mantas passed beneath our observatory.',
    tweenMs: 0,
    holdMs: 5000,
    fadeInMs: 900,
    fadeOutMs: 450,
  },
  shot(
    'manipulation',
    'Tonight the tide gauge picked up a third pulse.',
    [0.17, 1.62, -0.26],
    [0.06, 1.61, -0.3],
    [0, 1.56, -0.7],
    33,
  ),
  shot(
    'selection',
    'We lit the pearl beacons.',
    [-0.36, 1.44, 0.14],
    [-0.23, 1.44, 0.08],
    [-0.3, 1.32, -0.55],
    37,
  ),
  shot(
    'placement',
    'The survey crystals marked a safe channel.',
    [0.11, 1.51, -0.74],
    [-0.05, 1.52, -0.68],
    [-0.25, 1.42, -1.2],
    26,
  ),
  shot(
    'locomotion',
    'Two familiar shadows swept over the reef.',
    [0, 1.38, 1.2],
    [0, 1.72, -1.05],
    [0, 3.1, -9],
    79,
  ),
  {
    ...shot(
      'locomotion',
      'And just behind them, a calf.',
      [-0.36, 2.61, -4.65],
      [-1.54, 2.74, -5.85],
      [-1.85, 4.86, -10.02],
      59,
    ),
    fadeOutMs: 0,
  },
  // Leave the viewer with a clear, living panorama at the end.
  { lab: 'locomotion', view: 'headset', pitchDeg: 9, fov: 85, tweenMs: 3000, holdMs: 0 },
]

export function returnTide(): Keyframe[] {
  if (typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return frames
  }
  return frames.map((f) => ({ ...f, tweenMs: 0, holdMs: f.holdMs + f.tweenMs }))
}
