import {transfer} from './import.mjs'
import {Miniflare} from 'miniflare'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
const secret=randomBytes(24).toString('hex')
const origin='http://127.0.0.1:8795'
const worker={name:'studio',modules:true,scriptPath:'pages-dist/_worker.js',compatibilityDate:'2026-04-20',d1Databases:['DB'],bindings:{STUDIO_PASSWORD:secret}}
const config={workers:[worker],host:'127.0.0.1',port:8795}
const mf=new Miniflare(config)
try{
 const auth='Basic '+Buffer.from('studio:'+secret).toString('base64')
 const get=(path,authorization=auth)=>fetch(origin+path,{headers:{authorization}})
 const post=(path,data,source=origin,type='application/json')=>fetch(origin+path,{method:'POST',headers:{authorization:auth,origin:source,'content-type':type},body:type==='application/json'?JSON.stringify(data):data})
 await mf.ready
 for(const path of ['/','/api/health','/api/data','/api/market','/api/sources','/api/cover','/studio.css'])assert.equal((await get(path,'Basic Zm9v')).status,401)
 const page=await (await get('/')).text()
 const url=page.match(/src="([^"]+\.js)"/)[1]
 assert.equal((await get(url,'')).status,401)
 for(const path of [url,'/studio.css','/shots.webp','/geist.woff2','/favicon.svg'])assert.equal((await get(path)).status,200)
 assert.equal((await get('/_worker.js')).status,404)
 const h=await (await get('/api/health')).json()
 assert.equal(h.matching,true);assert.equal(h.storage,'ready');console.log(h)
 const data={cards:[],products:[],research:[],notes:[],ideas:[],metrics:[],brand:'Total Fitness'}
 assert.equal((await post('/api/data',{data,rev:0},'https://other.example')).status,403)
 assert.equal((await post('/api/data',{rev:0,data:{}})).status,400)
 const oldId=crypto.randomUUID()
 const fixture=async key=>key.endsWith('workspace.json')?Response.json({rev:3,data:{...data,cards:[{cover:oldId}]}}):new Response(readFileSync('public/shots.webp'),{headers:{'content-type':'image/webp'}})
 await transfer(fixture,origin,secret)
 await assert.rejects(transfer(fixture,origin,secret),/not empty/)
 const stored=await (await get('/api/data')).json()
 assert.notEqual(stored.data.cards[0].cover,oldId)
 data.cards=stored.data.cards
 assert.deepEqual(await (await get('/api/data')).json(),{rev:1,data})
 const concurrent=await Promise.all([post('/api/data',{data,rev:1}),post('/api/data',{data,rev:1})])
 assert.deepEqual(concurrent.map(x=>x.status).sort(),[200,409])
 assert.equal((await (await get('/api/market')).json()).items.length,29)
 assert.equal((await post('/api/market',{urls:['https://example.com/']})).status,400)
 assert.deepEqual(await (await get('/api/sources?group=invalid')).json(),[])
 const img=Buffer.concat([readFileSync('public/shots.webp'),Buffer.alloc(4000000)]).subarray(0,4000000)
 assert.equal((await post('/api/cover',img,origin,'image/png')).status,400)
 const uploaded=await post('/api/cover',img,origin,'image/webp')
 assert.equal(uploaded.status,200)
 const {id}=await uploaded.json()
 const image=await get('/api/cover?id='+id)
 assert.equal(image.status,200)
 assert.equal(Buffer.compare(img,Buffer.from(await image.arrayBuffer())),0)
 assert.equal((await post('/api/cover',Buffer.alloc(4000001),origin,'image/jpeg')).status,413)
 await mf.setOptions({...config,workers:[{...worker,bindings:{}}]})
 assert.equal((await get('/')).status,503)
 console.log('Pages checks passed: auth, assets, workspace, concurrency, catalog, cover 4 MB, missing config')
}finally{await mf.dispose()}
