// Which level this page shows: ?level=1, or Level 0 without it. Level 1 also has
// an open top storey, ?level=1&top, with a map of its own.
const query=new URLSearchParams(globalThis.location?.search)
export const level=query.get('level')==='1'?1:0
export const top=!!level&&query.has('top')
// The storey of Level 1 to start on. The last one below the open top is 1999.
export const lastStorey=1999
const asked=Number(query.get('storey'))
export const firstStorey=asked>=1&&asked<=lastStorey?Math.floor(asked):1997
export const fromTop=asked===lastStorey
