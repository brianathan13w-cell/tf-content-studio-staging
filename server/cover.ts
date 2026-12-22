import {get,put} from '@vercel/blob'
import {dispatch,reply} from './store'
export default dispatch({
 async GET(req){
 const id=new URL(req.url).searchParams.get('id')||''
 if(!/^[a-f0-9-]{36}$/.test(id))return reply({},400)
 const file=await get('staging/covers/'+id,{access:'private',useCache:false})
 if(!file||file.statusCode!==200)return reply({},404)
 return new Response(file.stream,{headers:{'Content-Type':file.blob.contentType,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
 },
 async POST(req){
 const type=req.headers.get('content-type')||''
 const data=Buffer.from(await req.arrayBuffer())
 const kind=data.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':data.subarray(0,3).toString('hex')==='ffd8ff'?'image/jpeg':data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP'?'image/webp':null
 if(data.length>4000000||type!==kind)return reply({},400)
 const id=crypto.randomUUID()
 await put('staging/covers/'+id,data,{access:'private',contentType:type,addRandomSuffix:false})
 return reply({id})
 }
})
