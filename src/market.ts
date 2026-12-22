import type {Product} from './model'
export type Kind='run'|'pad'|'curve'|'hike'
export const kinds={run:'Treadmill',pad:'Walking / running pad',curve:'Curved',hike:'Hiking'}
export const pilot=(s:string):s is Kind=>Object.hasOwn(kinds,s)
export const domains=['www.ireborn.co.id','shop.bodimax.co.id']
export const brand=(url:string)=>new URL(url).hostname===domains[0]?'iReborn':'Bodimax'
export const rules=[
 ['Hemat ruang',/ruang terbatas|foldable|compact|bisa dilipat|dapat dilipat|hemat ruang|ringkas|runfold|foldfit|mudah disimpan/i,'Lebih mudah mencari tempat untuk alat. Uji cerita penghuni apartemen yang berbagi ruang dengan keluarga.'],
 ['Suara motor',/tidak (?:bising|berisik)|senyap|low noise|silent|quiet motor/i,'Kaitkan suara alat dengan rutinitas pagi saat penghuni lain masih tidur.'],
 ['Kenyamanan',/cushion|suspensi|shock absorb|peredam|empuk/i,'Pelari rumahan mungkin mempertimbangkan rasa pijakan. Perlihatkan detail deck saat dicoba.'],
 ['Hiburan',/android|entertainment|mp3|speaker|youtube|netflix|hiburan/i,'Uji cerita pengguna yang bosan di tengah sesi indoor. Tunjukkan pilihan hiburan yang tersedia.'],
 ['Variasi latihan',/auto program|user program|\bp1 *[-–] *p\d+|variasi|bervariasi|sport mode/i,'Untuk pengguna yang selalu memilih sesi yang sama, perlihatkan dua pilihan latihan di panel.'],
 ['Koneksi',/fitshow|kinomap|bluetooth(?!\s*(?:no\b|tidak))|terkoneksi/i,'Tunjukkan satu fungsi yang bisa dipakai setelah perangkat tersambung.'],
 ['Kontrol layar',/touch ?screen|layar sentuh/i,'Untuk pengguna baru, perlihatkan cara menemukan pengaturan di layar.'],
 ['Dua mode',/walk(?:ing)? speed|(?:run|lari) .{1,20}walk|walking mode|running pad dan walking pad/i,'Perlihatkan transisi dari jalan kaki ke lari di satu ruang.'],
 ['Tanjakan',/tanjakan|hiking|(?:auto|manual|fixed) incline|incline\s*(?:level\s*)?(?:auto|manual|fixed|hingga|\d)/i,'Coba cerita pendaki yang sulit menemukan rute menanjak dekat rumah.'],
 ['Beban pengguna',/menahan beban|max weight|max bb pengguna/i,'Ajak calon pembeli mengecek kapasitas alat untuk pemakaian bersama.'],
 ['Area langkah',/running (?:area|belt)|\bbelt\s*\d/i,'Bantu calon pembeli membayangkan ruang untuk melangkah lewat demo dari atas.']
] as const
export type Spec={kind:Kind, speed?:number, length?:number,width?:number,load?:number, motor?:string,hp?:number, incline?:string,rise?:number,unit?:string, conflict?:boolean,price?:number,signals:string[],warn?:string}
export type Rival={url:string,name:string,spec:Spec,at:string,lead?:string[]}
export type MarketData={items:Rival[],pending:string[],issues:{url:string,reason:string,checked:number}[],checked:number,scanned:number}
const num=(s?:string)=>s?Number(s.replace(',','.'))||undefined:undefined
export function parseSpec(source:string,kind:Kind,tf=false):Spec{
 const s=source.replace(/[|:*~]/g,' ').replace(/[–—−]/g,'-').replace(/\s+/g,' ').split(/tahan klaim/i)[0]
 const belt=s.match(/(?:running (?:area|belt)|\bbelt) (?:p )?(\d{2,3}) *(?:cm *)?(?:[x×]|& l) *(\d{2,3}) *cm/i)
 const [width,length]=belt?belt.slice(1).map(Number).sort((a,b)=>a-b):[]
 const load=num(s.match(/(?:max weight(?: capacity)?|max bb pengguna|kapasitas beban) (\d{2,3})\b/i)?.[1])
 const speeds=[...s.matchAll(/(?:speed(?: running)?|kecepatan) (?:(?:run|walk) )?(?:[\d.,]+ *- *)?([\d.,]+) *km\s*\/\s*(?:h|jam)/gi)].map(x=>num(x[1])||0)
 const speed=Math.max(0,...speeds)||undefined
 const motor=s.match(/(?:dinamo power|motor)(?: \(continuous\))? (?:(AC|DC) )?([\d.,]+) *HP(?: (AC|DC))?/i)
 const incline=/incline (?:level )?manual|manual incline/i.test(s)?'Manual':/auto(?:matic)? incline|incline (?:level )?auto/i.test(s)?'Auto':/incline level fixed/i.test(s)?'Tetap':/incline level no/i.test(s)?'Tanpa':undefined
 const per=s.match(/incline (?:level )?(?:(?:fixed|auto(?:matic)?|hingga) )?(?:[\d.,]+ *- *)?(\d+(?:[,.]\d+)?) *%/i)
 const level=s.match(/incline (?:level )?(?:(?:auto(?:matic)?|manual|hinggal?) )?(?:\d+ *- *)?(\d+)[ -]*level/i)||s.match(/(\d+)[ -]*level (?:auto|manual) incline/i)
 const conflict=!!(per&&level)
 const rise=conflict?undefined:num((per||level||s.match(/incline (?:automatic |auto )?\d+ *- *(\d+)\b/i))?.[1])
 const unit=conflict?undefined:per?'%':level?'level':rise?'tanpa satuan':undefined
 const signals=rules.filter(([name,re])=>re.test(s)&&!(name==='Tanjakan'&&incline==='Tanpa')).map(([name])=>name)
 const price=tf?num(s.match(/\brp\.? *([\d.]{6,})/i)?.[1]?.replaceAll('.','')):undefined
 const warn=length>240?'Panjang belt mungkin mencakup keliling. Panjang dikecualikan.':undefined
 return {kind,load,width,length:warn?undefined:length,speed,motor:(motor?.[1]||motor?.[3])?.toUpperCase(),hp:motor?num(motor[2]):undefined,incline,rise,unit,conflict,signals,price,warn}
}
export const local=(p:Product,kind:Kind)=>parseSpec(p.name+' '+p.info,kind,true)
export function extract(url:string,title:string,body:string,date:string):Rival|null{
 const ir=brand(url)==='iReborn'
 const name=title.replace(/^bodimax\s+/i,'').replace(/ motorized treadmill$/i,'').replace(/\s+/g,' ').trim()
 if(!name||name.length>90||!/treadmill|walking.pad|running.pad|dual.pad|triangle.pad|ultima/i.test(title))return null
 const kind:Kind=/curve/i.test(title)?'curve':/hiking/i.test(title)?'hike':/pad\b|isiena/i.test(title)?'pad':'run'
 let s=body.replace(/\s+/g,' ').split(/related products|produk terkait|you may also like|rekomendasi produk|pengiriman jabodetabek/i)[0]
 if(ir&&s.includes(title))s=s.slice(s.indexOf(title))
 const spec=parseSpec(s,kind)
 if([spec.width,spec.speed,spec.load,spec.hp].filter(Boolean).length<2)return null
 const prices=[...(s.includes(title)?s.slice(s.indexOf(title)):s).split(/(?:\[Input\]|add to cart|tambah ke keranjang|in stock|description|additional information)/i)[0].matchAll(/\brp\.? *(\d{1,3}(?:\.\d{3}){2,3})(?!\d)/gi)].map(x=>Number(x[1].replaceAll('.','')))
 if(prices.length)spec.price=ir?Math.min(...prices.slice(0,2)):prices[0]
 const opening=ir?s.split(/download katalog|add to wishlist|categories\s*:|additional information|dinamo power\s*(?:\||\(|\d)|add to cart|\[input\]/i)[0].slice(0,560):''
 const lead=rules.filter(([t,re])=>spec.signals.includes(t)&&re.test(opening)).map(([k])=>k)
 return {url,name,spec,at:date,lead}
}
export const rupiah=(v?:number)=>v?'Rp'+v.toLocaleString('id-ID'):'—'
export const inc=(s:Spec)=>[s.incline,s.conflict?'Cek satuan':s.rise?s.rise+' '+s.unit:''].filter(Boolean).join(' ')||'—'
export function grade(a:Spec,b:Spec){
 const parts:{key:string,weight:number,ratio:number,mine:string,theirs:string}[]=[]
 function pair(key:string,weight:number,l?:string,r?:string,value?:number){
 if(l&&r)parts.push({key,weight,ratio:value??Number(l===r),mine:l,theirs:r})}
 function range(key:string,weight:number,l:number|undefined,r:number|undefined,span:number,u:string){
 if(l&&r)pair(key,weight,l+u,r+u,Math.max(0,1-Math.abs(l-r)/span))}
 const same=a.kind===b.kind
 pair('Jenis',25,kinds[a.kind],kinds[b.kind],same?1:.22)
 pair('Motor',12,a.motor,b.motor)
 range('Daya',7,a.hp,b.hp,3,' HP')
 range('Kecepatan',12,a.speed,b.speed,12,' km/jam')
 range('Panjang area',11,a.length,b.length,55,' cm')
 range('Lebar area',11,a.width,b.width,22,' cm')
 range('Kapasitas',10,a.load,b.load,100,' kg')
 pair('Tanjakan',9,a.incline,b.incline)
 if(a.unit===b.unit&&a.unit!=='tanpa satuan')range('Incline',10,a.rise,b.rise,a.unit==='%'?35:25,' '+a.unit)
 if(a.price&&b.price)pair('Harga',8,rupiah(a.price),rupiah(b.price),Math.min(a.price,b.price)/Math.max(a.price,b.price))
 const overlap=a.signals.filter(x=>b.signals.includes(x))
 const comparable=parts.length-1
 const total=parts.reduce((sum,r)=>sum+r.weight,0)
 const base=parts.reduce((sum,r)=>sum+r.weight*r.ratio,0)/total
 const available=[a.motor,a.hp,a.length,a.width,a.load,a.speed,a.incline,a.unit&&a.unit!=='tanpa satuan'?a.rise:undefined,a.price].filter(Boolean).length
 const coverage=comparable/Math.max(available,1)
 const score=comparable===0?0:Math.min(100,Math.round(base*(.7+.3*Math.min(comparable/5,1))*(.8+.2*coverage)*97+Math.min(3,overlap.length)))
 const direct=same&&comparable>=4&&coverage>=.7&&score>=80&&!(a.motor&&b.motor&&a.motor!==b.motor)
 const type=direct?'Kandidat langsung':!same?'Lintas jenis':comparable<3?'Data terbatas':'Produk serupa'
 return {parts,overlap,score,comparable,direct,type,same}
}
export function ranking(a:Spec,items:Rival[]){
 return items.filter(b=>(b.spec.kind==='curve')===(a.kind==='curve')&&(a.kind!=='hike'||b.spec.incline==='Auto'||b.spec.kind==='hike'))
 .map(item=>({item,...grade(a,item.spec)})).sort((x,y)=>Number(y.direct)-Number(x.direct)||y.score-x.score||x.item.name.localeCompare(y.item.name))
}
export function opportunities(spec:Spec,subset:ReturnType<typeof ranking>){
 const tally=rules.map(([topic,,idea])=>({topic,idea,count:subset.filter(x=>x.item.spec.signals.includes(topic)).length}))
 return {common:tally.filter(x=>x.count).sort((a,b)=>b.count-a.count),gap:tally.filter(x=>subset.length>=3&&spec.signals.includes(x.topic)&&x.count<subset.length/2).sort((a,b)=>a.count-b.count)[0]}
}
