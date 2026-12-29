import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const cube = new T.BoxGeometry()
const sphere = new T.SphereGeometry(1, 12, 8)
const shapes = new Map<string, T.BufferGeometry>()
const finishes = new Map<string, T.MeshStandardMaterial>()
const axis = new T.Vector3(0, 1, 0)
const v = new T.Vector3()

// Bias only the printed faces a few depth units toward the viewer. At the far
// end of a room their physical gap to the casing can be smaller than one depth step.
export const signFaceDepth = { polygonOffset: true, polygonOffsetUnits: -4 }

export function box(parent: T.Object3D, mat: T.Material, x: number, y: number, z: number,
                    width: number, height: number, depth: number, rx = 0, ry = 0, rz = 0) {
  const m = new T.Mesh(cube, mat)
  m.position.set(x,y,z)
  m.scale.set(width,height,depth)
  m.rotation.set(rx,ry,rz)
  parent.add(m)
  return m
}

export function slab(parent: T.Object3D, mat: T.Material, x: number, y: number, z: number,
                     w: number, h: number, d: number, radius: number, rx = 0, ry = 0, rz = 0) {
  const key = [w,h,d,radius].join('/')
  if (!shapes.has(key)) shapes.set(key, new RoundedBoxGeometry(w,h,d,1,radius))
  const m = new T.Mesh(shapes.get(key)!, mat)
  m.position.set(x,y,z)
  m.rotation.set(rx,ry,rz)
  parent.add(m)
  return m
}

export function rod(parent: T.Object3D, mat: T.Material, x1: number, y1: number, z1: number,
                    x2: number, y2: number, z2: number, radius: number, sides = 8) {
  const key = 'r'+sides
  if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(1,1,1,sides))
  const m = new T.Mesh(shapes.get(key)!, mat)
  v.set(x2-x1,y2-y1,z2-z1)
  m.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2)
  m.scale.set(radius,v.length(),radius)
  m.quaternion.setFromUnitVectors(axis,v.normalize())
  parent.add(m)
  return m
}

export function ball(parent: T.Object3D, mat: T.Material, x: number, y: number, z: number,
                     rx: number, ry: number, rz: number) {
  const m = new T.Mesh(sphere, mat)
  m.position.set(x,y,z)
  m.scale.set(rx,ry,rz)
  parent.add(m)
  return m
}

// What a painted part is made of: a layer of grains() in surface.ts.
export const grainKinds = ['plastic','wood','cloth','metal','stone','card','fur','bark'] as const
export type Grain = typeof grainKinds[number]
// Unless told, the finish gives it away: brown and half matt is wood, and so on.
const hsl = {h:0,s:0,l:0}
function guess(color: T.Color, roughness: number, metalness: number): Grain {
  if (metalness>=.5) return 'metal'
  if (roughness>=.94) return 'cloth'
  if (roughness>.86) return 'card'
  if (roughness>.83) return 'stone'
  color.getHSL(hsl)
  if (metalness===0 && roughness>=.42 && roughness<=.75 && hsl.h>.02 && hsl.h<.115 && hsl.s>.22 && hsl.l<.36) return 'wood'
  return roughness>.76 ? 'card' : 'plastic'
}

export function paint(color: T.ColorRepresentation, roughness=.65, metalness=.1, emissiveIntensity=0, grain?: Grain) {
  const k = [new T.Color(color).getHex(),roughness,metalness,emissiveIntensity,grain].join('/')
  if (!finishes.has(k)) {
    const m = new T.MeshStandardMaterial({
      color, roughness, metalness, emissive: color, emissiveIntensity
    })
    m.userData.grain = grain ?? guess(m.color, roughness, metalness)
    finishes.set(k, m)
  }
  return finishes.get(k)!
}

export function label(width: number, height: number, draw: (ctx: CanvasRenderingContext2D)=>void, glow=0) {
  const canvas = document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return new T.MeshStandardMaterial({
    map, emissiveMap: glow ? map : null, emissive:0xffffff, emissiveIntensity:glow, roughness:.53
  })
}

export const obstacles: {x: number,z: number,w: number,d: number,height:number,off?:boolean}[] = []

export function block(x: number, z: number, width: number, depth: number,height=4) {
  const o:typeof obstacles[number]={x,z,w:width/2,d:depth/2,height}
  obstacles.push(o)
  return o
}

export function random(seed: number) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296)
}
