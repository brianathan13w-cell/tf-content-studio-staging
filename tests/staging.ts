import assert from 'node:assert/strict'
import data from '../server/data'
import cover from '../server/cover'
import market from '../server/market'
import sources from '../server/sources'
const host='https://stage.example.com'
const req=(api:string,body:unknown,origin=host)=>new Request(host+'/api/'+api,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)})
assert.equal((await data.fetch(req('data',{},'https://outside.example.com'))).status,403)
assert.equal((await data.fetch(req('data',{rev:0,data:{}}))).status,400)
assert.equal((await cover.fetch(req('cover',{}))).status,400)
assert.equal((await cover.fetch(new Request(host+'/api/cover?id=unrecognized'))).status,400)
assert.equal((await market.fetch(req('market',{urls:[]}))).status,400)
assert.deepEqual(await (await sources.fetch(new Request(host+'/api/sources?group=invalid'))).json(),[])
console.log('Staging endpoint checks passed')
