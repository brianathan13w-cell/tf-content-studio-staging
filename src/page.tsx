"use client"
import React,{useState as useLocal, useEffect, useRef} from "react"
import {Columns3, Boxes, Lightbulb, BookOpen, ChartNoAxesCombined, Archive, Globe, ScanSearch, Search, Plus, ChevronDown, ChevronLeft,ChevronRight, SlidersHorizontal, CalendarDays, LayoutList, Layers, ListChecks, Clapperboard, Ellipsis, X, Image as Picture, CircleHelp, StickyNote, CloudCheck, Maximize2, Minus, Upload, Copy, ArrowUpRight, CircleDashed,Download, Check, PanelLeft, Library, PenLine, Sparkles, Move, FileText,Palette, Clipboard, TriangleAlert, RotateCcw, BookMarked, Link as LinkIcon, MoreHorizontal} from 'lucide-react'
import {Card,Product,State,Research,Metric,Note,seed,checks,formats,stages,colors,shots,template,fmt,key,move,monthStep,outline} from './model'
import {CatalogMarket} from './MarketPanel'
import {Explorer} from './Explorer'
import {lookup} from './analysis'
import {Settings2} from 'lucide-react'
import {AdminCenter} from './AdminCenter'
import {archived,blank,bytes,cleanProduct,inventory,maxBytes,productError,upsert} from './adminData'
import posts from './posts.json'
import boards from './boards.json'

const sections=['Papan konten','Bank ide','Arsip konten','Performa','Produk','Kompetitor','Riset','Panduan brand']
const nav=[Columns3,Lightbulb,Archive,ChartNoAxesCombined,Boxes,ScanSearch,Library,Palette]
const tabs=['Papan','Kalender','Kanvas','Daftar']
const tabIcons=[Columns3,CalendarDays,Layers,LayoutList]
const ico=[Clapperboard,Layers,Picture,CircleDashed]
const fresh=()=>crypto.randomUUID()
const norm=(s:string,q:string)=>key(s).includes(key(q))
const same=(s:string,q:string)=>s.toLowerCase().includes(q.toLowerCase())||!!key(q)&&norm(s,q)
const matchCard=(c:Card,q:string)=>same([c.title,c.sku,c.hook,c.body,c.target,c.format,c.pillar].join(' '),q)
const fname=(iso:string)=>iso.slice(0,7)
const cover=(pic:string)=>pic.length>2?{backgroundImage:'url("/api/cover?id='+encodeURIComponent(pic)+'")',backgroundSize:'cover',backgroundPosition:'center'}:{backgroundImage:'url(/shots.webp)',backgroundSize:'204% auto',backgroundPosition:(+pic%2?'99%':'1%')+' '+[4,49.8,95][Math.floor(+pic/2)]+'%'}
const safe=(s:string)=>/^https?:\/\//i.test(s)
const label=(s:string)=>s.length>24?s.slice(0,23)+'…':s
const day=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10)
function Pill({name}:{name:string}){const i=formats.indexOf(name),Icon=ico[i]||Picture;return <span className={'pill f'+i}><Icon size={14}/>{name}</span>}
function dl(name:string,text:string){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200)}
function useData(){
 const [data,set]=useLocal<State>(seed),[status,st]=useLocal('Memuat'),[ready,enable]=useLocal(false)
 const rev=useRef(0),val=useRef(seed),queue=useRef<State|null>(null),busy=useRef(false),blocked=useRef(false)
 async function load(){
  try{const r=await fetch('/api/data',{cache:'no-store'});if(!r.ok)throw Error();let b=await r.json() as {rev:number,data:State|null};rev.current=b.rev;val.current=b.data??seed;set(val.current);st('Tersimpan');enable(true)}
  catch{st('Gagal memuat')}
 }
 useEffect(()=>{load();const leave=(e:BeforeUnloadEvent)=>{if(queue.current||busy.current||blocked.current){e.preventDefault();e.returnValue=true}};window.addEventListener('beforeunload',leave);return()=>window.removeEventListener('beforeunload',leave)},[])
 async function flush(){
  if(busy.current||blocked.current)return
  busy.current=true;st('Menyimpan…')
  try{while(queue.current){
    let next:State=queue.current;queue.current=null
    const r=await fetch('/api/data',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:next,rev:rev.current})})
    if(r.status===409){blocked.current=true;st('Konflik versi');return}
    if(!r.ok)throw Error()
    rev.current=(await r.json() as {rev:number}).rev
   }st('Tersimpan')}
  catch{queue.current=val.current;st('Gagal menyimpan')}
  finally{busy.current=false}
 }
 function change(part:Partial<State>){if(!ready)return;val.current={...val.current,...part};set(val.current);queue.current=val.current;flush()}
 return {data,change,status,ready,retry:ready?flush:load}
}
function Modal({title,close,children,wide=false}:{title:string,close:()=>void,children:React.ReactNode,wide?:boolean}){
 return <div className="shade" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section role="dialog" aria-modal="true" aria-label={title} className={'modal '+(wide?'wide':'')}><header><h2>{title}</h2><button className="icon" aria-label="Tutup" onClick={close}><X/></button></header>{children}</section></div>
}
type Draft=Card&{idea?:boolean}
const back='https://docs.google.com/spreadsheets/d/1-gPwoc2rEGpqn2wwEyDLhOkIJ-lTvZ91ssPsdNoPNOE/edit#gid='
export default function Studio(){
 const {data:d,change,status,ready,retry}=useData()
 const [exploreSku,chooseProduct]=useLocal('')
 const [section,S]=useLocal(()=>new URLSearchParams(location.search).get('admin')==='1'?9:8),[view,V]=useLocal(0),[month,M]=useLocal("2027-01"),[q,Q]=useLocal(''),[format,F]=useLocal(''),[sku,K]=useLocal(''),[pop,P]=useLocal(''),[side,B]=useLocal(false),[hint,H]=useLocal(''),[modal,D]=useLocal(''),[edit,E]=useLocal<Draft|null>(null),[prod,U]=useLocal<Product|null>(null),[ref,R]=useLocal<Research|null>(null),[pick,J]=useLocal('TL-580'),[archive,A]=useLocal(0),[drag,G]=useLocal(''),[over,O]=useLocal(-1),[prompt,T]=useLocal(''),[wait,W]=useLocal(false),[target,Y]=useLocal('Pelari yang baru mencoba latihan hybrid'),[mode,I]=useLocal(0),[showMenu,Z]=useLocal(false)
 const search=useRef<HTMLInputElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const allProducts=inventory(d)
 const products=allProducts.filter(p=>!archived(d,p))
 const activeRefs=d.research.filter(r=>!d.archivedRefs?.includes(r.id))
 const pickSku=products.find(p=>p.sku===pick)?.sku||products[0].sku
 useEffect(()=>{if(ready&&pickSku!==pick)J(pickSku)},[ready,pickSku,pick])
 useEffect(()=>{
  const url=new URL(location.href)
  if(section===9){url.searchParams.set('admin','1');url.searchParams.delete('sku')}
  else url.searchParams.delete('admin')
  if(url.href!==location.href)window.history.replaceState(window.history.state,'',url.href)
 },[section])
 const loadedQuery=useRef(false)
 useEffect(()=>{
 if(!ready||loadedQuery.current)return
 loadedQuery.current=true
 const q=new URLSearchParams(location.search).get('sku')
 if(q){const list=lookup(products,q);if(list.length===1||(list.length>1&&list[0].rank<list[1].rank))chooseProduct(list[0].p.sku)}
 },[ready])
 useEffect(()=>{
 if(!ready||!loadedQuery.current||section!==8)return
 const url=new URL(location.href)
 if(exploreSku)url.searchParams.set('sku',exploreSku)
 else url.searchParams.delete('sku')
 if(url.href!==location.href)window.history.replaceState(window.history.state,'',url.href)
 },[ready,section,exploreSku])
 const close=()=>{D('');E(null);U(null);R(null);P('')}
 const reset=()=>{Q('');F('');K('')}
 function analyzeNow(sku:string){chooseProduct(sku);go(8);window.scrollTo(0,0)}
 function go(n:number){S(n);reset();close();Z(false);if(innerWidth<=900)B(false)}
 function msg(s:string){H(s);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>H(''),3200)}
 function show(s:string){P(pop===s?'':s)}
 useEffect(()=>{const handle=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(pop)P('');else close();Z(false)}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(section!==8){analyzeNow('')}setTimeout(()=>document.getElementById('skuBox')?.focus(),80)}}
 window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[pop,section])
 async function copy(text:string){try{await navigator.clipboard.writeText(text);msg('Tersalin ke clipboard')}catch{T(text);D('Salin teks')}}
 function ask(text:string){T('Content Studio '+text+(d.brand!==seed.brand?'\nPanduan kreatif workspace\n'+d.brand:''));D('Lanjut di ChatGPT');P('')}
 function card(c:Draft){close();E({...c});D(c.idea?'Simpan ide':c.id?'Detail konten':'Konten baru')}
 function start(stage=0,date=month+'-01',product=sku||pickSku){card({...template(date,product),stage,format:format||'Reels'})}
 function addIdea(){card({...template(month+'-01',pick),idea:true})}
 function patch(x:Partial<Card>){E(e=>e?{...e,...x}:null)}
 function saveCard(){
 if(!edit||!edit.title.trim()||!edit.date)return
 const {idea,...item}=edit
 const feed=idea?'ideas':'cards',exists=d[feed].some(r=>r.id===item.id)
 const next={...item,id:item.id||fresh()}
 change({[feed]:exists?d[feed].map(r=>r.id===item.id?next:r):[next,...d[feed]]})
 if(!idea){go(0);M(fname(item.date))}else go(1)
 msg(idea?'Ide disimpan':'Kartu disimpan')
 }
 function promoted(c:Card){card({...c,id:'',idea:false,date:month+'-'+(fname(c.date)===month?c.date.slice(-2):'01'),stage:1})}
 function put(c:Card){change({cards:d.cards.map(a=>c.id===a.id?c:a)});P('')}
 const active=d.cards.filter(c=>!c.arch&&fname(c.date)===month)
 const filtered=active.filter(c=>matchCard(c,q)&&(!format||format===c.format)&&(!sku||sku===c.sku))
 const history=d.cards.filter(c=>c.arch&&matchCard(c,q))
 const selected=products.find(p=>p.sku===pick)??products[0]
 function research(type='Kompetitor',r?:Research){R(r||{id:'',title:'',sku:pick,type,url:'',body:''});D(r?'Edit referensi':'Tambah referensi')}
 function pView(p:Product){U(p);D('Detail produk')}
 function pList(actual?:string){return <>{actual&&!products.some(p=>p.sku===actual)&&<option value={actual}>{actual} · Arsip</option>}{products.map(p=><option key={p.sku} value={p.sku}>{p.sku}{p.name!==p.sku?' · '+p.name:''}</option>)}</>}
 function task(p:Product){ask('/product '+p.sku+' — '+p.name+'. '+p.info+'\nCek ulang sumber produk, riset kompetitor lokal dan global, lalu usulkan 3 angle yang beda dari histori. Pisahkan fakta dan asumsi.')}
 function drop(e:React.DragEvent,i:number,before?:string,date?:string){
 e.preventDefault();e.stopPropagation();const id=drag||e.dataTransfer.getData('text/plain')
 if(date){const c=d.cards.find(a=>a.id===id);if(c)put({...c,date})}else change({cards:move(d.cards,id,i,before)})
 G('');O(-1)
 }
 function tile(c:Card){
 return <article key={c.id} tabIndex={0} onKeyDown={e=>{if(e.target===e.currentTarget&&e.key==='Enter')card(c)}} role="button" aria-label={c.title} className={'tile '+(drag===c.id?'dragging':'')} draggable onDragStart={e=>{P('');G(c.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',c.id)}} onDragEnd={()=>{G('');O(-1)}} onDrop={e=>drop(e,c.stage,c.id)} onClick={()=>card(c)}>
 {c.cover&&<div className="photo" style={cover(c.cover)}/>}
 <div className="inside">
 <div className="line meta"><Pill name={c.format}/><span className="sku">{label(c.sku)}</span><button className="icon more" aria-label="Opsi kartu" onClick={e=>{e.stopPropagation();show(c.id)}}><Ellipsis/></button>
 {pop===c.id&&<div className="pop" onClick={e=>e.stopPropagation()}><button onClick={()=>card(c)}><PenLine/>Edit</button><button onClick={()=>card({...c,id:'',title:c.title+' (salinan)',checks:[],url:'',x:undefined,y:undefined})}><Copy/>Duplikat</button><button onClick={()=>{put({...c,arch:true});msg('Dipindah ke Arsip konten')}}><Archive/>Arsipkan</button></div>}</div>
 <h3>{c.title}</h3>
 <div className="foot line"><CalendarDays/>{fmt(c.date)}<span className="spacer"/><ListChecks/>{c.checks.length}/{checks.length}</div>
 </div></article>
 }
 function csv(){
 const clean=(s:string)=>'"'+(/^[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 dl('TF-'+month+'.csv','\uFEFF'+[['Tanggal','Judul','Tahap','Model','Format','Pilar','Audience','Hook','Storyline','CTA','QC'],...filtered.map(c=>[c.date,c.title,stages[c.stage],c.sku,c.format,c.pillar,c.target,c.hook,c.body,c.cta,c.checks.join(', ')])].map(row=>row.map(clean).join(',')).join('\r\n'));P('')
 }
 const buttons=[()=>start(),addIdea,()=>A((archive+1)%3),()=>D('Catat Insight'),()=>{U({name:'',sku:'',source:'Brief Bri',cat:'',info:''});D('Produk baru')},()=>research(),()=>research('Riset'),()=>D('Edit panduan')]
 const actions=['Konten baru','Ide baru','Ganti kategori','Catat Insight','Produk baru','Referensi','Sumber baru','Edit panduan']
 const jump=(k:string)=>{go(1);J(k);D('Racik ide')}
 const fields=(title:string,v:string,set:(v:string)=>void,multi=0,req=false,tip='')=><label>{title}{multi?<textarea rows={multi} required={req} value={v} placeholder={tip} onChange={e=>set(e.target.value)}/>:<input required={req} value={v} placeholder={tip} onChange={e=>set(e.target.value)}/>}</label>
 const refs=activeRefs.filter(r=>r.type===sections[section]&&same([r.title,r.sku,r.body].join(' '),q))
 function link(r:Research){return <div className="box" key={r.id}><div className="line"><small>{r.sku}</small><span className="spacer"/><button className="icon" aria-label="Edit referensi" onClick={()=>research(r.type,r)}><PenLine/></button></div><h3>{r.title}</h3><p>{r.body}</p><div className="line wrap">{safe(r.url)&&<a href={r.url} target="_blank" rel="noreferrer">Buka sumber <ArrowUpRight/></a>}<span className="spacer"/><button className="text" onClick={()=>card({...template(month+'-01',r.sku),title:r.title,body:r.body+'\n'+r.url})}>Jadikan brief</button></div></div>}
 const listProd=products.filter(p=>same(p.name+' '+p.sku+' '+p.cat,q))
 const dayOne=(new Date(month+'-01T12:00Z').getUTCDay()+6)%7
 const dayCount=+new Date(Date.parse(monthStep(month,1)+'-01T12:00Z')-86400000).getUTCDate()
 const selectedPost=posts.filter(r=>same(r.slice(1,5).join(' '),q))
 const selectedBoards=boards.filter(r=>same(r[1],q)||!!q&&key(q).length>=3&&key(r[1]).includes(key(q).replace(/^(tl|hg)/,''))&&!!key(q).replace(/^(tl|hg)/,''))
 const generator=()=>{const s=selected.name,k=selected.sku
 return [
 ['Pertama kali coba '+s,'Pernah lewatin alat ini karena bingung cara pakainya?','Tunjukkan situasi yang familiar buat '+target+'. Ikuti percobaan pertama memakai '+s+' dengan trainer. Rekam satu hal yang akhirnya dipahami talent.','Save dulu buat sesi berikutnya.'],
 ['Satu detail dari '+k,'Kalau cuma lihat fotonya, lo mungkin kelewat detail ini.','Buka dari detail fisik '+s+' yang bisa diverifikasi. Perlihatkan pemakaiannya dari samping, lalu ceritakan dampaknya buat '+target+'.','Coba langsung di Total Fitness Official Store.'],
 [s+' di sela rutinitas','Kapan terakhir lo ganti rutinitas latihan?','Ikuti satu hari '+target+'. Tunjukkan momen saat talent memilih '+s+', lalu rekam kesan jujur setelah sesi berakhir.','Kirim ke partner latihan lo.']
 ][mode]}
 const [gtitle,ghook,gbody,gcta]=generator()
 async function upload(f:File){if(f.size>4000000||!['image/png','image/jpeg','image/webp'].includes(f.type)){msg('Pilih JPG, PNG, atau WebP sampai 4 MB.');return}W(true);try{let r=await fetch('/api/cover',{method:'POST',body:f});if(!r.ok)throw Error();let id=(await r.json() as {id:string}).id;E(old=>old&&old.id===edit?.id?{...old,cover:id}:old)}catch{msg('Gagal mengunggah gambar.')}finally{W(false)}}
 return <div className={'app '+(side?'toggle ':'')+(showMenu?'responsive':'')} onClick={e=>{if(!(e.target as Element).closest('.pop,button,.picker'))P('')}}>
 {side&&<div className="mobShade" onClick={()=>B(false)}/>}
 <aside><div className="brand"><img src="/favicon.svg" alt="TF"/> <div>Content Studio<span>Total Fitness</span></div></div>
 <button className={'nav explorerNav '+(section===8?'active':'')} onClick={()=>analyzeNow('')}><Search/>Cari SKU</button>
 {sections.map((n,i)=>{const Icon=nav[i];return <React.Fragment key={n}>{(i===0||i===4)&&<div className="navLabel">{i===0?'Workspace':'Library'}</div>}<button className={'nav '+(i===section?'active':'')} onClick={()=>go(i)}><Icon/>{n}{i===1&&<small>{d.ideas.length}</small>}</button></React.Fragment>})}
 <div className="spacer"/><button className={'nav ahNav '+(section===9?'active':'')} onClick={()=>go(9)}><Settings2/>Admin Center</button><button className="nav" onClick={()=>D('Panduan Content Studio')}><CircleHelp/>Panduan</button><button className="user" onClick={()=>D('Workspace privat')}><b>BW</b><div>Bri Wicaksono<span>Total Fitness</span></div><MoreHorizontal/></button>
 </aside>
 <main>
 <div className="top"><span className="stage-tag">Staging</span><button aria-label="Toggle menu" className="icon" onClick={()=>B(!side)}><PanelLeft/></button><i/><span className="bread">Total Fitness <ChevronRight/> <strong>{section===9?"Admin Center":sections[section]||"Cari SKU"}</strong></span>
 <span className="spacer"/>{section===9?<button className="text" onClick={()=>analyzeNow('')}><Search/>Cari SKU</button>:section===8?<button className="text" onClick={()=>go(0)}><Columns3/>Papan konten</button>:<div className="search"><Search/><input ref={search} aria-label="Pencarian" placeholder={['Cari konten…','Cari ide…','Cari arsip…','Cari judul…','Cari produk…','Cari brand…','Cari riset…','Cari panduan…'][section]} value={q} onKeyDown={e=>{if(e.key==="Enter"&&lookup(products,q).length){const m=lookup(products,q); if(m.length===1||m[0].rank<m[1].rank)analyzeNow(m[0].p.sku);else{analyzeNow("");msg("Cari SKU lengkap untuk membedakan varian.")}}}} onChange={e=>Q(e.target.value)}/>{q?<button aria-label="Hapus pencarian" className="icon" onClick={()=>Q('')}><X/></button>:<kbd>⌘ K</kbd>}</div>}
 <button className="icon" aria-label="Panduan" onClick={()=>D('Panduan Content Studio')}><CircleHelp/></button></div>
 <div className="page">
 {section===9?(ready?<AdminCenter d={d} status={status} change={change} notify={msg} download={dl} edit={p=>{U(p||{...blank,source:'Brief Bri'});D(p?'Edit produk':'Produk baru')}} refEdit={r=>research('Kompetitor',r)}/>:<p>Memuat Admin Center…</p>):section===8?<Explorer products={products} ready={ready} sku={exploreSku} onRun={chooseProduct} d={{...d,research:activeRefs}} month={month} edit={card} ask={ask} copy={copy} product={pView} art={cover} create={v=>{U({sku:v.toUpperCase(),name:'',cat:'',info:'',source:'Brief Bri'});D('Produk baru')}}/>:<div className="heading line wrap"><h1>{section===9?"Admin Center":sections[section]||"Cari SKU"}</h1>
 {section===0&&<div className="picker"><button aria-label="Bulan sebelumnya" className="icon" onClick={()=>M(monthStep(month,-1))}><ChevronLeft/></button><button onClick={()=>show('month')}>{fmt(month,true)}<ChevronDown size={15}/></button><button aria-label="Bulan berikutnya" className="icon" onClick={()=>M(monthStep(month,1))}><ChevronRight/></button>
 {pop==='month'&&<div className="pop months"><label>Bulan kerja<input type="month" value={month} onChange={e=>{if(e.target.value){M(e.target.value);P('')}}}/></label><button onClick={()=>{M('2027-01');P('')}}>Draft Januari 2027</button><button onClick={()=>{M(day().slice(0,7));P('')}}>Bulan ini</button></div>}</div>}
 <span className="spacer"/>
 {section===0&&<button className="btn light export" disabled={!filtered.length} title="Ekspor papan ke CSV" onClick={csv}><Download/>Ekspor</button>}
 {section===1&&<button className="btn light" onClick={()=>D('Racik ide')}><Sparkles/>Racik ide</button>}
 {section!==2&&<button disabled={!ready} className="btn primary" onClick={buttons[section]}>{section===7?<PenLine/>:<Plus/>}{actions[section]}</button>}</div>}
 {status!=='Tersimpan'&&status!=='Menyimpan…'&&<div className="banner">{status}{status!=='Memuat'&&<>{status==='Konflik versi'?<><span>Ada perubahan di perangkat lain. Unduh salinan sebelum memuat ulang.</span><button onClick={()=>dl('TF-backup.json',JSON.stringify(d))}>Unduh salinan</button><button onClick={()=>location.reload()}>Muat ulang</button></>:<button onClick={retry}>Coba lagi</button>}</>}</div>}
 {section===0&&<>
 <div className="toolbar"><div className="tabs">{tabs.map((t,i)=>{const Icon=tabIcons[i];return <button key={t} className={view===i?'sel':''} onClick={()=>V(i)}><Icon/>{t}</button>})}</div><div className="spacer"/>
 <div className="relative"><button className={'filter '+(sku||format?'on':'')} onClick={()=>show('filter')}><SlidersHorizontal/>Filter{(sku||format)&&' •'}</button>
 {pop==='filter'&&<div className="pop filters"><label>Format<select value={format} onChange={e=>F(e.target.value)}><option value="">Semua format</option>{formats.map(f=><option key={f}>{f}</option>)}</select></label><label>Produk<select value={sku} onChange={e=>K(e.target.value)}><option value="">Semua produk</option>{[...new Set(active.map(c=>c.sku))].map(k=><option key={k}>{k}</option>)}</select></label><button onClick={()=>{reset();P('')}}>Hapus filter</button></div>}</div>
 </div>
 {(sku||format||q)&&<div className="line stats">{filtered.length} hasil {sku} {format}<button className="text" onClick={reset}>Reset</button></div>}
 {view===0&&<div className="board">{stages.map((stage,i)=>{const list=filtered.filter(c=>c.stage===i);return <section key={stage} className={'lane '+(over===i?'over':'')} onDragOver={e=>{e.preventDefault();O(i)}} onDrop={e=>drop(e,i)}>
 <div className="laneTop"><span className="dot" style={{background:colors[i]}}/>{stage}<em>{list.length}</em><span className="spacer"/><button className="icon" aria-label={'Tambah '+stage} onClick={()=>start(i)}><Plus/></button></div>
 {list.map(tile)}<button className="add" onClick={()=>start(i)}><Plus/>Tambah konten</button></section>})}</div>}
 {view===1&&<div className="tablewrap"><div className="calendar">{'Sen Sel Rab Kam Jum Sab Min'.split(' ').map(a=><b key={a}>{a}</b>)}{Array.from({length:dayOne+dayCount},(_,i)=>{let date=month+'-'+String(i-dayOne+1).padStart(2,'0');return i<dayOne?<div key={i}/>:<div key={i} onDragOver={e=>e.preventDefault()} onDrop={e=>drop(e,0,'',date)}><button className="line date" onClick={()=>start(0,date)}>{i-dayOne+1}<Plus/></button>{filtered.filter(c=>c.date===date).map(c=><button draggable onDragStart={e=>e.dataTransfer.setData('text/plain',c.id)} className="event" key={c.id} style={{borderColor:colors[c.stage]}} onClick={()=>card(c)}>{c.title}</button>)}</div>})}</div></div>}
 {view===2&&<Canvas key={month} cards={filtered} month={month} data={d} change={change} open={card}/>}
 {view===3&&<div className="rows">{filtered.length===0&&<p>Belum ada konten yang cocok.</p>}{[...filtered].sort((a,b)=>a.date.localeCompare(b.date)).map(c=><button className="row" key={c.id} onClick={()=>card(c)}><small>{fmt(c.date)}</small><strong>{c.title}</strong><small>{c.sku}</small><Pill name={c.format}/><span>{stages[c.stage]}</span></button>)}</div>}
 </>}
 {section===1&&<div className="grid">{d.ideas.filter(c=>matchCard(c,q)).map(c=><div key={c.id} className="box"><div className="line"><Pill name={c.format}/><small>{c.sku}</small><span className="spacer"/><button className="icon" title="Edit" onClick={()=>card({...c,idea:true})}><PenLine/></button></div><h3>{c.title}</h3><p>{c.hook}</p><button className="text" onClick={()=>promoted(c)}><Plus/>Jadikan brief</button></div>)}</div>}
 {section===2&&<><div className="tabs">{['Published · '+selectedPost.length,'Storyboard · '+selectedBoards.length,'Arsip papan · '+history.length].map((n,i)=><button key={n} className={archive===i?'sel':''} onClick={()=>A(i)}>{n}</button>)}</div>
 <p>{['Indeks Januari–September 2026. Buka unggahan untuk melihat konten asli.','Judul tab storyboard. Status tayang perlu dicek terpisah.','Pulihkan konten untuk menampilkannya lagi di papan.'][archive]}</p>
 <div className="rows">{archive===0?selectedPost.map(r=><a className="row" key={r[0]} href={r[5]} target="_blank" rel="noreferrer"><small>{r[1]}</small><section><b>{r[3]} · {r[2]}</b><p>{r[4]}…</p></section><ArrowUpRight/></a>):archive===1?selectedBoards.map(([gid,t])=><a className="row" href={back+gid} key={gid} target="_blank" rel="noreferrer"><FileText/><strong>{t}</strong><ArrowUpRight/></a>):history.map(c=><div className="row" key={c.id}><strong>{c.title}</strong><span>{c.date}</span><button className="text" onClick={()=>{put({...c,arch:false});go(0);M(fname(c.date))}}><RotateCcw/>Pulihkan</button></div>)}</div></>}
 {section===3&&<><p>Input manual dari Instagram Insights. Persentase dihitung terhadap reach pada tanggal pengukuran.</p><div className="grid">{d.metrics.filter(m=>same(m.title,q)).map(m=><div key={m.id} className="box"><small>{m.date} · {m.paid}</small><h3>{m.title}</h3><p>{m.views} views · {m.reach} reach</p><strong>{m.reach?(m.saves/m.reach*100).toFixed(2)+'%':'—'} saves · {m.reach?(m.shares/m.reach*100).toFixed(2)+'%':'—'} shares</strong><button className="text" onClick={()=>ask('/review '+JSON.stringify(m))}>Salin untuk analisis</button></div>)}</div>{!d.metrics.length&&<div className="empty"><ChartNoAxesCombined/><h2>Belum ada data performa</h2><p>Mulai dengan satu postingan yang sudah tayang.</p><button className="btn light" onClick={buttons[3]}>Catat Insight</button></div>}</>}
 {section===4&&<><p>{listProd.length} entri · Katalog 2026 dan produk tambahan</p><div className="grid">{listProd.map(p=><button key={p.sku} className="box product" onClick={()=>pView(p)}><div className="line"><Boxes/><small>{p.cat}</small></div><h3>{p.sku}</h3>{p.sku!==p.name&&<div>{p.name}</div>}<small>{p.source}</small></button>)}</div></>}
 {section===5&&<CatalogMarket p={selected} q={q}/>}
 {(section===5||section===6)&&<><div className="line wrap sub"><span>{refs.length} referensi · Koleksi awal 18 Des 2026</span><span className="spacer"/><select aria-label="Model untuk riset" value={pick} onChange={e=>J(e.target.value)}>{pList()}</select><button className="btn light" onClick={()=>ask((section===5?'/benchmark ':'/research ')+pick+' '+selected.name+' — cek sumber terbaru dan peluang konten.')}>Siapkan perintah riset</button></div><div className="grid">{refs.map(link)}</div></>}
 {section===7&&<section className="box prose">{d.brand.split('\n\n').filter(s=>same(s,q)).map((s,i)=><div key={i}><h3>{s.split('\n')[0]}</h3>{s.split('\n').slice(1).join('\n')}</div>)}</section>}
 {q&&((section===1&&!d.ideas.some(c=>matchCard(c,q)))||(section===4&&!listProd.length)||(section===6&&!refs.length)||(section===2&&![selectedPost,selectedBoards,history][archive].length)||(section===3&&d.metrics.length>0&&!d.metrics.some(m=>same(m.title,q)))||(section===7&&!same(d.brand,q)))&&<div className="empty">Tidak ada hasil yang cocok.<button className="text" onClick={reset}>Hapus pencarian</button></div>}
 <footer className="line">{status==='Tersimpan'?<CloudCheck/>:<TriangleAlert/>}{status}<span>·</span> Staging privat</footer></div></main>
 {modal&&<Modal title={modal} close={close} wide={!!edit&&!prompted(modal)}>
 {edit&&!prompted(modal)&&<form onSubmit={e=>{e.preventDefault();saveCard()}}>
 {edit.cover&&<div className="hero" style={cover(edit.cover)}/>}
 {fields('Judul konten',edit.title,title=>patch({title}),0,true,'Contoh: The Second Kilometer')}
 <div className="pair"><label>Produk<select value={edit.sku} onChange={e=>patch({sku:e.target.value})}>{pList(edit.sku)}</select></label><label>Format<select value={edit.format} onChange={e=>patch({format:e.target.value})}>{formats.map(f=><option key={f}>{f}</option>)}</select></label></div>
 {!edit.idea&&<div className="pair"><label>Tanggal rencana<input type="date" required value={edit.date} onChange={e=>patch({date:e.target.value})}/></label><label>Tahap<select value={edit.stage} onChange={e=>patch({stage:+e.target.value})}>{stages.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></label></div>}
 <div className="pair">{fields('Audiens',edit.target,target=>patch({target}))}<label>Pilar<select value={edit.pillar} onChange={e=>patch({pillar:e.target.value})}><option>Education</option><option>Product</option></select></label></div>
 {fields('Hook',edit.hook,hook=>patch({hook}),2)}
 {fields('Alur & storyboard',edit.body,body=>patch({body}),5)}
 {fields('CTA',edit.cta,cta=>patch({cta}),2)}
 <div><b>Cover referensi</b><p>Visual konsep AI. Untuk produksi, unggah foto unit asli.</p><div className="shots">{shots.map((s,i)=><button type="button" key={s} title={s} aria-label={s} className={edit.cover===String(i)?'chosen':''} style={cover(String(i))} onClick={()=>patch({cover:String(i)})}/>)}</div>
 <div className="line wrap"><label className="text upload"><Upload/>{wait?'Mengunggah…':'Unggah cover'}<input type="file" accept="image/png,image/webp,image/jpeg" hidden onChange={e=>e.target.files?.[0]&&upload(e.target.files[0])}/></label>{edit.cover&&<button className="text" type="button" onClick={()=>patch({cover:''})}>Lepas cover</button>}</div></div>
 {!edit.idea&&<><b>Quality control · {edit.checks.length}/5</b>{checks.map(t=><label className="line check" key={t}><input type="checkbox" checked={edit.checks.includes(t)} onChange={e=>patch({checks:e.target.checked?[...edit.checks,t]:edit.checks.filter(a=>a!==t)})}/>{t}</label>)}
 <div className="line wrap"><button type="button" className="text" onClick={()=>copy(outline(edit))}><Copy/>Salin brief</button><button type="button" className="text" onClick={()=>dl('TF-'+edit.sku+'.txt',outline(edit))}><Download/>Unduh</button><button type="button" className="text" onClick={()=>ask('/storyboard '+outline(edit))}><Sparkles/>Siapkan prompt</button></div></>}
 <div className="bottom"><button type="button" className="btn light" onClick={close}>Batal</button><button className="btn primary" disabled={wait||!ready}>Simpan {edit.idea?'ide':'konten'}</button></div></form>}
 {(modal==='Produk baru'||modal==='Edit produk')&&prod&&<form onSubmit={e=>{e.preventDefault();const item=cleanProduct(prod),err=productError(item);if(err)return msg(err);if(modal==='Produk baru'&&allProducts.some(p=>key(item.sku)===key(p.sku)))return msg('SKU sudah ada. Periksa produk aktif dan arsip.');const next=upsert(d,[item]);if(bytes({...d,products:next})>maxBytes)return msg('Batas penyimpanan 1,6 MB terlampaui.');change({products:next});Q('');J(item.sku);if(section===9)close();else analyzeNow(item.sku)}}>
 {modal==='Edit produk'?<b>{prod.sku}</b>:fields('Kode produk',prod.sku,sku=>U({...prod,sku:sku.toUpperCase().trim()}),0,true)}{fields('Nama',prod.name,name=>U({...prod,name}),0,true)}{fields('Kategori',prod.cat,cat=>U({...prod,cat}),0,true)}{fields('Sumber informasi',prod.source,source=>U({...prod,source}),0,true)}{fields('Spesifikasi yang sudah dikonfirmasi',prod.info,info=>U({...prod,info}),6,true)}<button className="btn primary">Simpan produk</button></form>}
 {modal==='Detail produk'&&prod&&<div className="stack"><small>{prod.cat} · {prod.source}</small><h2>{prod.sku} · {prod.name}</h2><div className="details">{prod.info}</div>
 <div className="line wrap"><button className="btn primary" onClick={()=>start(0,month+'-01',prod.sku)}><Plus/>Buat konten</button><button className="btn light" onClick={()=>jump(prod.sku)}>Racik ide</button></div>
 <button className="text" onClick={()=>D('Edit produk')}><PenLine/>Perbarui spesifikasi</button><button className="btn primary" onClick={()=>analyzeNow(prod.sku)}><ScanSearch/>Jalankan analisis</button><button className="text" onClick={()=>task(prod)}><Sparkles/>Siapkan /product untuk ChatGPT</button>
 <button className="text" onClick={()=>{go(2);A(0);Q(prod.sku)}}><Archive/>Cek riwayat posting</button>
 {activeRefs.filter(r=>r.sku===prod.sku).map(link)}</div>}
 {ref&&!prompted(modal)&&<form onSubmit={e=>{e.preventDefault();if(!ref.title.trim()||!ref.body.trim())return msg('Lengkapi judul dan temuan.');if(ref.url&&!safe(ref.url))return msg('Gunakan tautan https atau http.');const research=[{...ref,id:ref.id||fresh()},...d.research.filter(r=>r.id!==ref.id)];if(bytes({...d,research})>maxBytes)return msg('Batas penyimpanan 1,6 MB terlampaui.');change({research});close();Q('')}}>
 {fields('Judul atau brand',ref.title,title=>R({...ref,title}),0,true)}
 <label>SKU<select value={ref.sku} onChange={e=>R({...ref,sku:e.target.value})}>{pList(ref.sku)}</select></label>
 {fields('URL sumber',ref.url,url=>R({...ref,url}))}{fields('Temuan & peluang',ref.body,body=>R({...ref,body}),5,true)}<button className="btn primary">Simpan referensi</button></form>}
 {modal==='Racik ide'&&<div className="stack"><label>Produk<select value={pick} onChange={e=>J(e.target.value)}>{pList()}</select></label>
 {fields('Target audiens',target,Y)}
 <label>Pendekatan<select value={mode} onChange={e=>I(+e.target.value)}>{['Pengalaman pertama','Demo fitur','Lifestyle'].map((s,i)=><option key={i} value={i}>{s}</option>)}</select></label>
 <div className="box"><small>Template awal · {pick}</small><h3>{gtitle}</h3><b>{ghook}</b><p>{gbody}</p>{gcta}</div>
 <button className="btn primary" onClick={()=>card({...template(month+'-01',pick),title:gtitle,target,hook:ghook,body:gbody,cta:gcta,idea:true})}>Edit ide</button>
 <button className="text" onClick={()=>ask('/explore '+pick+' · '+selected.name+' untuk '+target+'. Sudut pandang '+gtitle+'. Cek riwayat dan buat 3 opsi berbeda.')}>Siapkan prompt eksplorasi</button></div>}
 {modal==='Catat Insight'&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const m={...Object.fromEntries(f),id:fresh()} as unknown as Metric;for(const k of ['views','reach','shares','saves'] as const)m[k]=+m[k];change({metrics:[m,...d.metrics]});close();Q('')}}><label>Judul postingan<input name="title" list="titles" required/><datalist id="titles">{d.cards.map(c=><option key={c.id}>{c.title}</option>)}</datalist></label><label>Tanggal pengukuran<input name="date" type="date" defaultValue={day()} required/></label><label>Distribusi<select name="paid"><option>Organik</option><option>Boosted</option></select></label><div className="pair">{['Views','Reach','Saves','Shares'].map(t=><label key={t}>{t}<input type="number" min="0" name={t.toLowerCase()} required/></label>)}</div><button className="btn primary">Simpan Insight</button></form>}
 {modal==='Edit panduan'&&<form onSubmit={e=>{e.preventDefault();change({brand:String(new FormData(e.currentTarget).get('brand'))});close();Q('')}}><textarea rows={18} name="brand" defaultValue={d.brand} required/><button className="btn primary">Simpan panduan</button></form>}
 {prompted(modal)&&<div className="stack">{modal==='Lanjut di ChatGPT'&&<p>Salin dan kirim pesan ini ke chat Content Studio. Hasil riset bisa lo tempel kembali di Riset, Kompetitor atau kartu terkait.</p>}<textarea aria-label="Perintah" rows={9} value={prompt} onFocus={e=>e.target.select()} onChange={e=>T(e.target.value)}/><button className="btn primary" onClick={()=>copy(prompt)}><Copy/>Salin teks</button>{edit&&<button className="text" onClick={()=>D('Detail konten')}>Kembali ke editor</button>}</div>}
 {(modal==='Panduan Content Studio'||modal==='Workspace privat')&&<div className="stack guide"><h3>Staging · Total Fitness</h3><p>Data uji tersimpan terpisah dari aplikasi utama.</p><p>Januari 2027 berisi contoh draft untuk dicoba. Tanggal dan tahap awal adalah usulan. Cover AI berfungsi sebagai referensi visual.</p><b>Atur alur produksi</b><p>Klik kartu untuk mengedit, unggah cover atau isi QC. Geser kartu ke kolom lain atau ubah tahap dari editor. Di Kalender, tarik ke tanggal baru. Di Kanvas, geser kartu dan tambahkan catatan.</p><b>Riset produk</b><p>Di Cari SKU, ketik kode lengkap dan tekan Enter. Aplikasi menggabungkan data produk, catatan kompetitor, histori, dan aturan konten. Pengecekan web hanya memeriksa halaman publik yang sudah dipilih. Untuk pencarian sumber baru gunakan riset lanjutan di chat. Data chat, Google Drive dan Insights belum tersinkron otomatis.</p><b>Admin Center</b><p>Kelola produk dan referensi, impor katalog, sunting panduan, serta unduh atau pulihkan cadangan. Semua pengguna login staging bersama memiliki akses yang sama.</p><b>Data privat</b><p>Perubahan tersimpan setelah status Tersimpan muncul. Arsip dan katalog adalah indeks awal per 18 Desember 2026. Ekspor untuk membuat salinan papan.</p><button className="btn light" onClick={()=>dl('TF-workspace.json',JSON.stringify(d))}><Download/>Unduh data kerja</button></div>}
 </Modal>}
 {hint&&<div className="toast" role="status">{hint}</div>}</div>
}
function prompted(s:string){return s==='Lanjut di ChatGPT'||s==='Salin teks'}
function Canvas({cards,month,data,change,open}:{cards:Card[],month:string,data:State,change:(x:Partial<State>)=>void,open:(c:Card)=>void}){
 const [z,zoom]=useLocal(.93),[dx,shift]=useLocal({x:0,y:0}),[pt,setPt]=useLocal<{id:string,x:number,y:number}|null>(null)
 const pointer=useRef<{id:string,x:number,y:number,startX:number,startY:number}|null>(null)
 const [note,N]=useLocal<Note|null>(null)
 const notes=data.notes.filter(t=>t.month===month)
 const down=(e:React.PointerEvent,id:string,x:number,y:number)=>{e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);pointer.current={id,x,y,startX:e.clientX,startY:e.clientY}}
 const move=(e:React.PointerEvent)=>{const p=pointer.current;if(!p)return
 const tx=e.clientX-p.startX,ty=e.clientY-p.startY
 if(p.id==='pan')shift({x:p.x+tx,y:p.y+ty})
 else if(Math.abs(tx)+Math.abs(ty)>4)setPt({id:p.id,x:p.x+tx/z,y:p.y+ty/z})}
 function end(){const p=pointer.current;pointer.current=null;if(!p||p.id==='pan')return
 const n=notes.find(a=>a.id===p.id),c=cards.find(a=>a.id===p.id)
 if(pt){if(n)change({notes:data.notes.map(a=>a.id===pt.id?{...a,...pt}:a)})
 else change({cards:data.cards.map(a=>a.id===pt.id?{...a,...pt}:a)})}
 else if(n)N(n);else if(c)open(c);setPt(null)}
 return <><div className="tools line wrap"><button className="btn light" onClick={()=>N({id:fresh(),text:'',month,x:(40-dx.x)/z,y:(30-dx.y)/z})}><StickyNote/>Catatan</button><span className="spacer"/><button className="icon" title="Zoom out" onClick={()=>zoom(Math.max(.35,z-.1))}><Minus/></button>{Math.round(z*100)}%<button className="icon" title="Zoom in" onClick={()=>zoom(Math.min(1.8,z+.1))}><Plus/></button><button className="icon" title="Reset tampilan" onClick={()=>{shift({x:0,y:0});zoom(.93)}}><Maximize2/></button></div>
 <div className="canvas" style={{backgroundPosition:dx.x+'px '+dx.y+'px'}} onPointerDown={e=>down(e,'pan',dx.x,dx.y)} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{pointer.current=null;setPt(null)}}>
 <div style={{transform:'translate('+dx.x+'px,'+dx.y+'px) scale('+z+')',transformOrigin:'top left'}}>
 {[...cards,...notes].map((a,i)=>{const x=a.x??(25+i%4*263),y=a.y??(25+Math.floor(i/4)*252);return <button key={a.id} className={'float '+('text' in a?'sticky':'')} onPointerDown={e=>down(e,a.id,x,y)} onClick={e=>{if(e.detail===0){if('text' in a)N(a);else open(a)}}} style={{left:pt?.id===a.id?pt.x:x,top:pt?.id===a.id?pt.y:y,zIndex:pt?.id===a.id?5:undefined}}>{'text' in a?a.text:<>{a.cover&&<div className="photo" style={cover(a.cover)}/>}<div className="line"><Pill name={a.format}/><small>{a.sku}</small></div><h3>{a.title}</h3>{!a.cover&&<p>{a.hook}</p>}</>}</button>})}</div></div>
 {note&&<Modal title="Catatan kanvas" close={()=>N(null)}><div className="stack"><textarea autoFocus rows={5} value={note.text} onChange={e=>N({...note,text:e.target.value})}/><div className="line">{notes.some(a=>a.id===note.id)&&<button className="text" onClick={()=>{change({notes:data.notes.filter(a=>a.id!==note.id)});N(null)}}>Hapus catatan</button>}<span className="spacer"/><button disabled={!note.text.trim()} className="btn primary" onClick={()=>{change({notes:[...data.notes.filter(a=>a.id!==note.id),note]});N(null)}}>Simpan</button></div></div></Modal>}</>
}
