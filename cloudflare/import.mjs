// Run on a trusted local machine only. Source is read-only. Never import into a used target.
import {get} from '@vercel/blob'
import {deepStrictEqual} from 'node:assert'
import {pathToFileURL} from 'node:url'
export async function transfer(source,origin,secret,send=fetch) {
  const auth='Basic '+Buffer.from('studio:'+secret).toString('base64')
  async function call(path,body,mime='application/json'){
    const res=await send(origin+path,{redirect:'error',method:body?'POST':'GET',body,
      headers:{Authorization:auth,...(body?{Origin:origin,'Content-Type':mime}:{})}})
    if(!res.ok)throw Error('Target '+path.split('?')[0]+' HTTP '+res.status)
    return res
  }
  const h=await (await call('/api/health')).json()
  if(h.platform!=='Cloudflare Pages'||h.storage!=='ready'||h.environment!=='staging')throw Error('Unexpected target')
  const current=await (await call('/api/data')).json()
  if(current.rev!==0||current.data!==null)throw Error('Target is not empty. Nothing overwritten.')
  const src=await source('staging/workspace.json')
  if(!src){console.log('No saved workspace. No changes.');return}
  const {data,rev}=await src.json()
  const ids=new Map()
  for(const item of [...data.cards,...data.ideas]){
    if(!item.cover||item.cover.length<=2)continue
    const id=item.cover
    if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Unknown cover format')
    if(!ids.has(id)){
      const original=await source('staging/covers/'+id)
      if(!original)throw Error('Source cover missing')
      const bytes=Buffer.from(await original.arrayBuffer())
      const {id:newId}=await (await call('/api/cover',bytes,original.headers.get('content-type'))).json()
      const target=Buffer.from(await (await call('/api/cover?id='+newId)).arrayBuffer())
      if(Buffer.compare(bytes,target)!==0)throw Error('Cover integrity check failed')
      ids.set(id,newId)
    }
    item.cover=ids.get(id)
  }
  const fresh=await (await source('staging/workspace.json')).json()
  if(fresh.rev!==rev)throw Error('Source changed. Stop editing before retrying.')
  await call('/api/data',JSON.stringify({data,rev:0}))
  const copy=await (await call('/api/data')).json()
  try{deepStrictEqual(copy,{rev:1,data})}catch{throw Error('Workspace verification failed. Inspect destination before retrying.')}
  console.log('Verified workspace and '+ids.size+' covers. Source unchanged.')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {PAGES_URL,STUDIO_PASSWORD,BLOB_READ_WRITE_TOKEN,CONFIRM_TARGET}=process.env
  if(!PAGES_URL||!STUDIO_PASSWORD||!BLOB_READ_WRITE_TOKEN)throw Error('Missing local variables')
  const url=new URL(PAGES_URL)
  if(url.protocol!=='https:'||!/^tf-content-studio[-a-z0-9]*\.pages\.dev$/.test(url.hostname)||url.port||url.hostname!==CONFIRM_TARGET)
    throw Error('Confirm the exact staging hostname in CONFIRM_TARGET')
  const source=async path=>{
    const blob=await get(path,{access:'private',useCache:false})
    if(blob===null)return null
    if(blob.statusCode!==200)throw Error('Source read failed')
    return new Response(blob.stream,{headers:{'content-type':blob.blob.contentType}})
  }
  await transfer(source,url.origin,STUDIO_PASSWORD)
}
