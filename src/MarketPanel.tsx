"use client"
import {useState,useRef,useEffect} from 'react'
import {ArrowUpRight,RefreshCw,PenLine,ChevronDown,ChartNoAxesCombined,Database} from 'lucide-react'
import {brand,local,pilot,ranking,inc,rupiah,opportunities,kinds,rules,type MarketData,type Rival,type Spec} from './market'
import {type Card,type Product} from './model'
import {indexes} from './crawl'
import seed from './baseline.json'

const initial:MarketData={items:seed as Rival[],issues:[],pending:[],checked:0,scanned:0}
const stamp=(v:string|number)=>new Date(v).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'})
const label=(r:Rival)=>brand(r.url)+' '+r.name
const when=(r:Rival)=>r.at.length>10?'Sinkron '+stamp(r.at):'Data awal '+stamp(r.at)
const teams=['iReborn','Bodimax']
export function useMarket(p:Product,group:string,auto=true){
 const [data,D]=useState(initial),[busy,B]=useState(''),[status,S]=useState('')
 const current=useRef<AbortController|null>(null)
 const spec=pilot(group)?local(p,group):undefined
 const rows=spec?ranking(spec,data.items):[]
 async function run(mode:'initial'|'auto'|'manual'){
 current.current?.abort()
 const ctl=new AbortController(),signal=ctl.signal
 current.current=ctl
 let fresh=0,blocked=0,cached=0
 const manual=mode==='manual'
 B('Memuat katalog…');S('')
 async function send(urls?:string[]){
 const r=await fetch('/api/market',{cache:'no-store',signal,...(urls?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({urls,manual})}:{})})
 if(!r.ok)throw Error()
 const body=await r.json() as MarketData&{data:MarketData,results?:string[]}
 const updated:MarketData=urls?body.data:body
 if(signal.aborted||!updated?.items?.length)throw Error()
 D(updated)
 for(const entry of body.results||[]){if(entry==='ok')fresh++;else if(entry==='failed')blocked++;else cached++}
 return updated
 }
 try{
 let latest=await send()
 if(mode==='initial')return
 B('Memeriksa katalog brand…')
 latest=await send(indexes.slice(0,2))
 const policyBlocked=(u:string)=>latest.issues.some(i=>brand(i.url)===brand(u)&&i.reason==='Aturan akses belum terbaca'&&Date.now()-i.checked<900000)
 const other=indexes.slice(2).filter(x=>!policyBlocked(x))
 if(other.length)latest=await send(other)
 const sorted=spec?ranking(spec,latest.items).map(x=>x.item.url):[]
 const due=latest.pending.filter(u=>!latest.issues.some(x=>x.url===u&&Date.now()-x.checked<3600000))
 const discovery=teams.flatMap(b=>due.filter(u=>brand(u)===b).slice(0,1))
 const order=[...new Set([...discovery,...sorted,...latest.pending,...(manual?latest.items.map(x=>x.url):[])])]
 const list=teams.map(b=>order.filter(u=>brand(u)===b&&!policyBlocked(u)).slice(0,manual?48:2))
 const n=Math.max(...list.map(x=>x.length))
 for(let i=0;i<n;i++){
 const urls=list.map(x=>x[i]).filter(x=>x&&!policyBlocked(x))
 if(!urls.length)continue
 B('Cek produk · '+(i+1)+'/'+n)
 latest=await send(urls)
 if(i<n-1&&manual)await new Promise(r=>setTimeout(r,1100))
 if(signal.aborted)return
 }
 S([fresh?fresh+' halaman diperbarui':'',blocked?blocked+' gagal dibaca':'',cached?cached+' dari cache':''].filter(Boolean).join(' · ')||'Menggunakan data tersimpan')
 }catch{if(!signal.aborted)S('Koneksi terputus. Menampilkan data terakhir yang tersedia.')}
 finally{if(!signal.aborted)B('')}
 }
 useEffect(()=>{if(spec||!auto)void run(auto?'auto':'initial');return()=>current.current?.abort()},[p.sku,group,auto])
 return {spec,rows,data,busy,status,sync:()=>run('manual'),stop:()=>{current.current?.abort();B('');S('Sinkronisasi dihentikan. Data yang sudah masuk tetap tersimpan.')}}
}
type Feed=ReturnType<typeof useMarket>
function Sync({feed}:{feed:Feed}){
 const {busy,status,data,sync,stop}=feed
 return <div className="sync">
 <div className="line wrap"><Database size={18}/><strong>{data.items.length} produk · 2 brand</strong>
 <span className="spacer"/><button className="btn light" onClick={busy?stop:sync}><RefreshCw/>{busy?'Hentikan':'Sinkronkan katalog'}</button></div>
 <small aria-live="polite">{busy||status||'Data awal 21 Des 2026'}{data.checked?' · Cek terakhir '+stamp(data.checked):''}</small>
 <details><summary>{data.issues.length?data.issues.length+' sumber terkendala · Lihat status':'Sumber & jadwal pembaruan'}</summary>
 <p>Saat SKU dibuka, sistem memeriksa indeks dan maksimal dua kandidat per brand. Hasil sukses dipakai 7 hari. Sinkronisasi manual mengecek katalog dan detail produk, dengan jeda minimal 15 menit per halaman. Biarkan halaman terbuka selama proses berjalan.</p>
 <p>{data.scanned} detail produk berhasil dibaca pada cek terakhir masing-masing. {data.pending.length} halaman baru menunggu verifikasi. Halaman yang gagal tetap memakai data sebelumnya bila tersedia. Harga hanya indikasi, cek ulang ke penjual.</p>
 {indexes.map((x,i)=><a className="src" key={x} href={x} target="_blank" rel="noreferrer">{brand(x)} · katalog {i<2?'1':'2'} ↗</a>)}
 {data.issues.map(x=><div key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{brand(x.url)} · {data.items.find(p=>p.url===x.url)?.name||new URL(x.url).pathname} ↗</a> · {x.reason} · {stamp(x.checked)}</div>)}
 </details></div>
}
function values(s:Spec){
 return [kinds[s.kind],[s.motor,s.hp&&s.hp+' HP'].filter(Boolean).join(' ')||'—',s.speed?s.speed+' km/jam':'—',s.length&&s.width?s.length+' × '+s.width+' cm':s.width?'Lebar '+s.width+' cm':'—',s.load?s.load+' kg':'—',inc(s),rupiah(s.price)]
}
const labels=['Jenis','Motor','Kecepatan maks.','Area (P × L)','Kapasitas','Tanjakan','Harga']
function Source({item}:{item:Rival}){return <div className="line wrap"><a href={item.url} target="_blank" rel="noreferrer">Lihat sumber <ArrowUpRight size={14}/></a><small>{when(item)}</small></div>}
function Compare({row,spec,sku}:{row:Feed['rows'][number],spec:Spec,sku:string}){
 const {item,parts}=row,b=item.spec
 const left=values(spec),right=values(b)
 const same=parts.filter(t=>t.ratio===1).map(t=>t.key)
 const different=parts.filter(t=>t.ratio<1).sort((x,y)=>x.ratio-y.ratio)[0]
 const ideas=rules.filter(([t])=>b.signals.includes(t)).sort(([x],[y])=>Number(!!item.lead?.includes(y))-Number(!!item.lead?.includes(x)))
 return <div className="compare">
 <div className="specGrid"><strong>Parameter</strong><strong>{sku}</strong><strong>{item.name}</strong>
 {labels.map((x,i)=><div className="specRow" key={x}><small>{x}</small><span>{left[i]}</span><span>{right[i]}</span></div>)}</div>
 {same.length>0&&<p><b>Sama</b> · {same.join(', ')}</p>}
 {different&&<p><b>Perbedaan utama</b> · {different.key} {different.mine} vs {different.theirs}.</p>}
 {b.warn&&<p>{b.warn}</p>}
 {(spec.conflict||b.conflict||spec.rise&&b.rise&&(spec.unit!==b.unit||spec.unit==='tanpa satuan'))&&<p className="caution">{b.conflict||spec.conflict?'Sumber menyebut level dan persen.':'Satuan berbeda atau belum jelas.'} Angka tanjakan tidak masuk skor.</p>}
 <p><b>Pesan pembuka</b> · {item.lead?.length?item.lead.join(' · '):'Belum ada pesan yang bisa dipisahkan dari daftar fitur.'}</p>
 <small>Kata kunci di seluruh halaman produk</small>
 <div className="pills">{b.signals.map(x=><span key={x}>{x}</span>)}</div>
 {ideas.length>0&&<p><b>Hipotesis audiens</b> · {ideas[0][2]} {b.signals.includes('Hemat ruang')&&b.signals.includes('Suara motor')?'Uji angle olahraga pagi di apartemen bersama keluarga.':''}</p>}
 <Source item={item}/>
 </div>
}
const copyRules:Record<string,[string,string]>={
 'Variasi latihan':['Satu treadmill, dua hari latihan yang beda?','Buka dari dua catatan di kalender latihan. Tunjukkan menu program yang tersedia di unit dan rekam perbedaan dua sesi dari panel.'],
 'Hemat ruang':['Habis lari, ruangannya jadi apa?','Kunci sudut kamera. Rekam ruang sebelum latihan, saat alat dipakai dan setelah dirapikan.'],
 'Tanjakan':['Kalau jalanan lo datar, cari tanjakan di mana?','Dari rute yang datar, pindah ke tampak samping deck. Perlihatkan pengaturan tanjakan sesuai manual.'],
 'Kenyamanan':['Apa yang terjadi pas kaki lo mendarat?','Ambil close-up deck dan sepatu saat melangkah. Minta talent menjelaskan pengalaman yang benar-benar dirasakan.'],
 'Hiburan':['Lari di tempat, bosan duluan?','Buka dari talent yang terus melihat jam. Tunjukkan fitur hiburan yang sudah diuji pada alat.'],
 'Koneksi':['Udah nyambung, terus bisa apa?','Rekam proses koneksi. Tunjukkan satu kegunaan yang terlihat di perangkat.'],
 'Area langkah':['Cukup lebar buat langkah lo?','Ambil gambar dari atas. Tunjukkan ruang pijakan saat talent mencoba jalan dan berlari.'],
 'Kontrol layar':['Baru coba, tombolnya di mana?','Rekam tangan pengguna baru mencari menu, lalu tunjukkan satu fungsi layar.']
}
export function MatchPanel({feed,p,idea,edit}:{feed:Feed,p:Product,idea:Card,edit:(c:Card)=>void}){
 const [filter,F]=useState(''),[all,A]=useState(false)
 const {rows,spec}=feed
 if(!spec)return null
 const candidates=rows.filter(x=>!filter||brand(x.item.url)===filter)
 const top=candidates.slice(0,5),{common,gap}=opportunities(spec,top)
 const focus=gap||common.find(x=>spec.signals.includes(x.topic))
 const creative=spec.kind==='hike'&&focus?.topic==='Variasi latihan'?['Jalur naiknya sama, latihannya harus sama juga?', 'Buka dari dua profil rute naik. Ajak talent memilih dua program yang sudah dicek di panel lalu perlihatkan bedanya dari samping. Hindari klaim bahwa program meniru rute tertentu.']:focus&&copyRules[focus.topic]
 const name=focus?.topic
 const intros=top.filter(x=>x.item.lead?.length)
 const leadThemes=common.map(c=>({topic:c.topic,n:intros.filter(x=>x.item.lead?.includes(c.topic)).length})).filter(c=>c.n).sort((a,b)=>b.n-a.n)
 const make=()=>{
 if(!focus)return
 const body=creative?.[1]||focus.idea
 edit({...idea,title:p.sku+' · '+focus.topic,format:'Reels',hook:creative?.[0]||'Sebelum pilih treadmill, udah cek bagian ini?',body:body+'\n\nCatatan produksi · '+focus.topic+' terdeteksi di '+focus.count+' dari '+top.length+' halaman sampel. Cek demo di unit '+p.sku+' sebelum shooting.\n'+top.map(x=>label(x.item)+' · '+x.item.url).join('\n'),cta:'Coba '+p.name+' di Total Fitness Official Store dan cek apakah cocok buat rutinitas lo.'})
 }
 return <section className="market">
 <Sync feed={feed}/>
 <div className="line wrap mhead"><h2>Kecocokan produk</h2><span className="spacer"/><select value={filter} onChange={e=>{F(e.target.value);A(false)}} aria-label="Filter brand"><option value="">Semua brand</option>{teams.map(t=><option key={t}>{t}</option>)}</select></div>
 <p className="caption">{p.sku} · {values(spec).filter(s=>s!=='—').join(' · ')}</p>
 <details className="how"><summary>Cara membaca skor</summary><p>Skala 0–100. Kandidat langsung tampil dulu, lalu urutan skor. Tipe curved dibandingkan dengan curved. Hiking memakai pembanding hiking atau tanjakan otomatis. Bobot jenis 25, motor 12, daya 7, kecepatan 12, panjang dan lebar masing-masing 11, kapasitas 10, mekanisme tanjakan 9, angka incline 10, harga 8. Selisih yang lebih besar menurunkan poin. Tanda — berarti data tidak tersedia.</p>
 <p>Hanya data sebanding yang dihitung. Cakupan terbatas menurunkan skor. Kesamaan tema menambah maksimal 3 poin. Kandidat langsung harus sejenis, tanpa konflik tipe motor, skor minimal 80, dengan minimal 4 parameter selain jenis dan cakupan minimal 70%. Kecocokan teknis belum membuktikan kesamaan pasar. Harga TF hanya dihitung jika dicantumkan dalam detail produk dengan format Rp10.000.000.</p></details>
 {!top.length?<p>Belum ada pembanding relevan untuk filter ini.</p>:<>
 {!candidates.some(x=>x.direct)&&<div className="caution">Belum ada kandidat langsung. Gunakan hasil ini sebagai referensi kreatif.</div>}
 <div className="rivals">{(all?candidates:top).map((row,i)=><details className="rival" key={row.item.url}>
 <summary><span className="order">{i+1}</span><span className="rinfo"><b>{label(row.item)}</b><small>{row.type} · {row.comparable} parameter + jenis</small></span>
 <span className="cost">{rupiah(row.item.spec.price)}</span><span className={'score '+(row.direct?'high':'')}>{row.score}<small>/100</small></span><ChevronDown size={17}/></summary>
 <Compare row={row} spec={spec} sku={p.sku}/></details>)}</div>
 {candidates.length>5&&<button className="text" onClick={()=>A(!all)}>{all?'Tampilkan 5 teratas':'Lihat semua '+candidates.length+' pembanding'}</button>}
 <div className="findings"><div><h3><ChartNoAxesCombined size={18}/> Pesan yang muncul</h3> {!!leadThemes.length&&<p><b>{leadThemes[0].topic}</b> muncul di {leadThemes[0].n} dari {intros.length} deskripsi pembuka yang teridentifikasi.</p>}<p>Kata kunci pada {top.length} halaman teratas, termasuk spesifikasi. Frekuensi ini belum mengukur performa iklan.</p>
 {common.slice(0,5).map(c=><div key={c.topic} className="bar"><span>{c.topic}</span><i><i style={{width:c.count/top.length*100+'%'}}/></i><b>{c.count}/{top.length}</b></div>)}</div>
 <div className="pitch"><small>{gap?'Peluang untuk diuji':'Tema bersama'}</small><h3>{name||'Cek unit lebih dulu'}</h3>
 {focus?<><p>{name} terdeteksi pada {focus.count} dari {top.length} halaman pembanding. {focus.idea}</p>{creative&&<strong>“{creative[0]}”</strong>}<button className="btn primary" onClick={make}><PenLine/>Buat brief dari riset</button></>:<p>Belum cukup detail produk untuk menyarankan angle. Lengkapi spesifikasi sebelum membuat klaim.</p>}</div></div>
 </>}
 </section>
}
export function CatalogMarket({p,q}:{p:Product,q:string}){
 const feed=useMarket(p,'',false)
 const [filter,F]=useState(''),[take,N]=useState(6)
 const items=feed.data.items.filter(x=>(!filter||filter===brand(x.url))&&[label(x),kinds[x.spec.kind],...x.spec.signals].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 return <section className="market libraryM"><Sync feed={feed}/><div className="line wrap mhead"><h2>Katalog treadmill · {items.length}</h2><span className="spacer"/><select aria-label="Pilih brand" value={filter} onChange={e=>{F(e.target.value);N(6)}}><option value="">Semua brand</option>{teams.map(t=><option key={t}>{t}</option>)}</select></div>
 <div className="grid">{items.slice(0,take).map(item=><div className="box" key={item.url}><small>{kinds[item.spec.kind]}</small><h3>{label(item)}</h3><b>{rupiah(item.spec.price)}</b><p>{values(item.spec).slice(1,-1).filter(x=>x!=='—').join(' · ')}</p><Source item={item}/></div>)}</div>
 {items.length>6&&<button className="text" onClick={()=>N(take===6?100:6)}>{take===6?'Lihat semua model':'Ringkas katalog'}</button>}
 <h2 className="mhead">Catatan riset</h2></section>
}
