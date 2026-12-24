import {useState,useRef,useMemo,useEffect} from 'react'
import {Archive,Box,Boxes,BookOpenCheck,CloudCheck,Database,Download,FileSpreadsheet,Globe,PenLine,Plus,Search,Upload,RotateCcw,ChevronLeft,ChevronRight,ArrowUpRight,ShieldCheck,AlertCircle,Check,FolderOpen} from 'lucide-react'
import {type Product,type Research,type State,key,brandCopy} from './model'
import {archived,bytes,inventory,fields,labels,csv,blank,importFile,maxBytes,review,upsert} from './adminData'
import {backup,restore,previewBackup,type Preview} from './adminBackup'
import catalog from './products.json'

type Props={d:State,status:string,change:(patch:Partial<State>)=>void,edit:(p?:Product)=>void,refEdit:(r?:Research)=>void,notify:(s:string)=>void,download:(name:string,content:string)=>void}
const tabs=['Produk','Impor katalog','Kompetitor','Panduan brand','Cadangan']
const icons=[Boxes,FileSpreadsheet,Globe,BookOpenCheck,Database]
const date=()=>new Date().toISOString().replace(/[:.]/g,'-').slice(0,19)
const isBase=new Set(catalog.map(p=>key(p.sku)))
type PanelProps=Props&{locked:boolean,apply:(patch:Partial<State>)=>boolean}

export function AdminCenter(props:Props){
 const {d,status,change,notify}=props
 const [tab,setTab]=useState(0),[changed,setChanged]=useState(false),[busy,setBusy]=useState(false)
 const locked=status!=='Tersimpan'||busy
 const all=useMemo(()=>inventory(d),[d])
 const active=all.filter(p=>!archived(d,p))
 const refs=d.research.filter(r=>r.type==='Kompetitor'&&!d.archivedRefs?.includes(r.id))
 function go(i:number){
  if(busy||i===tab||changed&&!window.confirm('Tinggalkan perubahan yang belum disimpan?'))return
  setChanged(false);setTab(i)
 }
 function apply(patch:Partial<State>){
  if(locked){notify('Tunggu sampai status Tersimpan.');return false}
  if(bytes({...d,...patch})>maxBytes){notify('Data melebihi batas 1,6 MB. Kurangi ukuran impor.');return false}
  change(patch);setChanged(false);return true
 }
 const panel={...props,apply,locked}
 useEffect(()=>{
   if(!changed&&!busy)return
   function guard(e:BeforeUnloadEvent){e.preventDefault();e.returnValue=true}
   const outside=(e:MouseEvent)=>{
     if(!(e.target instanceof Element)||!e.target.closest('aside .nav, .top .text'))return
     if(busy||!window.confirm('Tinggalkan perubahan yang belum disimpan?'))e.stopPropagation()
   }
   window.addEventListener('beforeunload',guard)
   document.addEventListener('click',outside,true)
   return ()=>{window.removeEventListener('beforeunload',guard);document.removeEventListener('click',outside,true)}
 },[changed,busy])
 const size=bytes(d)
 return <section className="adminHub">
  <div className="ahTitle"><div><h1>Admin Center</h1><p>Kelola data yang dipakai tim di Content Studio.</p></div>
   <span role="status" className={'ahStatus '+(locked?'pending':'')}><CloudCheck/>{busy?'Memproses…':status}</span>
  </div>
  <div className="ahSummary">
   {([[Boxes,active.length,'Produk aktif'],[Box,new Set(active.map(p=>p.cat)).size,'Kategori'],[Globe,refs.length,'Referensi kompetitor']] as const).map(([Icon,n,label],i)=>
   <div key={label}><span className={'ahGlyph i'+i}><Icon/></span><div><small>{label}</small><b>{n}</b></div></div>)}
   <div className="ahGauge"><small>Data kerja <b>{Math.ceil(size/1000)} KB / 1.600 KB</b></small><progress value={size} max={maxBytes}/></div>
  </div>
  <nav aria-label="Admin Center">{tabs.map((label,i)=>{const Icon=icons[i];return <button key={label} aria-pressed={tab===i} disabled={busy} onClick={()=>go(i)}><Icon/>{label}</button>})}</nav>
  {tab===0||tab===2?<Records key={tab} {...panel} all={all} competitor={tab===2} openImport={()=>go(1)}/>:tab===1?<ImportPanel {...panel} onBusy={setBusy} exit={()=>go(0)}/>:tab===3?<Brand {...panel} dirty={setChanged}/>:<BackupPanel {...panel} onBusy={setBusy}/>}
 </section>
}
function Records({d,apply,locked,edit,refEdit,download,all,competitor,openImport}:PanelProps&{all:Product[],competitor:boolean,openImport:()=>void}){
 const [q,search]=useState(''),[filter,choose]=useState(''),[arch,setArch]=useState(false),[page,paginate]=useState(0)
 const rows=competitor?d.research.filter(r=>r.type==='Kompetitor').map(r=>({id:r.id,title:r.title,sku:r.sku,detail:r.body,source:r.url,group:r.sku,arch:!!d.archivedRefs?.includes(r.id),product:null,ref:r})):
 all.map(p=>({id:key(p.sku),title:p.name,sku:p.sku,detail:p.cat,source:p.source,group:p.cat,arch:archived(d,p),product:p,ref:null}))
 const visible=rows.filter(r=>r.arch===arch)
 const groups=[...new Set(visible.map(r=>r.group))].sort()
 const list=visible.filter(r=>(!filter||filter===r.group)&&(!q.trim()||[r.sku,r.title,r.detail,r.source].some(s=>s.toLowerCase().includes(q.toLowerCase().trim()))||key(q)&&key(r.sku).includes(key(q))))
 const total=Math.max(1,Math.ceil(list.length/12)),current=Math.min(page,total-1)
 const clear=()=>{search('');choose('');paginate(0)}
 function toggle(id:string){
  const prop=competitor?'archivedRefs':'archivedSkus',ids=d[prop]||[]
  if(!arch&&!confirm('Arsipkan '+(competitor?'referensi':'produk')+' ini? Riwayat konten tetap ada. Data bisa dipulihkan dari tab Arsip.'))return
  if(apply({[prop]:arch?ids.filter(k=>k!==id):[...ids,id]}))clear()
 }
 return <div className="ahPanel">
  <div className="ahHead"><div><h2>{competitor?'Referensi kompetitor':'Katalog produk'}</h2>
   <p>{competitor?'Kelola catatan per SKU. Katalog dari sinkronisasi web tetap terpisah.':'Perubahan di sini juga berlaku di Cari SKU dan menu Produk.'}</p></div>
   <div className="line wrap">{!competitor&&<><button className="btn light" disabled={!list.length} onClick={()=>download('TF-katalog-'+date()+'.csv',csv(list.map(x=>x.product!)))}><Download/>Ekspor CSV</button><button className="btn light" onClick={openImport}><Upload/>Impor</button></>}
    <button className="btn primary" disabled={locked} onClick={()=>{setArch(false);clear();competitor?refEdit():edit()}}><Plus/>{competitor?'Tambah referensi':'Tambah produk'}</button>
   </div>
  </div>
  <div className="ahTools"><label><Search/><input type="search" aria-label="Cari data admin" value={q} onChange={e=>{search(e.target.value);paginate(0)}} placeholder={competitor?'Cari merek atau SKU…':'Cari nama atau SKU…'}/></label>
   <select aria-label="Filter data" value={filter} onChange={e=>{choose(e.target.value);paginate(0)}}><option value="">{competitor?'Semua SKU':'Semua kategori'}</option>{groups.map(g=><option key={g}>{g}</option>)}</select>
   <div>{['Aktif','Arsip'].map((label,i)=><button key={label} aria-pressed={arch===!!i} onClick={()=>{setArch(!!i);clear()}}>{label} <span>{rows.filter(r=>r.arch===!!i).length}</span></button>)}</div>
  </div>
  <div className="ahRows">
   <div className="ahLine ahCols"><span>SKU</span><span>{competitor?'Referensi':'Produk'}</span><span>{competitor?'Temuan':'Kategori'}</span><span>Sumber</span><span>Aksi</span></div>
   {list.slice(current*12,current*12+12).map(r=><div className="ahLine" key={r.id}>
    <span className="ahCode">{r.sku}</span>
    <div><b>{r.title}</b>{r.product&&!isBase.has(r.id)&&<small>Tambahan</small>}</div>
    <span className="ahClip" title={r.detail}>{r.detail}</span>
    {competitor&&/^https?:\/\//i.test(r.source)?<a href={r.source} target="_blank" rel="noreferrer">Sumber <ArrowUpRight/></a>:<small>{r.source||'—'}</small>}
    <div className="ahActions">{arch?<button className="text" disabled={locked} onClick={()=>toggle(r.id)}><RotateCcw/>Pulihkan</button>:<>
     <button disabled={locked} aria-label={'Edit '+r.title} title="Edit" className="icon" onClick={()=>r.ref?refEdit(r.ref):edit(r.product!)}><PenLine/></button>
     <button disabled={locked||!competitor&&visible.length===1} aria-label={'Arsipkan '+r.title} title="Arsipkan" className="icon" onClick={()=>toggle(r.id)}><Archive/></button></>}</div>
   </div>)}
   {!list.length&&<div className="ahEmpty"><FolderOpen/><b>{q||filter?'Tidak ada hasil yang cocok':arch?'Arsip masih kosong':'Belum ada data'}</b>{(q||filter)&&<button className="text" onClick={clear}>Hapus filter</button>}</div>}
  </div>
  <div className="ahFoot"><small>{list.length?current*12+1:0}–{Math.min(current*12+12,list.length)} dari {list.length} {competitor?'referensi':'produk'}</small><div className="line"><button className="icon" aria-label="Sebelumnya" disabled={!current} onClick={()=>paginate(current-1)}><ChevronLeft/></button>{current} / {total}<button className="icon" aria-label="Berikutnya" disabled={current+1>=total} onClick={()=>paginate(current+1)}><ChevronRight/></button></div></div>
 </div>
}
function FileButton({accept,disabled,title,read}:{accept:string,disabled:boolean,title:string,read:(f:File)=>void}){
 const input=useRef<HTMLInputElement>(null)
 return <><input ref={input} hidden type="file" accept={accept} aria-label={title} onChange={e=>{const f=e.target.files?.[0];if(f)read(f);e.target.value=''}}/><button className="btn primary" disabled={disabled} onClick={()=>input.current?.click()}><Upload/>{title}</button></>
}
const errorText=(e:unknown)=>e instanceof Error?e.message:'File tidak dapat diproses.'
function ImportPanel({d,apply,locked,download,onBusy,exit}:PanelProps&{onBusy:(v:boolean)=>void,exit:()=>void}){
 const [rows,setRows]=useState<Product[]>([]),[name,setName]=useState(''),[err,setErr]=useState(''),[update,setUpdate]=useState(false)
 const checked=useMemo(()=>review(rows,d),[rows,d])
 const batch=checked.filter(x=>x.action==='Baru'||update&&x.action==='Perbarui').map(x=>x.p)
 async function read(f:File){
  setRows([]);setUpdate(false);setName(f.name);setErr('');onBusy(true)
  try{setRows(await importFile(f))}catch(e){setErr(errorText(e))}finally{onBusy(false)}
 }
 function save(){
  if(!batch.length||!confirm('Simpan '+batch.length+' produk? '+(update?'Data SKU lama yang ditandai Perbarui akan diganti.':'Produk lama tetap sama.')))return
  if(apply({products:upsert(d,batch)}))exit()
 }
 return <div className="ahPanel ahForm">
  <div className="ahHead"><div><h2>Impor katalog</h2><p>Periksa data dulu sebelum menyimpan ke workspace.</p></div><button className="btn light" onClick={()=>download('TF-template.csv',csv([]))}><Download/>Unduh template</button></div>
  <div className="ahDrop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!locked&&e.dataTransfer.files[0])read(e.dataTransfer.files[0])}}>
   <FileSpreadsheet/><div><b>{name||'Tarik file katalog ke sini'}</b><p>CSV UTF-8, XLSX, atau PDF tabel teks · Maks. 10 MB, 1.000 baris</p></div>
   <FileButton title={name?'Ganti file':'Pilih file'} disabled={locked} read={read} accept=".xlsx,.csv,.pdf"/>
  </div>
  <p>Gunakan kolom <b>{labels.join(', ')}</b>. Sumber yang kosong akan memakai nama file. Untuk Excel, taruh data pada sheet pertama. Untuk PDF, gunakan satu baris per SKU dengan judul kolom sesuai template. Periksa pergeseran kolom dan angka sebelum menyimpan. PDF scan belum didukung.</p>
  {err&&<div className="ahError" role="alert"><AlertCircle/>{err}</div>}
  {!!checked.length&&<>
   <div className="ahCounts">{['Baru','Perbarui','Sama','Periksa'].map(label=><span key={label}>{label} <b>{checked.filter(x=>x.action===label).length}</b></span>)}</div>
   <label className="ahCheck"><input type="checkbox" checked={update} onChange={e=>setUpdate(e.target.checked)}/>Perbarui juga SKU lama yang berubah</label>
   <div className="ahReview">{checked.map(({p,error,action,old},i)=><details key={i}><summary><span className={'ahFlag '+(error?'bad':action==='Baru'?'new':'')}>{error||action}</span> <b>{p.sku||'Tanpa SKU'}</b> {p.name} · {p.cat}</summary>
    {fields.slice(1).map((f,j)=><div key={f}><small>{labels[j+1]}</small>{old&&old[f]!==p[f]&&<del>{old[f]}</del>}<p>{p[f]||'—'}</p></div>)}</details>)}</div>
   <div className="ahEnd"><small>{checked.length-batch.length} baris dilewati. Klik baris untuk melihat detail.</small><button className="btn primary" disabled={locked||!batch.length} onClick={save}><Check/>Impor {batch.length} produk</button></div>
  </>}
 </div>
}
function Brand({d,apply,locked,dirty}:PanelProps&{dirty:(v:boolean)=>void}){
 const [text,write]=useState(d.brand)
 function edit(value:string){write(value);dirty(value!==d.brand)}
 return <div className="ahPanel ahForm"><div className="ahHead"><div><h2>Panduan brand</h2><p>Pedoman bahasa dan gaya untuk tim serta prompt yang disiapkan di Studio.</p></div>
  <button className="btn light" onClick={()=>edit(brandCopy)}><RotateCcw/>Muat contoh awal</button></div>
  <label>Isi panduan<textarea aria-label="Isi panduan" rows={16} value={text} onChange={e=>edit(e.target.value)}/></label>
  <div className="ahEnd"><small>{text.length.toLocaleString('id-ID')} karakter</small><div className="line"><button className="btn light" disabled={text===d.brand} onClick={()=>edit(d.brand)}>Batalkan</button><button disabled={locked||!text.trim()||text===d.brand} className="btn primary" onClick={()=>apply({brand:text})}><Check/>Simpan panduan</button></div></div>
 </div>
}
function BackupPanel({d,apply,locked,download,onBusy}:PanelProps&{onBusy:(v:boolean)=>void}){
 const [preview,set]=useState<Preview|null>(null),[err,error]=useState(''),[confirmText,type]=useState(''),[work,setWork]=useState('')
 async function run(label:string,fn:()=>Promise<void>){
  onBusy(true);setWork(label);error('')
  try{await fn()}catch(e){error(e instanceof SyntaxError?'File JSON tidak valid.':errorText(e))}finally{onBusy(false);setWork('')}
 }
 const save=async()=>download('TF-backup-'+date()+'.json',await backup(d))
 async function recover(){
  if(!preview||confirmText!=='PULIHKAN')return
  await save()
  const restored=await restore(preview)
  if(apply(restored)){set(null);type('')}
 }
 return <div className="ahPanel ahForm">
  <div><h2>Cadangan workspace</h2><p>Cadangan berisi produk tambahan dan suntingan, arsip, panduan, referensi, draf, ide, catatan, metrik, dan cover yang diunggah. Katalog bawaan dan cache web tetap mengikuti aplikasi.</p></div>
  <div className="ahBack">
   <div><ShieldCheck/><h3>Simpan salinan</h3><p>Unduh JSON ke perangkat pribadi. Simpan di lokasi aman karena file ini berisi data kerja tim.</p><button className="btn light" disabled={locked} onClick={()=>run('Menyiapkan cadangan…',save)}><Download/>Unduh cadangan</button></div>
   <div><RotateCcw/><h3>Pulihkan data</h3><p>Periksa file dan bandingkan jumlah data. Memilih file belum mengubah workspace.</p><FileButton title="Pilih cadangan" accept=".json" disabled={locked} read={f=>run('Memeriksa file…',async()=>{set(null);type('');set(await previewBackup(f))})}/></div>
  </div>
  {work&&<p role="status">{work}</p>}{err&&<div role="alert" className="ahError"><AlertCircle/>{err}</div>}
  {preview&&<><h3>{preview.filename}</h3>
   <div className="ahReview">{([['cards','Kartu'],['ideas','Ide'],['products','Produk tambahan & suntingan'],['research','Referensi'],['notes','Catatan'],['metrics','Metrik']] as const).map(([k,v])=><div className="ahEnd" key={k}>{v}<b>{d[k].length} → {preview.data[k].length}</b></div>)}</div>
   <p>File ini berisi {preview.count} cover unggahan. Pemulihan mengganti seluruh data kerja, termasuk panduan brand. Salinan data saat ini akan diunduh terlebih dahulu.</p>
   <label>Ketik PULIHKAN untuk menyetujui penggantian data<input value={confirmText} autoComplete="off" onChange={e=>type(e.target.value)}/></label>
   <div className="line wrap"><button className="btn light" disabled={locked} onClick={()=>set(null)}>Batal</button><button className="btn primary" disabled={locked||confirmText!=='PULIHKAN'} onClick={()=>run('Memulihkan data…',recover)}>Ganti data workspace</button></div>
  </>}
 </div>
}
