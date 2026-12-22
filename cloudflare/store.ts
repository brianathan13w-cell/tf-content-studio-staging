// D1 statements used by Pages. Every query is scoped to the request's binding.
interface Statement {
  bind(...args: (string | number | null)[]): Statement
  first<T>(): Promise<T | null>
  all<T>(): Promise<{results: T[]}>
  run(): Promise<{meta:{changes:number}}>
}
export interface DB {
  prepare(sql:string): Statement
  batch(statements:Statement[]): Promise<unknown>
}
const schema = [
  'CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), rev INTEGER NOT NULL, data TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS covers (id TEXT, part INTEGER, mime TEXT NOT NULL, body TEXT NOT NULL, PRIMARY KEY(id, part))',
  'CREATE TABLE IF NOT EXISTS market (url TEXT PRIMARY KEY, checked INTEGER NOT NULL, data TEXT, status TEXT NOT NULL)'
]
let initialized=false
export async function init(db: DB) {
  if(!initialized) {
    await db.batch(schema.map(sql=>db.prepare(sql)))
    initialized=true
  }
}
export const reply=(data:unknown,status=200)=>Response.json(data,{status})
export async function workspace(req:Request,db:DB) {
  if(req.method==='GET') {
    const row=await db.prepare('SELECT rev,data FROM workspace WHERE id=1').first<{rev:number,data:string}>()
    return reply(row?{rev:row.rev,data:JSON.parse(row.data)}:{rev:0,data:null})
  }
  if(!req.headers.get('content-type')?.includes('application/json'))return reply({},415)
  const raw=await req.arrayBuffer()
  if(raw.byteLength>1600000)return reply({},413)
  const {rev,data}=JSON.parse(new TextDecoder().decode(raw))??{}
  if(!Number.isSafeInteger(rev)||rev<0||typeof data?.brand!=='string'||
    !['cards','products','research','ideas','metrics','notes'].every(k=>Array.isArray(data[k])))return reply({},400)
  const body=JSON.stringify(data)
  // The database checks the revision in the same operation that writes the draft.
  const result=rev===0?
    await db.prepare('INSERT OR IGNORE INTO workspace (id,rev,data) VALUES(1,1,?)').bind(body).run():
    await db.prepare('UPDATE workspace SET rev=rev+1,data=? WHERE id=1 AND rev=?').bind(body,rev).run()
  return result.meta.changes===1?reply({rev:rev+1}):reply({},409)
}
function to64(data:Uint8Array) {
  let str=''
  for(let i=0;i<data.length;i+=8192)str+=String.fromCharCode(...data.subarray(i,i+8192))
  return btoa(str)
}
export async function cover(req:Request,db:DB) {
  if(req.method==='GET') {
    const id=new URL(req.url).searchParams.get('id')??''
    if(!/^[a-f0-9-]{36}$/.test(id))return reply({},400)
    const {results}=await db.prepare('SELECT mime,body FROM covers WHERE id=? ORDER BY part').bind(id).all<{body:string,mime:string}>()
    if(!results.length)return reply({},404)
    const pieces=results.map(({body})=>{
      const str=atob(body),arr=new Uint8Array(str.length)
      for(let i=0;i<str.length;i++)arr[i]=str.charCodeAt(i)
      return arr
    })
    return new Response(new Blob(pieces),{headers:{'content-type':results[0].mime}})
  }
  const buf=new Uint8Array(await req.arrayBuffer())
  if(buf.length>4000000)return reply({},413)
  const sig=String.fromCharCode(...buf.slice(0,12))
  const mime=sig.startsWith('\x89PNG\r\n\x1a\n')?'image/png':sig.startsWith('\xff\xd8\xff')?'image/jpeg':
    sig.startsWith('RIFF')&&sig.slice(8)==='WEBP'?'image/webp':null
  if(!mime||mime!==req.headers.get('content-type'))return reply({},400)
  const id=crypto.randomUUID(),parts=[]
  const put=db.prepare('INSERT INTO covers (id,part,mime,body) VALUES(?,?,?,?)')
  // Store each part below D1's 2 MB row limit, in one transaction.
  for(let offset=0;offset<buf.length;offset+=600000)
    parts.push(put.bind(id,parts.length,mime,to64(buf.subarray(offset,offset+600000))))
  await db.batch(parts)
  return reply({id})
}
