import {domains,extract} from './market'
export const indexes=[
 'https://www.ireborn.co.id/product-tag/treadmill/',
 'https://shop.bodimax.co.id/collections/treadmill-pad',
 'https://www.ireborn.co.id/product-tag/treadmill/page/2/',
 'https://shop.bodimax.co.id/collections/treadmill-pad?page=2'
]
export function productURL(raw:string,root:string){
 try{
 const u=new URL(raw.replaceAll('&amp;','&'),root)
 if(u.origin!==new URL(root).origin||u.protocol!=='https:'||u.username||u.password||!domains.includes(u.hostname))return ''
 const path=u.pathname.replace(/^\/collections\/[\w-]+\/products\//,'/products/')
 if(u.hostname===domains[0]&&/^\/shop\/[a-z0-9-]{3,130}\/?$/.test(path)&&/treadmill|walking-pad|running-pad/.test(path)&&!/running-belt|dinamo|oli-|sparepart|pelumas|motor-dc|board-|remote-/.test(path))return u.origin+path.replace(/\/?$/,'/')
 if(u.hostname===domains[1]&&/^\/products\/bodimax-[a-z0-9-]{2,120}\/?$/.test(path)&&/walking-pad|running-pad|triang(le|el)-pad|dual-pad|ultima|treadmill|hiking-pad/.test(path)&&!/matras|pelumas|lubricant/.test(path))return u.origin+path.replace(/\/$/,'')
 }catch{}
 return ''
}
export function discover(html:string,url:string){
 return [...new Set([...html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']{1,360})["']/gi)].map(x=>productURL(x[1],url)).filter(Boolean))].slice(0,36)
}
export function parseHTML(html:string,url:string,date:string){
 const h=html.replace(/<(script|style|noscript|nav|footer|header|svg|del)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ')
 const clean=(s:string)=>s.replace(/<[^>]+>/g,' ').replace(/&#(?:8211|8212);|&[nm]dash;/gi,'-').replace(/&times;|&#215;/g,'x').replace(/&amp;/g,'&').replace(/&#(?:46|044);/g,'.').replace(/&[#\w]{2,12};/g,' ').replace(/\s+/g,' ').trim()
 const title=clean(h.match(/<h1\b[^>]*>([\s\S]{1,800}?)<\/h1>/i)?.[1]||'')
 if(!title||/captcha|not found|404|denied|forbidden/i.test(title))return null
 const ir=url.includes('ireborn')
 const b=ir?h.slice(h.search(/<h1\b/i)):h.slice(Math.max(0,h.search(/<main\b/i)))
 const text=clean(b.split(/<[^>]*class=["'][^"']*related products/i)[0]).slice(0,19500)
 return extract(url,title,text,date)
}
export function permitted(txt:string,url:string){
 const rules:{agents:string[],rules:[string,string][]}[]=[]
 let g:typeof rules[number]|undefined
 for(const raw of txt.split(/\r?\n/)){
 const match=raw.split('#')[0].trim().match(/^([\w-]+)\s*:\s*(.*)$/)
 if(!match)continue
 const k=match[1].toLowerCase(),v=match[2].trim()
 if(k==='user-agent'){if(!g||g.rules.length){g={agents:[],rules:[]}; rules.push(g)}g.agents.push(v.toLowerCase())}
 else if(g&&(k==='allow'||k==='disallow'))g.rules.push([k,v])
 }
 const special=rules.filter(x=>x.agents.includes('tfcontentstudio'))
 const path=new URL(url).pathname+new URL(url).search
 let len=-1,ok=true
 for(const [type,p] of (special.length?special:rules.filter(x=>x.agents.includes('*'))).flatMap(x=>x.rules)){
 if(!p||p.length<len)continue
 const segments=p.replace(/\$$/,'').split('*')
 let pos=0
 if(!path.startsWith(segments[0]))continue
 const hit=segments.every(part=>{const i=path.indexOf(part,pos);if(i<0)return false;pos=i+part.length;return true})
 if(hit&&(!p.endsWith('$')||p.endsWith('*$')||pos===path.length)&&(p.length>len||type==='allow')){len=p.length;ok=type==='allow'}
 }
 return ok
}
export async function readPage(url:string,robots=false){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),6200)
 try{
 const r=await fetch(url,{redirect:'manual',signal:controller.signal,headers:{'User-Agent':'TFContentStudio/1.0','Accept':robots?'text/plain':'text/html'}})
 if(robots&&r.status===404)return ''
 if(!r.ok||!r.body)throw Error('HTTP '+r.status)
 const type=r.headers.get('content-type')||''
 if(robots?type.includes('html'):!type.includes('text/html'))throw Error('Format berbeda')
 const reader=r.body.getReader(),decoder=new TextDecoder()
 let text=''
 try{while(text.length<(robots?150000:1500000)){
 const {done,value}=await reader.read()
 if(done)break
 text+=decoder.decode(value,{stream:true})
 }}finally{void reader.cancel().catch(()=>{})}
 return text
 }finally{clearTimeout(timer)}
}
