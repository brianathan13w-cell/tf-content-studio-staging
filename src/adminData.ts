import {key,type State,type Product} from './model'
import catalog from './products.json'
import Papa from 'papaparse'
import {unzipSync,strFromU8} from 'fflate'

export const fields=['sku','name','cat','info','source'] as const
export const labels=['SKU','Nama','Kategori','Spesifikasi','Sumber']
export const blank:Product={sku:'',name:'',cat:'',info:'',source:''}
export const cleanProduct=(p:Product)=>Object.fromEntries(fields.map(k=>[k,p[k].trim()])) as Product
export function inventory(d:State) {
 const changed=new Set(d.products.map(p=>key(p.sku)))
 return [...d.products,...[...catalog.slice(-4),...catalog.slice(0,-4)].filter(p=>!changed.has(key(p.sku)))]
}
export const archived=(d:State,p:Product)=>(d.archivedSkus||[]).includes(key(p.sku))
export const bytes=(data:State)=>new TextEncoder().encode(JSON.stringify({rev:999999999,data})).length
export const maxBytes=1600000
export function upsert(d:State,batch:Product[]){
 const replaced=new Set(batch.map(p=>key(p.sku)))
 return [...batch,...d.products.filter(p=>!replaced.has(key(p.sku)))]
}
export function csv(products:Product[]){
 return '\uFEFF'+Papa.unparse([labels,...products.map(p=>fields.map(k=>p[k]))],{escapeFormulae:true})
}
export function parseDelimited(text:string) {
 const result=Papa.parse<string[]>(text.replace(/\r\n?/g,'\n').replace(/^\uFEFF/,'').trimEnd(),{skipEmptyLines:'greedy',delimitersToGuess:[',',';','\t','|']})
 if(result.errors.length)throw Error('Periksa pemisah kolom dan tanda kutip di file. Gunakan template CSV.')
 return result.data
}
const aliases=[['sku','kode','kodeproduk','model','productcode'],['nama','namaproduk','produk','productname','name'],['kategori','category','cat','kategoriproduk'],['spesifikasi','spesifikasiproduk','spec','specs','specification','info','deskripsi'],['sumber','sumberinformasi','source','referensi']]
function mapping(a:string[]){return aliases.map(names=>a.findIndex(v=>names.includes(key(v))))}
export function readRows(rows:string[][],source:string):Product[]{
 const at=rows.findIndex(a=>mapping(a).slice(0,4).every(i=>i>=0))
 if(at<0) throw Error('Kolom SKU, Nama, Kategori, dan Spesifikasi wajib ada. Unduh template sebagai contoh.')
 const map=mapping(rows[at])
 const input=rows.slice(at+1).filter(a=>a.some(v=>v.trim())&&mapping(a).slice(0,4).some(i=>i<0))
 if(!input.length||input.length>1000)throw Error('Siapkan 1–1.000 baris produk per impor.')
 return input.map(row=>{
   const [sku,name,cat,info,ref]=map.map(i=>(row[i]||'').trim())
   return {sku,name,cat,info,source:ref||source}
 })
}
export function productError(p:Product){
 if(!key(p.sku)||fields.some(k=>!p[k].trim()))return 'Data belum lengkap'
 if(p.sku.length>100||p.name.length>300||p.cat.length>160||p.source.length>1000||p.info.length>30000)return 'Teks terlalu panjang'
 if(fields.some(k=>/^\s*=/.test(p[k])))return 'Gunakan nilai, bukan rumus'
 return ''
}
export function review(rows:Product[],d:State){
 const counts=new Map<string,number>(), current=new Map(inventory(d).map(p=>[key(p.sku),p]))
 for(const p of rows){const k=key(p.sku); counts.set(k,(counts.get(k)||0)+1)}
 return rows.map(raw=>{
   const p=cleanProduct(raw),k=key(p.sku),old=current.get(k)
   const error=productError(p)||((counts.get(k)||0)>1?'SKU ganda di file':old&&archived(d,old)?'SKU diarsipkan':'')
   p.sku=old?.sku||p.sku.toUpperCase()
   const same=old&&fields.every(k=>old[k]===p[k])
   return {p,old,error,action:error?'Periksa':same?'Sama':old?'Perbarui':'Baru'}
 })
}
// Read plain cell values only. No formulas, active content, or external relationships.
function spreadsheet(data:Uint8Array) {
 let size=0
 const files=unzipSync(data,{filter:f=>{
   if(!/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(f.name))return false
   size+=f.originalSize
   if(size>12_000_000)throw Error('Sheet terlalu besar. Pecah file menjadi beberapa bagian.')
   return true
 }})
 const all=(x:Document|Element,name:string)=>Array.from(x.getElementsByTagNameNS('*',name))
 function xml(file:string){
   if(!files[file])throw Error('Sheet pertama tidak ditemukan. Simpan dalam format XLSX atau CSV.')
   const txt=strFromU8(files[file])
   if(/<!DOCTYPE/i.test(txt))throw Error('Struktur XLSX tidak didukung.')
   const doc=new DOMParser().parseFromString(txt,'application/xml')
   if(doc.querySelector('parsererror'))throw Error('Sheet tidak terbaca.')
   return doc
 }
 const txt=(x:Element)=>all(x,'t').map(s=>s.textContent).join('')
 const shared=files['xl/sharedStrings.xml']?all(xml('xl/sharedStrings.xml'),'si').map(txt):[]
 return all(xml('xl/worksheets/sheet1.xml'),'row').map(row=>{
   const values:string[]=[]
   for(const c of all(row,'c')){
    const ref=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0]||''
    const i=ref?[...ref].reduce((a,v)=>a*26+v.charCodeAt(0)-64,0)-1:values.length
    if(i>100)continue
    const value=all(c,'v')[0]?.textContent||'',type=c.getAttribute('t')
    values[i]=all(c,'f').length?'=rumus':type==='s'?shared[Number(value)]||'':type==='inlineStr'?txt(c):value
   }
   return Array.from(values,x=>x||'')
 })
}
async function pdfRows(data:Uint8Array){
 const lib='/admin-pdf.mjs'
 const pdf=await import(lib)
 pdf.GlobalWorkerOptions.workerSrc='/admin-pdf-worker.mjs'
 const job=pdf.getDocument({data,isEvalSupported:false,useWasm:false,disableFontFace:true})
 job.onPassword=()=>{void job.destroy()}
 const doc=await job.promise
 try{
  if(doc.numPages>100)throw Error('Batas PDF 100 halaman per impor.')
  const rows:string[][]=[]
  let anchors:number[]=[]
  for(let i=1;i<=doc.numPages;i++){
   const page=await doc.getPage(i), {items}=await page.getTextContent()
   const lines=new Map<number,{x:number,s:string}[]>()
   for(const item of items){
    if(!item.str?.trim())continue
    const x=item.transform[4], y=item.transform[5]
    const line=[...lines.keys()].find(v=>Math.abs(y-v)<2.5)??y
    if(!lines.has(line))lines.set(line,[])
    lines.get(line)!.push({x,s:item.str.trim()})
   }
   for(const [,line] of [...lines].sort((a,b)=>b[0]-a[0])){
    line.sort((a,b)=>a.x-b.x)
    const text=line.map(t=>t.s).join(' ')
    if(text.includes('|')){rows.push(text.split('|').map(s=>s.trim()));continue}
    if(mapping(line.map(t=>t.s)).slice(0,4).every(j=>j>=0)){
      anchors=line.map(t=>t.x);rows.push(line.map(t=>t.s));continue
    }
    if(!anchors.length)continue
    const row=anchors.map(()=>'')
    for(const t of line){
      const j=Math.max(0,anchors.filter(a=>a<=t.x+5).length-1)
      row[j]=(row[j]+' '+t.s).trim()
    }
    rows.push(row)
   }
   page.cleanup()
  }
  if(!rows.length)throw Error('PDF perlu tabel teks dengan judul kolom sesuai template atau pemisah |. Scan dan layout bebas belum didukung.')
  return rows
 }finally{await doc.destroy()}
}
export async function importFile(file:File){
 if(file.size>10_000_000)throw Error('Ukuran file maksimal 10 MB.')
 const ext=file.name.split('.').pop()?.toLowerCase()
 const data=new Uint8Array(await file.arrayBuffer())
 const rows=ext==='xlsx'?spreadsheet(data):ext==='pdf'?await pdfRows(data):ext==='csv'?parseDelimited(new TextDecoder('utf8',{fatal:true}).decode(data)):null
 if(!rows)throw Error('Gunakan file .csv, .xlsx, atau .pdf.')
 return readRows(rows,file.name)
}
