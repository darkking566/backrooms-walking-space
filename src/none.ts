import type { block } from './parts'

// What only Level 0 has. On the other maps it lies out of reach.
const nowhere=-9999
export const manilaTable={x:nowhere,z:nowhere}, redSign=manilaTable, glimmer={...manilaTable,nx:0,nz:1,w:1}
export const dryCarpet=[nowhere,nowhere,nowhere,nowhere], thickCarpet=dryCarpet
// Patches where the failing lamps have another colour: x0, x1, z0, z1 and the colour.
export const tints:number[][]=[]
export const wetness:Uint8Array<ArrayBuffer>|undefined=undefined
export const inManila=(_x:number,_z:number)=>false, inGlimmer=inManila, isDark=inManila, nearManila=(_x:number,_z:number)=>0
export const steep=(_x0:number,_z0:number,_x1:number,_z1:number)=>false
export const hazardAt=(_x:number,_z:number):{how:'red'|'shock'}|undefined=>undefined
export const moving:{x:number,z:number,alongX:boolean,wall:ReturnType<typeof block>}[]=[]
export const carpetAt=(_x:number,_z:number)=>({wood:true,wet:0,thick:0,sticky:0})
