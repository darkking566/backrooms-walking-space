import { level, top } from './level'

// The map that this page shows. Only that one is built.
const map=top?await import('./roof'):level?await import('./level1'):await import('./layout')
export const {
  blocked, boxTop, carpetAt, ceilingAt, dryCarpet, exit, finds, glimmer, groundAt, half, haunts, hazardAt, height, inGlimmer, inManila, inWater,
  isDark, lamps, manilaTable, moving, movers, nearManila, passage, pitAt, pitDepth, places, redSign, reset, sceneAt, sounds, spawn, steep, thickCarpet, walls
}=map
// Only Level 1 has these.
export const {tints=[],wetness}=map as Partial<typeof import('./none')>
