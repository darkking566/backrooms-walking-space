import { say } from './items'
import { controls, nearest, tabs, type Key, type Settings } from './photoKit'

const word=([zh,en]:readonly [string,string])=>say({zh,en})
export const reading=(s:Settings,key:Key)=>{
  const c=controls.get(key)!, v=s[key]
  if(c.kind==='switch')return ''
  if(c.kind==='choice')return word(c.of.find(([o])=>o===v)![1])
  return c.text?c.text(v as number):String(v)
}

// The settings of the camera, one row each, made from the list in src/photoKit.ts.
export function photoPanel(settings:Settings,set:(key:Key,value:Settings[Key])=>void,standard:(key:Key)=>void){
  const heads=document.getElementById('photoTabs')!, body=document.getElementById('photoRows')!
  let shown=tabs[0].id
  const sync:(()=>void)[]=[]
  function build(){
    sync.length=0
    heads.replaceChildren(...tabs.map(t=>{
      const b=document.createElement('button')
      b.type='button'
      b.setAttribute('role','tab')
      b.setAttribute('aria-selected',String(t.id===shown))
      b.textContent=word(t.name)
      b.onclick=()=>{
        shown=t.id
        build()
        ;(heads.querySelector('[aria-selected=true]') as HTMLElement).focus()
      }
      return b
    }))
    body.scrollTop=0
    body.replaceChildren(...tabs.find(t=>t.id===shown)!.controls.map(c=>{
      const row=document.createElement('label'), name=document.createElement('span'), {key}=c
      name.textContent=word(c.name)
      row.className='photoRow '+c.kind
      row.append(name)
      if(c.kind==='choice'){
        const select=document.createElement('select')
        select.append(...c.of.map(([v,text])=>new Option(word(text),String(v))))
        select.onchange=()=>set(key,c.of[select.selectedIndex][0])
        sync.push(()=>{select.selectedIndex=c.of.findIndex(([v])=>v===settings[key])})
        row.append(select)
        return row
      }
      const input=document.createElement('input')
      if(c.kind==='switch'){
        input.type='checkbox'
        input.onchange=()=>set(key,input.checked)
        sync.push(()=>{input.checked=settings[key] as boolean})
        row.append(input)
        return row
      }
      const out=document.createElement('output')
      input.type='range'
      const list=c.kind==='stops'?c.stops:undefined
      Object.assign(input,c.kind==='stops'?{min:0,max:c.stops.length-1,step:1}:{min:c.min,max:c.max,step:c.step})
      input.oninput=()=>set(key,list?list[+input.value]:+input.value)
      row.ondblclick=()=>standard(key)
      sync.push(()=>{
        const v=settings[key] as number
        input.value=String(list?list.indexOf(nearest(list,v)):v)
        out.textContent=reading(settings,key)
        input.setAttribute('aria-valuetext',out.textContent)
      })
      row.append(out,input)
      return row
    }))
    refresh()
  }
  const refresh=()=>{for(const f of sync)f()}
  addEventListener('languagechange',build)
  build()
  return {refresh}
}
