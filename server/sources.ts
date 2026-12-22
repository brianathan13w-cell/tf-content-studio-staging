import {related} from '../src/sources'
import {dispatch} from './store'
const signals:Record<string,RegExp>={
 'Latihan di rumah':/di rumah|home gym|home office|rumahan/i,
 'Hybrid race':/hybrid race|hyrox/i,'Full body':/full.body|seluruh (otot )?tubuh/i,
 'Resistansi udara':/air resistance|fan resistance|resistansi udara/i,
 'Tanjakan':/incline|tanjakan/i,'Desain ringkas':/compact|lipat|hemat ruang|portabel/i,
 'Garansi':/garansi|warranty/i,'Monitor':/monitor|lcd|display/i,
 'Variasi gerak':/variasi|multifungsi/i,'Konektivitas':/bluetooth|kinomap|fitshow|iFIT\b/i,
 'Latihan terukur':/watt|rpm|tracking|jarak/i
}
async function inspect({url,id}:{url:string,id:number}){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),5200)
 try{
 const r=await fetch(url,{signal:ctl.signal,redirect:"manual",headers:{Accept:"text/html"}})
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html')||!r.body)return null
 const reader=r.body.getReader(),decoder=new TextDecoder()
 let raw=''
 try{while(raw.length<620000){const b=await reader.read();if(b.done)break;raw+=decoder.decode(b.value,{stream:true})}}finally{void reader.cancel().catch(()=>{})}
 const html=raw.replace(/<(script|style|noscript|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
 const clean=(s:string)=>s.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/(&[^; ]{1,12};|\s)+/g,' ').trim()
 const title=clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||html.match(/<title\b[^>]*>([^<]+)</i)?.[1]||'')
 if(!title||/just a moment|captcha|access denied|error |404|robot|not found|blocked|please wait|connection failed|forbidden/i.test(title))return null
 const excerpt=clean(html.slice(Math.max(0,html.search(/<h1\b/i)),undefined)).slice(0,3400)
 const tags=Object.entries(signals).filter(([,regex])=>regex.test(excerpt)).map(([tag])=>tag)
 return {id,title:title.split(/\s+/).slice(0,15).join(' ').slice(0,142),tags,at:new Date().toISOString()}
 }catch{return null}finally{clearTimeout(timer)}
}
export async function GET(req:Request){
 const group=new URL(req.url).searchParams.get('group')||''
 const items=related(group).slice(0,3)
 return Response.json((await Promise.all(items.map(inspect))).filter(Boolean),{headers:{'cache-control':'private,no-store'}})
}
export default dispatch({GET})
