import {type State,key} from './model'
import {inventory,bytes,maxBytes,archived,fields} from './adminData'
const uuid=/^[a-f0-9-]{36}$/
const imageIds=(d:State)=>[...new Set([...d.cards,...d.ideas].map(c=>c.cover).filter(c=>uuid.test(c)))]
function check(ok:unknown):asserts ok {if(!ok)throw Error('Format cadangan tidak valid. Gunakan file JSON dari Content Studio.')}
const strings=(a:unknown):a is string[]=>Array.isArray(a)&&a.every(v=>typeof v==='string')
const unique=(a:string[])=>new Set(a).size===a.length
const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))
const xy=(x:{x?:number,y?:number})=>[x.x,x.y].every(v=>v===undefined||Number.isFinite(v))
function text(o:object,keys:string[]){
 check(o&&typeof o==='object'&&keys.every(k=>typeof o[k as keyof typeof o]==='string'))
}
export function validate(value:unknown):State{
 const d=value as State
 check(d&&typeof d.brand==='string'&&[d.cards,d.ideas,d.metrics,d.products,d.notes,d.research].every(Array.isArray))
 const {cards,ideas,metrics,products,notes,research,brand,archivedSkus=[],archivedRefs=[]}=d
 check(strings(archivedSkus)&&strings(archivedRefs))
 for(const group of [cards,ideas,metrics,notes,research]) {
  for(const item of group){text(item,['id']);check(item.id.trim())}
  check(unique(group.map(item=>item.id)))
 }
 for(const p of products){text(p,[...fields]);check(key(p.sku))}
 check(unique(products.map(p=>key(p.sku))))
 for(const c of [...cards,...ideas]){
  text(c,['title','format','date','sku','cover','hook','body','cta','target','pillar'])
  check(date(c.date)&&[0,1,2,3].includes(c.stage)&&strings(c.checks)&&xy(c)&&(!c.cover||/^[0-5]$/.test(c.cover)||uuid.test(c.cover)))
  check((c.arch===undefined||typeof c.arch==='boolean')&&(c.url===undefined||typeof c.url==='string'))
 }
 for(const n of notes){text(n,['text','month']);check(xy(n)&&date(n.month+'-01'))}
 for(const m of metrics){text(m,['date','title','paid']);check(date(m.date)&&[m.views,m.shares,m.saves,m.reach].every(Number.isFinite))}
 for(const r of research){
  text(r,['title','sku','type','url','body'])
  check(!r.url||/^https?:\/\//i.test(r.url))
 }
 const data={cards,ideas,metrics,products,notes,research,brand,archivedSkus,archivedRefs}
 check(inventory(data).some(p=>!archived(data,p)))
 if(bytes(data)>maxBytes)throw Error('Cadangan melebihi batas workspace 1,6 MB.')
 return data
}
const coverPath=(id:string)=>'/api/cover?id='+id
type Images=Record<string,string>
export async function backup(d:State){
 const images:Images={}
 let length=0
 for(const id of imageIds(d)){
  const res=await fetch(coverPath(id))
  if(!res.ok)throw Error('Cover tidak tersedia. Coba lagi atau unduh JSON tanpa gambar di Panduan.')
  const blob=await res.blob()
  length+=blob.size
  if(length>36_000_000)throw Error('Total cover di atas 36 MB. Gunakan Unduh data kerja di Panduan untuk JSON tanpa gambar.')
  images[id]=await new Promise<string>((resolve,reject)=>{
   const f=new FileReader()
   f.onload=()=>resolve(String(f.result));f.onerror=()=>reject(Error('Gagal membaca cover.'));f.readAsDataURL(blob)
  })
 }
 return JSON.stringify({studio:1,created:new Date().toISOString(),data:d,images})
}
export async function previewBackup(file:File){
 if(file.size>52_000_000)throw Error('Ukuran cadangan maksimal 52 MB.')
 const parsed=JSON.parse(await file.text())
 const data=validate(parsed?.studio===1?parsed.data:parsed)
 const images:Images=parsed?.studio===1?parsed.images:{}
 check(images&&typeof images==='object')
 for(const id of imageIds(data)){
  if(parsed?.studio===1){
    const src=images[id]
    check(typeof src==='string'&&src.length<5_334_000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(src))
  }else if(!(await fetch(coverPath(id))).ok)throw Error('Cover dari cadangan lama tidak ditemukan di staging ini.')
 }
 return {data,images,filename:file.name,count:imageIds(data).length}
}
export type Preview=Awaited<ReturnType<typeof previewBackup>>
export async function restore(p:Preview){
 const data=structuredClone(p.data)
 for(const id of imageIds(data)){
  if(!p.images[id])continue
  const res=await fetch(coverPath(id))
  if(res.ok)continue
  if(res.status!==404)throw Error('Pemeriksaan cover gagal.')
  const [prefix,base64]=p.images[id].split(',')
  const blob=Uint8Array.from(atob(base64),v=>v.charCodeAt(0))
  const up=await fetch('/api/cover',{method:'POST',body:blob,headers:{'Content-Type':prefix.slice(5,-7)}})
  if(!up.ok)throw Error('Cover tidak valid atau gagal diunggah. Data kerja belum diganti.')
  const result=await up.json()
  for(const c of [...data.cards,...data.ideas])if(c.cover===id)c.cover=result.id
 }
 return validate(data)
}
