// Only curated public pages can be reached by the server. Private SKU queries stay in the browser.
export const sources = [
 ['ski','SVRG · Kazemaru','Kardio indoor dan hybrid race','Pertanyaan tentang konsistensi latihan, lalu demo manfaat resistansi udara.','https://svrg.id/collections/cardio/products/svrg-kazemaru-ski-machine-air-resistance-full-body-trainer'],
 ['ski','StrengthBae · Ski Trainer','Tarikan fleksibel dan monitor','Menghubungkan pulley dengan keleluasaan gerak dan data latihan.','https://www.strengthbae.com/id/products/ski-trainer'],
 ['ski','Gymfitnessindo · Magnus SkieR','Kelengkapan alat dan layanan','Daftar fitur dipadukan dengan alasan untuk percaya pada penjual.','https://gymfitnessindo.com/product/magnus-skier/'],
 ['row','StrengthBae · Air Rower','Kardio untuk gym komersial','Nama produk langsung mengangkat resistansi kipas yang dapat diatur.','https://www.strengthbae.com/en/products/air-rower'],
 ['row','iReborn · IR-02C','Gerak seluruh tubuh','Copy singkat yang mengaitkan manfaat latihan dan desain sporty.','https://www.ireborn.co.id/shop/air-row-ir-02c/'],
 ['row','Bodimax · Panduan rowing','Mengenalkan gerakan mendayung','Artikel edukasi dibuka dengan analogi dayung lalu menjelaskan fungsi alat.','https://bodimax.co.id/blog/apa-itu-rowing-machine/'],
 ['run hike','Bodimax · Ultima','Auto incline','Menempatkan pilihan tingkat tanjakan di awal penjelasan produk.','https://shop.bodimax.co.id/collections/frontpage/products/bodimax-ultima-auto-incline'],
 ['run hike','iReborn · iTurin Pro','Motor, tanjakan, kenyamanan','Mengaitkan fitur motor dan kipas dengan pengalaman berolahraga.','https://www.ireborn.co.id/shop/iturin-pro-motorized-treadmill/'],
 ['hike','NordicTrack · X24','Pengalaman rute virtual','Menempatkan aspirasi menjelajah di rumah sebagai alasan latihan.','https://www.nordictrack.com/product/x24-treadmill'],
 ['pad','Bodimax · Walking Pad Incline','Praktis dipakai di rumah','Ukuran, peredam dan tanjakan digunakan sebagai alasan memilih produk.','https://shop.bodimax.co.id/products/bodimax-walking-pad-incline'],
 ['pad','StrengthBae · Panduan memilih','Memilih tipe alat','Membantu calon pembeli membandingkan walking pad, running pad dan treadmill.','https://www.strengthbae.com/id/blog/perbedaan-walking-pad-running-pad-dan-treadmill'],
 ['gym','iReborn · Fastron','Variasi gerakan di satu station','Menjelaskan fungsi melalui daftar gerakan tubuh atas dan bawah.','https://www.ireborn.co.id/shop/fastron-homegym-1-station/'],
 ['weights','SVRG · Adjustable Dumbbell','Pilihan beban','Menawarkan variasi beban berdasarkan kebutuhan latihan.','https://svrg.id/collections/gym/products/adjustable-dumbbell-1'],
 ['bike','Bodimax · X-Bike','Pengaturan intensitas','Informasi beban dan sensor disusun sebagai daftar spesifikasi.','https://shop.bodimax.co.id/collections/static-bike/products/sepeda-statis-bodimax-x-bike-white'],
 ['bike','iReborn · Flux','Kontrol beban','Menggabungkan desain sporty dengan kemudahan mengatur kayuhan.','https://www.ireborn.co.id/shop/flux-magnetic-bike/'],
 ['elliptical','iReborn · Boston','Pengalaman gerak','Menjelaskan peran flywheel dan pengaturan beban dalam pengalaman pengguna.','https://www.ireborn.co.id/shop/boston-elliptical/'],
 ['stairs','SVRG · Panduan stair climber','Pilihan kardio','Membandingkan stair climber dan treadmill melalui tujuan latihan.','https://svrg.id/blogs/the-journey/stair-climber-vs-treadmill'],
 ['outside','Alat Fitness Outdoor · Taman','Kepercayaan pembeli','Menampilkan organisasi pengguna sebagai bukti pengalaman pemasangan.','https://alatfitnessoutdoor.com/'],
 ['desk','FlexiSpot · Deskcise V9','Meja dan sepeda dalam satu ruang','Menampilkan penggunaan saat bekerja dan pengaturan tinggi dudukan.','https://www.flexispot.com/desk-bikes/all-in-one-desk-bikes-deskcise-pro'],
 ['curve','iReborn · IR-800','Variasi latihan','Pilihan mode dan kontrol alat menjadi topik utama.','https://www.ireborn.co.id/shop/curved-treadmill-commercial-ir-800/'],
 ['mini','Zeus · Mini Bike','Perangkat portabel','Judul listing marketplace mengutamakan bentuk mini dan kemudahan pemindahan.','https://www.blibli.com/p/zeus-mini-static-bike-zeus-mini-exercise-alat-bantu-olah-raga-portable/is--KOS-60058-00169-00003']
].map(([cats,brand,usp,style,url],id)=>({cats:cats.split(' '),brand,usp,style,url,id}))
export const related=(group:string)=>sources.filter(r=>r.cats.includes(group))
export type WebResult={id:number,title:string,tags:string[],at:string}
