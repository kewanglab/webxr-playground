import type { Keyframe } from './director'
import { conceptB } from './conceptB'
import { returnTide } from './returnTide'

export const directorPresets: Record<string, Keyframe[]> = {
  'concept-b': conceptB,
}

export function getDirectorPreset(id: string): Keyframe[] | null {
  if (id === 'return-tide') return returnTide()
  return directorPresets[id] ?? null
}
