import {get,put,BlobPreconditionFailedError} from '@vercel/blob'
export const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'cache-control':'private, no-store'}})
export const sameOrigin=(req:Request)=>req.headers.get('origin')===new URL(req.url).origin
export const dispatch=(handlers:{GET?:(req:Request)=>Promise<Response>,POST?:(req:Request)=>Promise<Response>})=>({
 async fetch(req:Request){
 try{
 if(process.env.VERCEL_ENV==='production')return reply({},403)
 if(req.method==='GET'&&handlers.GET)return await handlers.GET(req)
 if(req.method==='POST'&&handlers.POST)return sameOrigin(req)?await handlers.POST(req):reply({},403)
 return reply({},405)
 }catch(e){console.error('staging request failed',e instanceof Error?e.name:'error');return reply({error:'Server tidak dapat memproses permintaan.'},503)}
 }
})
export async function read<T>(path:string,fallback:T){
 const obj=await get(path,{access:'private',useCache:false})
 if(obj===null)return {value:fallback,etag:undefined}
 if(obj.statusCode!==200)throw Error('Read failed')
 return {value:await new Response(obj.stream).json() as T,etag:obj.blob.etag}
}
export async function write(path:string,value:unknown,etag?:string){
 try{
 await put(path,JSON.stringify(value),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:!!etag,...(etag?{ifMatch:etag}:{})})
 return true
 }catch(e){
 if(e instanceof BlobPreconditionFailedError||(!etag&&e instanceof Error&&/already exists|overwrite/i.test(e.message)))return false
 throw e
 }
}
