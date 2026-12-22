import {init,workspace,cover,reply,type DB} from './store'
import * as market from './market'
import * as sources from './sources'
import models from '../src/products.json'
import rivals from '../src/baseline.json'
import {local,ranking,type Rival} from '../src/market'
interface Env {DB:DB, STUDIO_PASSWORD?:string}
declare const STUDIO_FILES:Record<string,[string,string]>
const files=STUDIO_FILES
const security={
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
}
async function allowed(req:Request,secret:string) {
  const header=req.headers.get('authorization')
  if(!header?.startsWith('Basic '))return false
  const hash=async (s:string)=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))
  const [a,b]=await Promise.all([hash(header.slice(6)),hash(btoa('studio:'+secret))])
  let diff=0
  for(let i=0;i<a.length;i++)diff|=a[i]^b[i]
  return diff===0
}
async function route(req:Request,env:Env):Promise<Response> {
  const u=new URL(req.url),path=u.pathname
  if(u.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(u.hostname))return reply({},403)
  if(!env.DB||!env.STUDIO_PASSWORD||!/^[!-~]{24,128}$/.test(env.STUDIO_PASSWORD))
    return new Response('Staging belum dikonfigurasi.',{status:503})
  if(!await allowed(req,env.STUDIO_PASSWORD))
    return new Response('Login diperlukan.',{status:401,headers:{'WWW-Authenticate':'Basic realm="Total Fitness Staging"'}})
  if(!path.startsWith('/api/')) {
    const asset=files[path==='/'?'/index.html':path]
    if(!asset)return reply({},404)
    if(!['GET','HEAD'].includes(req.method))return reply({},405)
    const [type,content]=asset
    let data:string|Uint8Array<ArrayBuffer>=content
    if(['font/woff2','image/webp'].includes(type)){
      const s=atob(content),a=new Uint8Array(s.length)
      for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i)
      data=a
    }
    return new Response(req.method==='HEAD'?null:data,{headers:{'content-type':type}})
  }
  const post=req.method==='POST'
  if(post&&req.headers.get('origin')!==u.origin)return reply({},403)
  if(req.method!=='GET'&&!post)return reply({},405)
  if(post&&!['/api/data','/api/market','/api/cover'].includes(path))return reply({},405)
  const db=env.DB
  await init(db)
  switch(path) {
    case '/api/data':return workspace(req,db)
    case '/api/cover':return cover(req,db)
    case '/api/sources':return sources.GET(req)
    case '/api/market':return post?market.POST(req,db):market.GET(db)
    case '/api/health':{
      await db.prepare('SELECT rev FROM workspace WHERE id=1').first()
      const demo=local(models.find(x=>x.sku==='TL-146')!,'run')
      return reply({application:'Content Studio',environment:'staging',platform:'Cloudflare Pages',storage:'ready',catalog:models.length,competitors:rivals.length,matching:ranking(demo,rivals as Rival[]).length>0})
    }
    default:return reply({},404)
  }
}
export default {
  async fetch(req:Request,env:Env) {
    let res:Response
    try {res=await route(req,env)}
    catch(e){res=e instanceof SyntaxError?reply({},400):reply({error:'Server tidak dapat memproses permintaan.'},503)}
    for(const [name,value] of Object.entries(security))res.headers.set(name,value)
    return res
  }
}
