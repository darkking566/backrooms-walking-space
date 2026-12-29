import type * as T from 'three'

// What a landmark builds with. Coordinates are metres from the middle of its
// area, with the entrance ('f') towards +z; src/layout.ts turns it into place.
export type SoundKind='tick'|'phone'|'drip'|'fire'|'static'|'musicbox'|'spark'|'piano'|'gurgle'|'wind'|'engine'|'bird'|'bell'
// Where the map moves the walker (x, and z as y) and says how far that turned
// them, in the dark or unseen; or where another page goes on.
export type Passage={href:string}|{blink:boolean,move:(pos:{x:number,y:number})=>number}
export type Side='f'|'b'|'l'|'r'
export type View={x:number,z:number,yaw:number,pitch:number,half:number}
export type Mover={x:number,y:number,z:number,turn:number,make:(g:T.Group)=>void,update:(g:T.Group,t:number,me:{x:number,z:number},view:View,dt:number)=>void}
// Level 1 has lamps of several makes. They stay lit in a blackout if steady.
export type LevelOneLamp={kind?:'tube'|'batten'|'box'|'spot'|'hang',tone?:'warm'|'cold'|'gold',power?:number,turn?:number,steady?:boolean,on?:boolean}
export type Kit={
  g:T.Group
  // Middle in the world, the way it is turned, half its inner size, and the ceiling.
  x:number, z:number, turn:number, W:number, D:number, h:number
  rand:()=>number
  // Something to walk around.
  block:(x:number,z:number,w:number,d:number,h?:number)=>void
  // Papered wall, floor to ceiling unless told otherwise. Faces belong on half metres.
  wall:(x0:number,x1:number,z0:number,z1:number,y0?:number,y1?:number)=>void
  // Raised floor: level at y0, or sloping from y0 at z0 to y1 at z1.
  rise:(x0:number,x1:number,z0:number,z1:number,y0:number,y1?:number)=>void
  pit:(x:number,z:number,r:number)=>void
  water:(x0:number,x1:number,z0:number,z1:number)=>void
  hazard:(how:'red'|'shock',x0:number,x1:number,z0:number,z1:number)=>void
  lamp:(x:number,z:number,o?:{y?:number,warm?:boolean,red?:number}&LevelOneLamp)=>void
  // Covers the inside of the walls.
  line:(mat:T.Material,y1?:number)=>void
  floor:(mat:T.Material,x0?:number,x1?:number,z0?:number,z1?:number)=>void
  sound:(kind:SoundKind,x:number,z:number)=>void
  // The whole floor plan in miniature.
  plan:(g:T.Group,scale:number,y:number)=>void
  move:(x:number,y:number,z:number,turn:number,make:Mover['make'],update:Mover['update'])=>void
}
export type Scene={
  id:string, zh:string, en:string
  // Size in rooms of 4 m, ceiling height, and doorways as [side, room along it].
  w:number, d:number, h?:number, doors?:[Side,number][], arch?:boolean
  light?:'panel'|'warm'|'few'|'none'
  // Level 1: what its walls, floor and ceiling are made of, by name in src/model1.ts.
  look?:[wall:string,floor:string,over:string]
  build:(k:Kit)=>void
}
