import {dispatch,read as fromStore,write as save} from './store'
import baseline from '../src/baseline.json'
import {type MarketData,type Rival,brand} from '../src/market'
import {indexes,readPage,permitted,parseHTML,discover,productURL} from '../src/crawl'
export const dynamic='force-dynamic'
type Row={url:string,checked:number,data:string|null,status:string}
const out=(payload:unknown,status=200)=>Response.json(payload,{status,headers:{'Cache-Control':'no-store, private'}})
const isPolicy=(s:string)=>s.endsWith('/robots.txt')
const file='staging/market.json'
const dataset=()=>fromStore<Row[]>(file,[])
const asMap=(rows:Row[])=>new Map(rows.map(r=>[r.url,r]))
const all=async()=>asMap((await dataset()).value)
const read=(row?:Row)=>row?.data?JSON.parse(row.data):null
function state(rows:Map<string,Row>):MarketData{
 const items=new Map<string,Rival>((baseline as Rival[]).map(x=>[x.url,x]))
 const pending=new Set<string>()
 const records=[...rows.values()].filter(x=>!isPolicy(x.url))
 for(const row of records){
 const value=read(row)
 if(!value)continue
 if(indexes.includes(row.url)){for(const url of value)if(productURL(url,row.url)===url)pending.add(url)}
 else if(value.url===row.url)items.set(row.url,value)
 }
 return {items:[...items.values()],pending:[...pending].filter(u=>!items.has(u)).slice(0,50),issues:records.filter(x=>x.status!=='ok').map(x=>({url:x.url,reason:x.status,checked:x.checked})),checked:Math.max(0,...records.map(x=>x.checked)),scanned:records.filter(x=>x.status==='ok'&&!indexes.includes(x.url)).length}
}
async function commit(rows:Map<string,Row>){
 if(!rows.size)return
 for(let i=0;i<4;i++){
 const {value,etag}=await dataset()
 const latest=asMap(value)
 for(const [url,entry] of rows){
 const old=latest.get(url)
 if(!old||old.checked<=entry.checked)latest.set(url,{...entry,data:entry.data??old?.data??null})
 }
 if(await save(file,[...latest.values()],etag))return
 }
 throw Error('Concurrent cache update')
}
async function refresh(u:string,rows:Map<string,Row>,manual:boolean,updates:Map<string,Row>){
 const write=async(url:string,checked:number,status:string,data?:unknown)=>updates.set(url,{url,checked,status,data:data===undefined?null:JSON.stringify(data)})
 const now=Date.now(),last=rows.get(u)
 const ttl=manual?900000:last?.status==='ok'?7*86400000:3600000
 if(last&&now-last.checked<ttl)return 'cache'
 const policy=new URL('/robots.txt',u).href
 try{
 const old=rows.get(policy)
 let robots=read(old)
 if(!old||now-old.checked>86400000||old.status!=='ok'){
 if(old&&old.status!=='ok'&&now-old.checked<900000)throw Error('Policy')
 try{robots=await readPage(policy,true);await write(policy,now,'ok',robots)}
 catch{await write(policy,now,'Batas akses');throw Error('Policy')}
 }
 if(!permitted(robots,u))throw Error('Dibatasi robots.txt')
 const html=await readPage(u)
 const isList=indexes.includes(u)
 const value=isList?discover(html,u):parseHTML(html,u,new Date(now).toISOString())
 if(!value||Array.isArray(value)&&!value.length)throw Error('Data belum terbaca')
 await write(u,now,'ok',value)
 return 'ok'
 }catch(err){
 const msg=(err as Error).message
 const status=/^(HTTP \d+|Dibatasi robots\.txt|Data belum terbaca|Format berbeda)$/.test(msg)?msg:msg==='Policy'?'Aturan akses belum terbaca':'Koneksi gagal'
 await write(u,now,status)
 return 'failed'
 }
}
export async function GET(){return out(state(await all()))}
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.includes('application/json'))return out({},403)
 const raw=await req.text()
 if(raw.length>1500)return out({},400)
 const {urls,manual}=JSON.parse(raw)
 if(!Array.isArray(urls)||!urls.length||urls.length>2)return out({},400)
 const rows=await all(),catalog=state(rows)
 const allowed=new Set([...indexes,...catalog.items.map(x=>x.url),...catalog.pending])
 if(!urls.every(x=>allowed.has(x))||new Set(urls.map(brand)).size!==urls.length)return out({},400)
 const updates=new Map<string,Row>()
 const results=await Promise.all(urls.map(u=>refresh(u,rows,manual===true,updates)))
 await commit(updates)
 return out({data:state(await all()),results})
}

export default dispatch({GET,POST})
