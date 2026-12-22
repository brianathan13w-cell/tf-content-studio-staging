import assert from 'node:assert/strict'
import ps from '../src/products.json'
import bs from '../src/baseline.json'
import {category} from '../src/analysis'
import {parseHTML,permitted,indexes,discover,productURL} from '../src/crawl'
import {ranking,local,pilot,type Rival} from '../src/market'

let n=0, winners=new Set()
for (const p of ps){let g=category(p);if(!pilot(g))continue;let a=local(p,g),b=ranking(a,bs as Rival[]);n++
 assert(b.length>0);winners.add(b[0].item.name);assert(b.every(r=>Number.isFinite(r.score)&&r.score<=100&&r.score>=0))
 if(g==='hike')assert(!b.some(x=>x.direct))
 if(g==='curve')assert.equal(b.length,1)
 for(const r of b){if(r.item.spec.conflict||a.unit!==r.item.spec.unit)assert(!r.parts.some(z=>z.key==='Incline'))}
}
assert.equal(n,31);assert(winners.size>5)
assert.equal(bs.length,29)
assert.equal(new Set(bs.map(x=>x.url)).size,29)
for(const r of bs)assert.equal(productURL(r.url,indexes[Number(r.url.includes('bodimax'))]),r.url)
const fixture=parseHTML('<h1>Demo Motorized Treadmill</h1><del>Rp 8.500.000</del> Rp 7.200.000 <p>Auto Incline 15 Level</p><table><tr><td>Running Belt</td><td>45 x 124 cm</td></tr><tr><td>Max Weight Capacity</td><td>140 kg</td></tr><tr><td>Incline</td><td>Auto Incline 0 – 15 %</td></tr></table>',bs[0].url,'2026-12-21')
assert.equal(fixture?.spec.price,7200000)
assert.equal(fixture?.spec.width,45)
assert.equal(fixture?.spec.load,140)
assert(fixture?.spec.conflict)
assert.equal(fixture?.spec.rise,undefined)
assert.equal(parseHTML('<h1>Denied</h1>',bs[0].url,'2026-12-21'),null)
assert.equal(permitted('User-agent: *\nDisallow: /shop/',bs[0].url),false)
assert.equal(permitted('User-agent: *\nDisallow: /shop/\nAllow: /shop/arrezo',bs[0].url),true)
assert.equal(productURL('https://example.org/shop/new-motorized-treadmill/',indexes[0]),'')
assert.deepEqual(discover('<a href="/shop/xyz-motorized-treadmill/">new</a><a href="/shop/roller/">Other</a>',indexes[0]),['https://www.ireborn.co.id/shop/xyz-motorized-treadmill/'])
assert.deepEqual(discover('<a href="/collections/treadmill-pad/products/bodimax-triangle-pad-auto-incline?ref=1">A</a>',indexes[1]),[bs[24].url])
console.log({n,winners:winners.size,items:bs.length})
