import {Card,State,Product,key,template} from './model'
import posts from './posts.json'
import boards from './boards.json'
import {related} from './sources'

const aliases:Record<string,string[]>={'Winflow Curve':['TL-800','winflow'],'TL-580':['ski machine','ski trainer'],'TL-588':['air rower'],'TL-988':['sepeda kerja'],'HG-088':['multipower rack']}
export function lookup(all:Product[],input:string){
 const q=key(input.replace(/^(content studio\s+)?\/product\s+/i,''))
 if(!q)return []
 const rank=(p:Product)=>{
 const sku=key(p.sku),name=key(p.name),aka=(aliases[p.sku]||[]).map(key)
 if(q===sku||aka.includes(q)||sku.replace(/^(tl|tb|hg|b)(?=\d)/,'')===q)return 0
 if(q===name)return 1
 if(sku.startsWith(q)||name.startsWith(q)||sku.replace(/^(tl|tb|hg|b)/,'').startsWith(q))return 2
 if((sku+name).includes(q)||(name+sku).includes(q)||aka.some(a=>a.includes(q)))return 3
 if(key(p.cat).includes(q))return 4
 return 5}
 return all.map(p=>({p,rank:rank(p)})).filter(a=>a.rank<5).sort((a,b)=>a.rank-b.rank)
}
const groups:Record<string,string[]>={
 ski:['Pelari yang mencoba latihan hybrid','Koordinasi tarikan sambil berdiri','Tunjukkan apa yang berubah saat pelari beralih dari lari ke ski.','tarikan dari atas','0'],
 row:['Pemula yang ingin mencoba rowing','Koordinasi kaki, badan dan lengan','Tampilkan satu siklus mendayung dari sisi tubuh untuk memperjelas urutan gerak.','pergerakan kursi dan pegangan','3'],
 run:['Pelari rumahan','Rutinitas lari indoor','Buktikan satu manfaat lewat sesi nyata di rumah.','langkah di atas belt','4'],
 hike:['Pendaki akhir pekan','Simulasi jalan menanjak','Buka dengan kendala menemukan tanjakan di sekitar rumah.','perubahan sudut deck',''],
 curve:['Runner yang berlatih interval','Berlari pada lintasan melengkung','Perlihatkan perubahan ritme lewat gerak kaki dalam satu pengambilan gambar.','bentuk lintasan dari samping',''],
 pad:['Penghuni apartemen','Jalan kaki di ruang terbatas','Pakai sudut ruang yang sama sebelum, saat, dan setelah jalan kaki.','area yang dibutuhkan saat berjalan',''],
 desk:['Profesional yang sering bekerja dari rumah','Bekerja sambil mengayuh','Tunjukkan satu kegiatan kerja yang nyata sambil mengayuh pelan.','transisi dari meja ke pedal','5'],
 gym:['Pemilik home gym','Latihan kekuatan di rumah','Susun satu sesi dari gerakan yang tersedia di unit.','titik kontak pengguna dengan alat','2'],
 weights:['Pengguna peralatan beban','Pilihan beban untuk latihan di rumah','Hubungkan pilihan alat dengan satu gerakan yang didemokan trainer.','cara menggenggam alat','2'],
 bike:['Orang yang baru mulai kardio','Gowes indoor','Perlihatkan cara pengguna menyiapkan sepeda untuk sesi pertamanya.','putaran pedal dari samping',''],
 elongated:['Pengguna gym','Gerak elips','Perlihatkan pola gerak kaki dalam satu putaran.','arah pijakan',''],
 stairs:['Pengguna gym yang suka hiking','Latihan naik tangga indoor','Mulai dari kebiasaan memilih lift lalu tunjukkan bagaimana latihan tangga terasa.','pijakan kaki',''],
 mini:['Keluarga yang ingin lebih aktif','Gerak ringan di rumah','Perlihatkan proses persiapan bersama pendamping. Hindari klaim pemulihan medis.','posisi awal saat mencoba unit',''],
 outside:['Pengelola ruang olahraga','Fasilitas olahraga luar ruang','Tunjukkan pengalaman pengguna dari datang ke taman sampai mencoba unit.','posisi pengguna di unit',''],
 other:['Calon pengguna','Pengenalan produk','Tunjukkan fungsi yang dapat dipastikan dari unit asli.','detail yang diperagakan pengguna','']
}
groups.elliptical=groups.elongated
export function category(p:Product){
 const label=(p.name+' '+p.cat).toLowerCase()
 const tests:[RegExp,string][]=[[/outdoor/,'outside'],[/therapy|mini bike/,'mini'],[/skiing|ski trainer|ski machine|ski erg|skierg/,'ski'],[/rower|rowing/,'row'],[/working bike|desk bike|sepeda kerja/,'desk'],[/hiking/,'hike'],[/stair|tangga/,'stairs'],[/ellip/,'elliptical'],[/curve/,'curve'],[/walking pad|walkingpad/,'pad'],[/treadmill/,'run'],[/dumbbell|barbell/,'weights'],[/home ?gym|rack|bench|smith/,'gym'],[/bike|sepeda/,'bike']]
 return tests.find(([re])=>re.test(label))?.[1]??'other'
}
export function features(p:Product){
 const s=p.info
 const tests:[RegExp,string,string][]=[
 [/P1\s*[-–]\s*P\d+/i,'Program latihan','Tunjukkan dua pilihan di panel untuk membedakan sesi.'],
 [/(?:auto(?:matic)?\s*incline|incline\s*:\s*(?:auto(?:matic)?))\s*\d+\s*[-–]\s*\d+%?/i,'Tanjakan otomatis','Perlihatkan perubahan sudut dari samping. Pertahankan satuan sumber.'],
 [/(?:\d+ levels? )?manual incline|incline\s*:\s*manual/i,'Tanjakan manual','Tunjukkan pengaturan sebelum latihan sesuai buku manual.'],
 [/(?:running belt|belt)\s*:?\s*\d+\s*[×x]\s*\d+\s*cm/i,'Area langkah','Perlihatkan ruang gerak dari atas dengan skala yang jelas.'],
 [/weight stack\s*:\s*\d+\s*kg(?:\s*x\s*\d+)?/i,'Pilihan beban','Tunjukkan cara memilih beban di unit sebelum memulai latihan.'],
 [/fitshow|kinomap|bluetooth/i,'Konektivitas','Demokan satu koneksi yang sudah dicoba di unit.'],
 [/flywheel\s*:\s*\d+\s*kg/i,'Flywheel','Rekam putaran dan suara asli saat alat dipakai.'],
 [/lat pull\s*down|chest press|cable chest fly|dips|bench setting/i,'Variasi gerakan','Peragakan setup satu gerakan dari awal sampai selesai.'],
 [/dimension\s*:\s*[^a-z\n]{1,33}cm/i,'Kebutuhan ruang','Bandingkan ukuran unit dengan ruangan dan cek jarak aman di manual.'],
 [/connection stick/i,'Connection stick','Tampilkan perubahan konfigurasi saat alat sedang tidak digunakan.'],
 [/meja/i,'Meja kerja','Tunjukkan posisi saat pengguna berpindah dari rapat ke aktivitas ringan.']]
 return tests.flatMap(([re,title,use])=>{const hit=re.exec(s);if(!hit||/belum|tidak ada|tanpa|bukan|jangan|tahan klaim|belum pasti/i.test(s.slice(Math.max(0,hit.index-55),hit.index).split(/[.!?]/).pop()||''))return []
 return [{title,use,fact:hit[0]}]}).slice(0,4)
}
function matches(p:Product,text:string,isBoard=false){
 const k=key(p.sku),clean=key(text.replace(/_/g,' ')),exact=new RegExp(k+'(?![0-9])')
 if(exact.test(clean)||text.split('_').some(part=>exact.test(key(part))))return true
 if(p.sku==='Winflow Curve')return /winflow|tl800|^800/.test(clean)
 if(isBoard){
 const prefix=key(text.match(/^\[([^\]]+)\]/)?.[1]||'')
 if(prefix&&(/^\d/.test(prefix))&&key((prefix==='088'?'hg':'tl')+prefix)===k)return true
 if(k==='hyperstep'&&/^(sc|acstair)/.test(clean))return true
 }
 if(k==='tl588'||k==='tl580'||key(p.name)==='rowingmachine')return false
 return key(p.name).length>=6&&clean.includes(key(p.name))&&!/\b(?:tl|tb|hg)\s*-?\s*\d+/i.test(text)
}
export const briefs:Record<string,string[][]>={
 ski:[
 ['Suara di balik satu tarikan','Lo bisa nebak ritmenya dari suara?','Buka dengan suara tarikan asli dan layar gelap sesaat.','Ungkap TL-580 dari samping. Padukan tiga tarikan utuh dengan garis yang bergerak mengikuti suara.','Rekam ulang satu tarikan secara pelan dan beri tanda awal, tarik, kembali.','Kirim ke teman yang lagi belajar ski.'],
 ['Catatan pertama di ski machine','Kalau tangan udah turun, habis itu apa?','Ambil posisi akhir tarikan dari samping.','Perlihatkan fase kembali secara terkontrol, lalu satu siklus utuh dengan trainer.','Perlihatkan dua frame posisi awal dan akhir berdampingan.','Simpan buat cek gerakan di sesi berikutnya.'],
 ['Dari sudut pandang coach','Kenapa coach gue malah lihat pinggul?','Buka dengan coach mengamati talent dari samping.','Geser fokus dari tangan ke arah pinggul. Peragakan koordinasi tubuh saat menarik dengan panduan coach.','Ulang satu siklus tanpa potongan dan tanpa klaim kalori.','Tag partner yang biasa rekam latihan lo.']],
 row:[
 ['Momen sebelum tarikan','Pas balik ke depan, duluan tangan atau lutut?','Freeze frame di akhir tarikan.','Tunjukkan tangan menjauh, badan bergerak ke depan, lalu lutut menekuk bersama trainer.','Putar ulang satu siklus normal.','Simpan buat latihan rowing berikutnya.'],
 ['Suara rowing pertama','Bisa ngenalin alat ini dari suaranya?','Putar suara unit tanpa musik.','Reveal gerak kaki, kursi dan pegangan dalam satu take.','Tunjukkan model di akhir.','Ajak partner lo coba rowing.']],
 hike:[['Tes tanjakan dari samping','Kalau dari depan, kelihatan nanjak nggak?','Tunjukkan langkah dari depan.','Cut ke profil 90° yang menampakkan perubahan sudut deck di unit asli.','Bandingkan dua tampilan tanpa menebak kemiringan.','Coba langsung TL-805 di Total Fitness Official Store.']],
 desk:[['Cek kalender, cari waktu gerak','Dari semua meeting, kapan gue bisa gowes?','Sorot jadwal rapat fiktif tanpa data kantor.','Tunjukkan talent memilih sesi menyimak sambil mengayuh pelan.','Perlihatkan posisi meja dan kaki dalam satu frame.','Kirim ke teman yang meeting-nya padat.']],
 stairs:[['Tim lift, tim tangga','Di gym kok lo malah cari tangga?','Mulai dengan tangan menekan tombol lift.','Potong ke kaki yang menapak di alat dan peragakan langkah stabil bersama trainer.','Ambil reaksi pengguna tanpa menjanjikan perubahan fisik.','Tag teman yang tim lift.']],
 'tl146':[['Struk jalan kaki mingguan','Minggu ini lo udah jalan sejauh apa?','Ambil layar Distance setelah sesi pertama.','Kumpulkan tiga catatan jarak aktual dari hari berbeda.','Susun sebagai struk mingguan. Jumlahkan manual dan beri label catatan pribadi.','Coba catat jarak lo mulai hari ini.']],
 'tl777':[['Satu ruang, dua rutinitas','Abis lari, ruangan ini buat apa?','Kamera tetap memperlihatkan satu sudut ruangan.','Tampilkan pemakaian, hentikan unit, lalu perlihatkan dua lipatan sesuai manual.','Gunakan ruangan untuk rutinitas lain.','Cek ruang lo sebelum pilih RunFold.']],
 'tl122':[['Cek jarak tanpa smartwatch','Lupa pakai jam, masih bisa catat jarak?','Awali dengan pergelangan tangan kosong.','Tunjukkan Distance pada layar setelah sesi selesai.','Bandingkan dengan catatan pribadi minggu lalu tanpa klaim akurasi.','Save buat latihan minggu depan.']],
 'hg088':[['Satu rack, dua partner','Gantian latihan harus pindah alat?','Dua teman datang membawa rencana latihan berbeda.','Rekam persiapan cable chest fly dan pull-up secara bergantian dengan trainer.','Tampilkan satu rack dalam wide shot.','Ajak partner lo pilih gerakan berikutnya.']]
}
function words(t:string){return new Set((t.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).filter(s=>!['yang','buat','untuk','sama','bisa','satu','dari','saat','dengan','atau','alat','pake','latihan','pakai','sebelum'].includes(s)))}
function similarity(a:string,b:string){const x=words(a),y=words(b),hit=[...x].filter(w=>y.has(w)).length;return key(a)===key(b)?1:hit<2?0:hit/Math.max(1,Math.min(x.size,y.size))}
export function analyze(p:Product,d:State,month:string){
 const group=category(p),[target,headline,message,detail,photo]=groups[group]
 const published=posts.filter(r=>matches(p,r[3])||matches(p,r[4]))
 const scripts=boards.filter(([,t])=>matches(p,t,true))
 const drafts=[...d.cards,...d.ideas].filter(c=>key(c.sku)===key(p.sku))
 const past=[...drafts.flatMap(c=>[c.title,c.hook]),...published.map(r=>r[4]),...scripts.map(r=>r[1])].filter(Boolean)
 const facts=features(p),first=facts[0]
 const dataRefs=d.research.filter(r=>key(r.sku)===key(p.sku))
 const links=related(group),more=dataRefs.filter(r=>r.type==='Kompetitor'||!links.some(l=>l.url===r.url))
 const metrics=d.metrics.filter(m=>matches(p,m.title)||drafts.some(c=>key(c.title)===key(m.title)))
 const name=p.name,sku=p.sku
 const pattern=[
 ...(briefs[key(sku)]||[]),...(briefs[group]||[]),
 ...(first?[[first.title+' di '+name,'Sebelum pilih '+name+', udah cek bagian ini?','Buka dari '+detail+'.',first.use,'Tampilkan detail sesuai sumber produk. '+first.fact+'.','Simpan buat perbandingan sebelum beli.']]:[]),
 ['Pertama kali coba '+name,'Kalau baru pertama kali, mulai dari mana?','Talent mendekati '+name+' dan menunjukkan apa yang bikin ragu.',message,'Rekam '+detail+' bersama trainer dalam satu take.','Kirim ke teman yang pengin coba '+name+'.'],
 ['Cek sebelum beli '+sku,'Tiga hal yang perlu lo cek sebelum beli.','Sorot '+name+' secara utuh.','Cek ruang, posisi penggunaan, lalu '+detail+'.','Ajak talent menceritakan kesan setelah mencoba.','Cek '+name+' di Total Fitness Official Store.'],
 ['Di balik demo '+name,'Apa yang nggak kelihatan dari foto produk?','Mulai dari foto alat di layar ponsel.','Cocokkan dengan unit asli, lalu tunjukkan '+detail+'.','Sorot kebutuhan pengguna yang bisa dijawab setelah mencoba.','Tulis pertanyaan lo tentang '+name+'.']]
 const ranked=pattern.map(([title,hook,start,mid,end,cta],idx)=>{
 const prior=past.map(t=>({t,score:Math.max(similarity(title,t),similarity(hook,t))})).sort((a,b)=>b.score-a.score)[0]
 const repeat=prior?.score>=.6?prior.t:''
 const carousel=idx%2===1
 const card:Card={...template(month+'-'+['04','09','15','19','22','26','28','10'][idx%8],sku),title,hook,target,stage:1,cover:photo,format:carousel?'Carousel':'Reels',pillar:carousel?'Education':'Product',body:carousel?'Slide 1 · '+hook+'\n'+start+'\nSlide 2 · '+mid+'\nSlide 3 · '+end:'0–3 detik · '+start+'\n3–13 detik · '+mid+'\n13–20 detik · '+end,cta}
 return {card,repeat,idx}
 }).sort((a,b)=>Number(!!a.repeat)-Number(!!b.repeat)||a.idx-b.idx).slice(0,3)
 const flags:string[]=[]
 if(/belum|tahan klaim|verifikasi|konfirmasi/i.test(p.info)||!first)flags.push('Batasi copy ke fitur yang sudah dicek di unit atau lembar spesifikasi.')
 if(/ski|row/.test(group))flags.push('Gunakan konteks latihan hybrid tanpa klaim afiliasi atau sertifikasi HYROX.')
 if(group==='hike'&&p.sku==='TL-805')flags.push('Tahan angka daya motor. Lembar awal menyebut angka berbeda untuk motor dan label.')
 if(group==='run'||group==='pad'||group==='hike')flags.push('Bedakan level incline dan persen. Ikuti satuan yang tertulis di sumber.')
 if(p.sku==='Winflow Curve')flags.push('TL-800 adalah alias pencarian. Kode tidak tercetak di halaman Winflow, cek varian unit.')
 if(group==='mini')flags.push('Hindari klaim rehabilitasi atau penyembuhan tanpa bukti medis.')
 flags.push('Cek klaim dan CTA sebelum publikasi. Hasil cocok kata di arsip belum mencakup seluruh riwayat.')
 return {group,headline,message,target,published,scripts,drafts,facts,links,more,ranked,flags,metrics,photo}
}
