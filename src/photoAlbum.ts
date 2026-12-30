import { say } from './items'

export type Photo={id?:number,at:number,blob:Blob,place:string,data:string}

const open=()=>new Promise<IDBDatabase>((done,fail)=>{
  const r=indexedDB.open('backrooms.photos',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true})
  r.onsuccess=()=>done(r.result)
  r.onerror=()=>fail(r.error)
})
let base:Promise<IDBDatabase>|undefined
async function store<T>(mode:IDBTransactionMode,act:(s:IDBObjectStore)=>IDBRequest<T>){
  const db=await (base??=open())
  return new Promise<T>((done,fail)=>{
    const t=db.transaction('photos',mode), r=act(t.objectStore('photos'))
    // Only once it is on the disk.
    t.oncomplete=()=>done(r.result)
    t.onerror=t.onabort=()=>fail(t.error)
  })
}

// The photos taken, kept in this browser until they are deleted.
export function album(on:{toggle:(open:boolean)=>void,trouble:()=>void}){
  const byId=<E extends HTMLElement>(id:string)=>document.getElementById(id) as E
  const dialog=byId<HTMLDialogElement>('album'), grid=byId('albumGrid'), big=byId<HTMLImageElement>('albumBig'), remove=byId<HTMLButtonElement>('albumDelete'), save=byId<HTMLAnchorElement>('albumSave')
  // Those the browser would not store last until the page is left.
  const loose:Photo[]=[]
  let all:Photo[]=[], urls:string[]=[], at=-1, sure=false
  const url=(b:Blob)=>{
    const u=URL.createObjectURL(b)
    urls.push(u)
    return u
  }
  const ask=(yes:boolean)=>{
    sure=yes
    remove.textContent=yes?say({zh:'確定刪除？無法復原',en:'Delete for good?'}):say({zh:'刪除',en:'Delete'})
  }
  function look(i:number){
    at=i
    ask(false)
    const p=all[i]
    dialog.dataset.view=p?'one':'all'
    if(!p)return
    big.src=(grid.children[i].firstElementChild as HTMLImageElement).src
    big.alt=p.place
    save.href=big.src
    save.download=`backrooms-${new Date(p.at).toISOString().slice(0,19).replace(/[T:]/g,'-')}.${p.blob.type.split('/')[1].replace('jpeg','jpg')}`
    byId('albumData').textContent=[new Date(p.at).toLocaleString(),p.place,p.data].filter(Boolean).join('　')
  }
  async function fill(){
    let kept:Photo[]=[]
    try{kept=await store('readonly',s=>s.getAll() as IDBRequest<Photo[]>)}catch(error){
      console.warn(error)
      on.trouble()
    }
    all=[...kept,...loose].sort((a,b)=>b.at-a.at)
    urls.forEach(URL.revokeObjectURL)
    urls=[]
    dialog.dataset.empty=String(!all.length)
    grid.replaceChildren(...all.map((p,i)=>{
      const b=document.createElement('button'), img=document.createElement('img')
      b.type='button'
      img.src=url(p.blob)
      img.alt=p.place+' '+new Date(p.at).toLocaleString()
      img.loading='lazy'
      b.append(img)
      b.onclick=()=>look(i)
      return b
    }))
    look(-1)
  }
  const back=()=>{at<0?dialog.close():look(-1)}
  byId('albumBack').onclick=back
  dialog.addEventListener('cancel',e=>{
    e.preventDefault()
    back()
  })
  dialog.addEventListener('close',()=>{
    big.removeAttribute('src')
    grid.replaceChildren()
    urls.forEach(URL.revokeObjectURL)
    urls=[]
    on.toggle(false)
  })
  remove.onclick=async()=>{
    if(!sure)return ask(true)
    const p=all[at]
    try{
      if(p.id===undefined)loose.splice(loose.indexOf(p),1)
      else await store('readwrite',s=>s.delete(p.id!))
    }catch(error){
      console.warn(error)
      on.trouble()
    }
    await fill()
  }
  return {
    get open(){return dialog.open},
    async show(){
      if(dialog.open)return
      dialog.showModal()
      on.toggle(true)
      await fill()
    },
    async add(p:Photo){
      try{await store('readwrite',s=>s.add(p))}catch(error){
        console.warn(error)
        loose.push(p)
        on.trouble()
      }
    },
    key(code:string){
      if(code==='KeyL')dialog.close()
      else if(at>=0&&/^Arrow(Left|Right)$/.test(code))look(Math.min(all.length-1,Math.max(0,at+(code==='ArrowLeft'?-1:1))))
    }
  }
}
