"use client"
import {useEffect,useState,useRef} from 'react'
import {Search,ScanSearch,Box,ClipboardList,Sparkles,BookOpen, Layers,ArrowUpRight, Cloud,Check, X, Plus,Copy, FileText,RefreshCw,History,ChevronRight,ChartNoAxesCombined,TriangleAlert,PenLine,Package,SearchCheck} from 'lucide-react'
import {Product,State,Card,outline,key} from './model'
import {lookup,analyze} from './analysis'
import {MatchPanel,useMarket} from './MarketPanel'
import {WebResult} from './sources'
type Format={d:State,products:Product[],month:string,ready:boolean,sku:string,onRun:(val:string)=>void,create:(q:string)=>void,edit:(c:Card&{idea?:boolean})=>void,product:(p:Product)=>void,ask:(text:string)=>void,copy:(s:string)=>void,art:(x:string)=>React.CSSProperties}
const tabs=['Ringkasan','Kompetitor','Histori','Ide & brief','QC & performa']
const boardLink='https://docs.google.com/spreadsheets/d/1-gPwoc2rEGpqn2wwEyDLhOkIJ-lTvZ91ssPsdNoPNOE/edit#gid='
export function Explorer(props:Format){
 const {products,ready,sku,onRun,art,create}=props
 const [q,setQ]=useState(sku),[focus,F]=useState(false),[idx,I]=useState(-1),[bad,B]=useState(''),[run,A]=useState(0)
 const input=useRef<HTMLInputElement>(null)
 const p=products.find(a=>a.sku===sku)
 const options=lookup(products,q).slice(0,7)
 const show=focus&&!!q.trim()&&!!options.length
 useEffect(()=>{setQ(sku);B('');I(-1)},[sku])
 function pick(s:string){setQ(s);F(false);I(-1);B('');onRun(s);A(n=>n+1);input.current?.blur()}
 function go(){if(!options.length){B(q.trim()?'Kode atau nama ini belum ditemukan.':'Masukkan kode atau nama produk.');return}
 if(idx<0&&options.length>1&&options[0].rank===options[1].rank){B('Pilih salah satu varian di bawah.');input.current?.focus();F(true);return}
 pick((options[idx]||options[0]).p.sku)}
 const choose=(v:string)=>{setQ(v);I(-1);B('');F(true)}
 const samples=[['TL-580','0'],['TL-588','3'],['TL-777','4']]
 const hero=!p
 return <section className={'explorer '+(hero?'landing':'')}>
 <div className="lookup">
 {hero&&<><div className="mark"><ScanSearch/></div><h1>Mau bahas produk apa?</h1><p>Masukkan SKU untuk cek selling point, kompetitor, histori, dan ide konten.</p></>}
 <form className="query" onSubmit={e=>{e.preventDefault();go()}}>
 <Search/><input id="skuBox" aria-label="Cari SKU atau nama produk" autoComplete="off" placeholder="Ketik SKU atau nama produk…" ref={input} value={q} onChange={e=>choose(e.target.value)}
 onFocus={()=>F(true)} onBlur={()=>F(false)} onKeyDown={e=>{if(e.key==='Escape'){F(false);input.current?.blur()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();F(true);I(i=>Math.max(0,Math.min(options.length-1,i+(e.key==='ArrowUp'?-1:1))))}
}}/>
 {q&&<button type="button" className="icon" aria-label="Bersihkan SKU" onClick={()=>{pick('');input.current?.focus()}}><X/></button>}
 <button type="submit" className="btn primary" disabled={!ready} onMouseDown={e=>e.preventDefault()}><Sparkles/>Analisis</button>
 {show&&<div className="suggest">{options.map(({p},i)=><button type="button" key={p.sku} onMouseDown={e=>e.preventDefault()} onClick={()=>pick(p.sku)} className={(idx===i||(idx<0&&i===0&&options[0].rank!==options[1]?.rank))?'hover':''}><b>{p.sku}</b><span>{p.sku===p.name?p.cat:p.name}</span><ChevronRight/></button>)}</div>}
 </form>
 {bad&&<div className="line bad" role="status">{bad}{q.trim()&&!options.length&&<button className="text" onClick={()=>create(q.trim())}><Plus/>Tambah produk</button>}</div>}
 {hero&&<div className="examples">Coba <button onClick={()=>pick('TL-146')}>TL-146</button><button onClick={()=>pick('HG-088')}>HG-088</button><button onClick={()=>pick('TL-805')}>TL-805</button><button onClick={()=>pick('TL-988')}>TL-988</button></div>}
 </div>
 {hero&&<div className="shelf"><div className="line wrap"><h2>Pilihan produk</h2><div className="spacer"/><button className="text" onClick={()=>create('')}><Plus/>Tambah produk</button></div>
 <div className="showcase">{samples.map(([s,photo])=>{const prod=products.find(x=>x.sku===s);return prod&&<button key={s} onClick={()=>pick(s)} disabled={!ready}><span className="cover" style={art(photo)}/><span className="name"><b>{prod.name}</b><small>{s} · {prod.cat}</small></span><ChevronRight/></button>})}</div>
 <small>Visual konsep · {products.length} entri produk dan varian</small></div>}
 {p&&ready&&!bad&&<Results key={p.sku+'-'+run} {...props} p={p}/>}
 </section>
}
function Results({d,month,p,copy,edit,product,ask}:Format&{p:Product}){
 const [tab,T]=useState(0),[live,L]=useState<WebResult[]|null>(null),[attempt,again]=useState(0)
 const r=analyze(p,d,month)
 const {group,links,ranked,flags,more,metrics,drafts,published,scripts}=r
 const market=useMarket(p,group)
 const topics=ranked.map(x=>x.card)
 const start=(c:Card,idea=false)=>edit({...c,idea})
 const primary=topics[0]
 useEffect(()=>{
 const ctl=new AbortController()
 if(market.spec||!links.length){L([]);return}
 L(null)
 const t=setTimeout(()=>{ctl.abort();L([])},9500)
 fetch('/api/sources?group='+encodeURIComponent(group),{signal:ctl.signal,cache:'no-store'}).then(async res=>{
 const values=await res.json();if(!ctl.signal.aborted)L(Array.isArray(values)?values as WebResult[]:[])
 }).catch(()=>{if(!ctl.signal.aborted)L([])}).finally(()=>clearTimeout(t))
 return()=>{clearTimeout(t);ctl.abort()}
 },[attempt,group])
 const counts=[null,market.spec?market.rows.length:links.length+more.filter(a=>a.type==='Kompetitor').length,published.length+scripts.length+drafts.length,topics.length,null]
 const topicsSeen=[...new Set(live?.flatMap(a=>a.tags)??[])]
 const details=(c:Card)=><div className="line wrap"><button className="btn primary" onClick={()=>start(c)}><PenLine/>Buat brief</button><button className="btn light" onClick={()=>start(c,true)}><Plus/>Bank ide</button><button className="icon" title="Salin brief" aria-label="Salin brief" onClick={()=>copy(outline(c))}><Copy/></button></div>
 const prompt='/product '+p.sku+' — '+p.name+'\n'+p.info+'\nCari materi publik baru untuk pembanding kategori '+p.cat+'. Gunakan brand yang relevan, cek USP, gaya visual dan temukan angle baru di luar: '+drafts.map(c=>c.title).join(', ')+'.'
 const extra=(type:string)=>more.filter(a=>a.type===type).map(a=><div key={a.id} className="entry"><strong>{a.title}</strong><p>{a.body}</p>{/^https?:\/\//i.test(a.url)&&<a rel="noreferrer" target="_blank" href={a.url}>Buka sumber <ArrowUpRight/></a>}</div>)
 const check=market.spec?(market.busy||market.status||'Lihat skor dan alasan kecocokan'):live===null?'Mengecek sumber…':links.length?live.length+' dari '+links.length+' halaman terbaca':'Belum ada halaman terkait'
 return <div className="result">
 <div className="line wrap resHead"><div className="pack"><Package/></div><div><small>{p.cat} · {p.source}</small><h1>{p.sku}{p.sku!==p.name&&<span> / {p.name}</span>}</h1></div><div className="spacer"/><button className="text" onClick={()=>copy(location.origin+location.pathname+'?sku='+encodeURIComponent(p.sku))}><Copy/>Salin link</button><button className="btn light" onClick={()=>product(p)}>Detail produk</button></div>
 <div className="tabs">{tabs.map((t,i)=><button key={i} className={tab===i?'sel':''} onClick={()=>T(i)}>{t}{counts[i]!==null&&<em>{counts[i]}</em>}</button>)}</div>
 {tab===0&&<><div className="split">
 <div className="box">
 <div className="eyeline"><Box/>Arah komunikasi</div>
 <h2>{r.headline}</h2><p>{r.message}</p>
 <span className="audience">{r.target}</span>
 {r.facts.length>0?<div>{r.facts.map(f=><div className="fact" key={f.title}><strong>{f.fact}</strong><p>{f.use}</p></div>)}</div>:<div className="fact"><strong>Catatan produk</strong><p>{p.info}</p></div>}
 <div className="verify"><TriangleAlert/>{flags[0]}</div>
 </div>
 <div className="summary">
 <div className="box lead"><div className="eyeline"><Sparkles/>Ide pilihan · {primary.format}</div><h2>{primary.title}</h2><p>“{primary.hook}”</p>{details(primary)}<button className="text" onClick={()=>T(3)}>Lihat semua ide dan alur</button></div>
 <button className="box compact" onClick={()=>T(1)}><ScanSearch/><span><strong>{counts[1]} pembanding{market.spec&&market.rows.length>0?' · '+market.rows[0].item.name+' '+market.rows[0].score+'/100':''}</strong><small>{check}</small></span><ChevronRight/></button>
 <button className="box compact" onClick={()=>T(2)}><History/><span><strong>{published.length} unggahan terindeks</strong><small>{scripts.length} storyboard · {drafts.length} ide dan draft</small></span><ChevronRight/></button>
 </div></div>
 <div className="box refs"><div className="eyeline"><BookOpen/>Bahan riset</div>{extra('Riset')}{!more.some(a=>a.type==='Riset')&&<p>{p.source} · Belum ada catatan riset terpisah untuk produk ini.</p>}<button className="text" onClick={()=>ask(prompt)}>Siapkan riset lanjutan di chat</button></div></>}
 {tab===1&&market.spec&&<><MatchPanel p={p} feed={market} idea={primary} edit={edit}/>{extra('Kompetitor')}<button className="text" onClick={()=>ask(prompt)}>Riset web lebih luas di chat</button></>}
 {tab===1&&!market.spec&&<>
 <div className="line wrap scan"><GlobeStatus/><b aria-live="polite">{check}</b><div className="spacer"/><button className="btn light" disabled={!links.length||live===null} onClick={()=>again(x=>x+1)}><RefreshCw/>Cek ulang</button></div>
 <p>Analisis kategori dari referensi terpilih. Saat pencarian, aplikasi membaca judul dan kata kunci halaman publik. Catatan strategi di bawah berasal dari kurasi 19 Des 2026.</p>
 {topicsSeen.length>0&&<div className="fact">Topik yang terdeteksi sekarang · {topicsSeen.join(' · ')}</div>}
 <div className="grid">{links.map(a=>{const signal=live?.find(b=>b.id===a.id);return <div className="box" key={a.id}><div className="eyeline">{signal?<Check/>:<BookOpen/>}{signal?'Terbaca · '+new Date(signal.at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})+' WIB':live===null?'Memeriksa…':'Referensi tersimpan'}</div><h3>{a.brand}</h3><strong>{a.usp}</strong><p>{a.style}</p>{signal&&<div className="signal"><small>Judul halaman</small><br/>{signal.title}{!!signal.tags.length&&<div className="chips">{signal.tags.map(t=><small key={t}>{t}</small>)}</div>}</div>}<a href={a.url} rel="noreferrer" target="_blank">Buka sumber <ArrowUpRight/></a></div>})}</div>
 {extra('Kompetitor')}
 <div className="box"><h3>Yang bisa TF coba</h3><p>{r.message} {primary.hook}</p><div className="line wrap"><button className="btn light" onClick={()=>T(3)}>Buka ide</button><button className="text" onClick={()=>ask(prompt)}>Riset web lebih luas di chat</button></div></div></>}
 {tab===2&&<div className="shelf log">
 <h3>Published · {published.length}</h3><p>Indeks Januari–September 2026. Pencocokan dari produk dan potongan caption.</p>
 {published.map(([id,date,type,name,cap,url])=><a className="entry" key={id} href={url} target="_blank" rel="noreferrer"><small>{date} · {type}</small><b>{name} <ArrowUpRight/></b><p>{cap}…</p></a>)}
 <h3>Storyboard · {scripts.length}</h3>{scripts.map(([id,title])=><a key={id} target="_blank" rel="noreferrer" className="entry" href={boardLink+id}>{title} <ArrowUpRight/></a>)}
 <h3>Ide dan draft · {drafts.length}</h3>
 {drafts.map(c=><button key={c.id} className="entry" onClick={()=>edit({...c,idea:d.ideas.includes(c)})}><small>{d.ideas.includes(c)?'Bank ide':c.arch?'Arsip papan':'Papan · '+c.date} · {c.format}</small><b>{c.title}</b></button>)}
 {!counts[2]&&<p>Belum ditemukan di data yang tersedia.</p>}</div>}
 {tab===3&&<><p className="desc">Usulan berbasis aturan kategori dan kecocokan kata di arsip. Edit tanggal dan copy sebelum menyimpan.</p><div className="grid">{ranked.map(({card:c,repeat},i)=><div className="box script" key={i}><div className="eyeline"><Layers/>{c.format} · {c.pillar}</div><h3>{c.title}</h3><strong>“{c.hook}”</strong><p>{c.body}</p><div>{c.cta}</div>{repeat&&<div className="verify">Mirip dengan {repeat}. Cek lagi sebelum produksi.</div>}{details(c)}</div>)}</div></>}
 {tab===4&&<div className="split"><div className="box"><div className="eyeline"><ClipboardList/>Periksa sebelum tayang</div>{flags.map(f=><div className="line verify" key={f}><TriangleAlert/>{f}</div>)}{drafts.filter(c=>d.cards.includes(c)).map(c=><button className="row" key={c.id} onClick={()=>edit(c)}><strong>{c.title}</strong>{c.checks.length}/5</button>)}</div>
 <div className="box"><div className="eyeline"><ChartNoAxesCombined/>Performa</div>{metrics.length===0&&<p>Belum ada Insights yang cocok. Di Performa, catat judul persis seperti di kartu atau sertakan kode {p.sku}.</p>}{metrics.map(m=><div key={m.id}><b>{m.title}</b><p>{m.date} · {m.paid} · {m.views} views · {m.reach} reach</p><small>{m.reach?'Save rate '+(100*m.saves/m.reach).toFixed(2)+'% · Share rate '+(100*m.shares/m.reach).toFixed(2)+'%':'Reach kosong'}</small></div>)}<h3>Uji dua pembuka</h3><p>Bandingkan hook “{primary.hook}” dengan demo tanpa VO. Samakan format, durasi dan periode evaluasi. Bandingkan saves per reach dengan jenis distribusi yang sama.</p></div></div>}
 </div>
}
function GlobeStatus(){return <SearchCheck/>}
