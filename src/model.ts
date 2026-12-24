export type Product={sku:string,name:string,cat:string,info:string,source:string}
export type Card={id:string,title:string,stage:number,format:string,date:string,sku:string,cover:string,hook:string,body:string,cta:string,target:string,pillar:string,checks:string[],x?:number,y?:number,arch?:boolean,url?:string}
export type Note={id:string,text:string,month:string,x:number,y:number}
export type Research={id:string,title:string,sku:string,body:string,url:string,type:string}
export type Metric={id:string,title:string,date:string,reach:number,saves:number,shares:number,views:number,paid:string}
export type State={archivedSkus?:string[],archivedRefs?:string[],cards:Card[],notes:Note[],products:Product[],ideas:Card[],metrics:Metric[],research:Research[],brand:string}
export const stages=['Ide','Brief','Storyboard','Review']
export const formats=['Reels','Carousel','Feed','Story']
export const checks=['Hook jelas dalam 3 detik','Pesan dan visual selaras','Spesifikasi serta klaim valid','Sudah cek kemiripan ide','CTA relevan dan spesifik']
export const shots=['Ski','Lari','Dumbbell','Rowing','Treadmill','Working Bike']
export const colors=['#77839c','#4474ff','#ef9b30','#20ae83']
export const brandCopy=`Total Fitness Indonesia · Fit Your Life
Bantu orang menemukan cara berolahraga yang relevan dengan keseharian mereka. Bangun kepercayaan lewat demo nyata, pengalaman pengguna, dan layanan.

Education
Fisiologi, kebiasaan dan mitos, gaya hidup dan nutrisi, serta solusi lewat produk.

Product
Demo, pengalaman pengguna, dan panduan memilih alat.

Gaya bahasa
Gunakan gue/lo untuk media sosial. Buat hook yang langsung dipahami dalam tiga detik. Gunakan rima bila terasa natural. Jaga supers tetap pendek dan konsisten. Hindari body shaming, jargon dan angka kecepatan tanpa konteks.

Akurasi
Bedakan level dan persen incline. Jangan janjikan hasil fisik. Pastikan model dan fitur ke sumber resmi. Bedakan biaya jasa dari biaya transport. Hindari klaim afiliasi lomba tanpa bukti.

CTA
Sebutkan alasan untuk mencoba atau menyimpan materi. Arahkan pembelian ke Total Fitness Official Store.`
const samples=[
['The Second Kilometer','0','TL-580','Reels','0','05','1 km pertama dan kedua, bakal sama rasanya?','Runner yang tertarik latihan hybrid','Rekam 1 km pertama, satu sesi skiing, lalu 1 km kedua. Tampilkan pengalaman aktual talent. Hindari kesimpulan yang belum diuji.','Tag partner lari yang mau lo ajak coba.'],
['Satu tarikan, otot apa aja yang kerja?','0','TL-580','Carousel','','08','Kelihatannya cuma tangan yang kerja…','Pemula','Mulai dari siluet samping. Jelaskan koordinasi core, pinggul dan lengan dalam satu tarikan. Cek referensi Concept2.','Simpan buat sesi ski berikutnya.'],
['Latihan beban dari rumah','0','HG-088','Reels','2','14','Kalau cuma punya satu sudut buat latihan, lo bakal isi apa?','Pemilik home gym','Mulai dengan ruang kosong, lalu tunjukkan contoh gerak dari satu alat.','Cek kebutuhan ruang lo sebelum pilih alat.'],
['Beyond the Run','1','TL-580','Reels','1','06','Selesai lari, biasanya lo langsung pulang?','Running enthusiast','Awareness. Seorang pelari menekan stop di jam tangan dan melihat partnernya masih memegang handle ski. Ikuti transisi lari ke skiing dari sisi tubuh. Tutup dengan ritual baru setelah lari.','Kirim ke teman lari lo yang pengen coba tantangan baru.'],
['Kerja jalan, gowes jalan','1','TL-988','Carousel','5','15','Meeting panjang, kapan geraknya?','Profesional dengan hari kerja padat','Slide 1. Meja kerja, laptop dan kalender penuh.\nSlide 2. Perlihatkan kaki mengayuh Working Bike saat menyimak meeting.','Cek Working Bike di Total Fitness Official Store.'],
['Sebelum beli treadmill, ukur dulu','1','TL-777','Feed','','27','Sudut kosong di rumah cukup nggak?','Pembeli pertama','Perlihatkan ukuran unit dan area gerak. Rujuk manual untuk ruang bebas.','Simpan sebelum mengukur ruangan.'],
['Rowing dimulai dari kaki','2','TL-588','Carousel','3','09','Duduk, kok kaki ikut kerja?','Pemula yang tertarik rowing','Slide 1 · Tampak samping posisi awal di mesin rowing.\nSlide 2 · Tunjukkan dorongan kaki dan transisi badan.\nSlide 3 · Perlihatkan akhir tarikan. Validasi urutan dengan trainer.','Simpan urutannya buat sesi rowing lo.'],
['Mau latihan nanjak, tapi komplek lo datar semua?','2','TL-805','Reels','','12','Mau latihan nanjak, tapi komplek lo datar semua?','Calon pendaki urban','0–3 detik · Perlihatkan jalan yang datar.\n3–7 detik · Match cut sepatu ke treadmill.\n7–15 detik · Kontrol lalu perubahan sudut deck.\n15–20 detik · Wide shot unit. Hindari klaim daya motor.','Cek TL-805 di Total Fitness Official Store.'],
['Ski atau rowing dulu?','2','TL-580','Story','','22','Pilih satu buat sesi berikutnya.','Komunitas gym','Frame 1. Gerakan ski.\nFrame 2. Tarikan rowing.\nFrame 3. Polling.','Vote pilihan lo.'],
['Kejar pace, hemat space','3','TL-777','Reels','4','04','Selesai lari, ruangnya bisa dipakai lagi?','Pemilik rumah dengan ruang terbatas','0–3 detik · Close-up langkah di treadmill.\n3–10 detik · Hentikan unit sesuai manual. Demo mekanisme dua lipatan.\n10–15 detik · Ambil wide shot ruang setelah alat disimpan.','Cek RunFold TL-777 di Total Fitness Official Store.'],
['Program treadmill bukan pajangan!','3','TL-146','Carousel','','10','Sering pakai treadmill, tapi cuma pencet Start?','Pengguna treadmill rumahan','Slide 1 · Zoom tombol program dan Start.\nSlide 2 · Perlihatkan pilihan P1–P60 dan satu contoh program yang sudah dicek di unit.','Coba cek menu program sebelum latihan berikutnya.']
]
export const template=(date:string,sku='TL-580'):Card=>({id:'',title:'',stage:0,format:'Reels',sku,cover:'',date,hook:'',target:'',body:'',cta:'',pillar:'Product',checks:[]})
const build=(r:string[],i:number):Card=>({...template('2027-01-'+r[5],r[2]),id:'draft'+i,title:r[0],stage:+r[1],format:r[3],cover:r[4],hook:r[6],target:r[7],body:r[8],cta:r[9],pillar:[1,5,6,10].includes(i)?'Education':'Product'})
const ideas=[
['The Intimidating Machine','0','TL-580','Reels','0','04','Sering lewatin alat ini karena nggak tahu cara pakainya?','Pemula di gym','Ikuti talent yang beberapa kali melewati mesin ski lalu mencoba tarikan pertama bersama coach.','Next time ke gym, cobain!'],
['Guess the Cardio','0','TL-580','Reels','0','11','Kardio apa yang gerakannya kayak gini?','Orang yang pertama mengenal ski','Perlihatkan potongan tangan, pinggul dan sepatu, lalu reveal alat secara utuh.','Tag teman yang bisa nebak.'],
['Your space, your training ground','0','TL-580','Reels','','19','Rutinitas pagi lo dimulai dari mana?','Pemilik home gym','Sinar pagi, botol minum, jam tangan, detail alat, ritme latihan. Rekam suara asli mesin.','Rancang ruang latihan lo bersama Total Fitness.'],
['Pilih jadwal, pilih gunung','0','TL-805','Reels','','21','Tim lo udah pilih gunung. Lo udah pilih hari latihan?','Weekend hiker','Mulai dari chat pendaki lalu selipkan jadwal latihan di hari kerja.','Ajak tim lo latihan bareng.']
]
const refs=[
['SVRG · Kazemaru','TL-580','Kompetitor','Hybrid race dan variasi kardio indoor. Menonjolkan resistansi udara dan rangka. Peluang TF — tunjukkan pengalaman pertama pengguna.','https://svrg.id/collections/cardio/products/svrg-kazemaru-ski-machine-air-resistance-full-body-trainer'],
['StrengthBae · Ski Trainer','TL-580','Kompetitor','Edukasi station pertama untuk pemula. Perlihatkan dampak transisi lewat pengalaman runner di kilometer kedua.','https://www.strengthbae.com/id/blog/hyrox-stasiun-pertama-ski-erg'],
['Gymfitnessindo · Magnus SkieR','TL-580','Kompetitor','Menonjolkan fitur, nilai investasi dan dukungan pembelian. Tunjukkan layanan TF yang benar-benar tersedia.','https://gymfitnessindo.com/product/magnus-skier/'],
['Concept2 · Teknik ski','TL-580','Riset','Pelajari koordinasi tubuh saat double pole. Pisahkan teknik kategori dari spesifikasi unit.','https://www.concept2.com/training/skierg-technique'],
['Centr · Ski Machine','TL-580','Riset','Inspirasi konten progres latihan dari benchmark aktual. Hindari janji peningkatan performa.','https://centr.com/blogs/thewarmup/ski-machine-strength-mechanics-and-strength-base'],
['Total Fitness Jateng · Skiing Machine','TL-580','Riset','Identifikasi jenis dan kode produk. Detail spesifikasi masih membutuhkan manual.','https://totalfitness-jateng.com/produk/tl-580-skiing-machine'],
['Total Fitness Jateng · Rowing Machine','TL-588','Riset','Rujukan penamaan produk. Tidak sama dengan mesin outdoor di katalog.','https://totalfitness-jateng.com/produk/tl-588-rowing-machine'],
['Bodimax · Triangle Pad','TL-805','Kompetitor','Judul dan deskripsi menyoroti variasi medan serta level incline. Hindari membandingkan level dengan persen.','https://www.youtube.com/watch?v=Blkdy7M7Q_Q'],
['iReborn · iTurin Pro','TL-805','Kompetitor','Benefit dari motor, kipas dan incline. Fokuskan demo TL-805 pada satu masalah terlebih dahulu.','https://www.ireborn.co.id/shop/iturin-pro-motorized-treadmill/'],
['NordicTrack · X24','TL-805','Kompetitor','Menonjolkan pengalaman latihan virtual. Adaptasi aspirasinya tanpa meminjam fitur.','https://www.nordictrack.com/product/x24-treadmill']]
export const seed:State={cards:samples.map(build),ideas:ideas.map((a,i)=>build(a,i+100)),products:[],notes:[],brand:brandCopy,metrics:[],research:refs.map(([title,sku,type,body,url],i)=>({title,sku,type,body,url,id:'ref'+i}))}
export function monthStep(month:string,k:number){let d=new Date(month+'-01T12:00Z');d.setUTCMonth(d.getUTCMonth()+k);return d.toISOString().slice(0,7)}
export const fmt=(iso:string,month=false)=>new Date(iso+(month?'-01':'')+'T12:00Z').toLocaleDateString('id-ID',{timeZone:'UTC',...(month?{month:'long',year:'numeric'}:{month:'short',day:'numeric'})})
export const key=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
export function move(cards:Card[],id:string,stage:number,before?:string){let c=cards.find(v=>v.id===id);if(!c||id===before)return cards;let rest=cards.filter(v=>v.id!==id);let ix=rest.findIndex(v=>v.id===before);rest.splice(ix<0?rest.length:ix,0,{...c,stage});return rest}
export const outline=(c:Card)=>[c.title,c.sku+' · '+c.format+' · '+c.date,c.target,'Hook',c.hook,'Alur',c.body,'CTA',c.cta].join('\n')
