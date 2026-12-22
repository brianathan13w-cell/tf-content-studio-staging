// src/sources.ts
var sources = [
  ["ski", "SVRG \xB7 Kazemaru", "Kardio indoor dan hybrid race", "Pertanyaan tentang konsistensi latihan, lalu demo manfaat resistansi udara.", "https://svrg.id/collections/cardio/products/svrg-kazemaru-ski-machine-air-resistance-full-body-trainer"],
  ["ski", "StrengthBae \xB7 Ski Trainer", "Tarikan fleksibel dan monitor", "Menghubungkan pulley dengan keleluasaan gerak dan data latihan.", "https://www.strengthbae.com/id/products/ski-trainer"],
  ["ski", "Gymfitnessindo \xB7 Magnus SkieR", "Kelengkapan alat dan layanan", "Daftar fitur dipadukan dengan alasan untuk percaya pada penjual.", "https://gymfitnessindo.com/product/magnus-skier/"],
  ["row", "StrengthBae \xB7 Air Rower", "Kardio untuk gym komersial", "Nama produk langsung mengangkat resistansi kipas yang dapat diatur.", "https://www.strengthbae.com/en/products/air-rower"],
  ["row", "iReborn \xB7 IR-02C", "Gerak seluruh tubuh", "Copy singkat yang mengaitkan manfaat latihan dan desain sporty.", "https://www.ireborn.co.id/shop/air-row-ir-02c/"],
  ["row", "Bodimax \xB7 Panduan rowing", "Mengenalkan gerakan mendayung", "Artikel edukasi dibuka dengan analogi dayung lalu menjelaskan fungsi alat.", "https://bodimax.co.id/blog/apa-itu-rowing-machine/"],
  ["run hike", "Bodimax \xB7 Ultima", "Auto incline", "Menempatkan pilihan tingkat tanjakan di awal penjelasan produk.", "https://shop.bodimax.co.id/collections/frontpage/products/bodimax-ultima-auto-incline"],
  ["run hike", "iReborn \xB7 iTurin Pro", "Motor, tanjakan, kenyamanan", "Mengaitkan fitur motor dan kipas dengan pengalaman berolahraga.", "https://www.ireborn.co.id/shop/iturin-pro-motorized-treadmill/"],
  ["hike", "NordicTrack \xB7 X24", "Pengalaman rute virtual", "Menempatkan aspirasi menjelajah di rumah sebagai alasan latihan.", "https://www.nordictrack.com/product/x24-treadmill"],
  ["pad", "Bodimax \xB7 Walking Pad Incline", "Praktis dipakai di rumah", "Ukuran, peredam dan tanjakan digunakan sebagai alasan memilih produk.", "https://shop.bodimax.co.id/products/bodimax-walking-pad-incline"],
  ["pad", "StrengthBae \xB7 Panduan memilih", "Memilih tipe alat", "Membantu calon pembeli membandingkan walking pad, running pad dan treadmill.", "https://www.strengthbae.com/id/blog/perbedaan-walking-pad-running-pad-dan-treadmill"],
  ["gym", "iReborn \xB7 Fastron", "Variasi gerakan di satu station", "Menjelaskan fungsi melalui daftar gerakan tubuh atas dan bawah.", "https://www.ireborn.co.id/shop/fastron-homegym-1-station/"],
  ["weights", "SVRG \xB7 Adjustable Dumbbell", "Pilihan beban", "Menawarkan variasi beban berdasarkan kebutuhan latihan.", "https://svrg.id/collections/gym/products/adjustable-dumbbell-1"],
  ["bike", "Bodimax \xB7 X-Bike", "Pengaturan intensitas", "Informasi beban dan sensor disusun sebagai daftar spesifikasi.", "https://shop.bodimax.co.id/collections/static-bike/products/sepeda-statis-bodimax-x-bike-white"],
  ["bike", "iReborn \xB7 Flux", "Kontrol beban", "Menggabungkan desain sporty dengan kemudahan mengatur kayuhan.", "https://www.ireborn.co.id/shop/flux-magnetic-bike/"],
  ["elliptical", "iReborn \xB7 Boston", "Pengalaman gerak", "Menjelaskan peran flywheel dan pengaturan beban dalam pengalaman pengguna.", "https://www.ireborn.co.id/shop/boston-elliptical/"],
  ["stairs", "SVRG \xB7 Panduan stair climber", "Pilihan kardio", "Membandingkan stair climber dan treadmill melalui tujuan latihan.", "https://svrg.id/blogs/the-journey/stair-climber-vs-treadmill"],
  ["outside", "Alat Fitness Outdoor \xB7 Taman", "Kepercayaan pembeli", "Menampilkan organisasi pengguna sebagai bukti pengalaman pemasangan.", "https://alatfitnessoutdoor.com/"],
  ["desk", "FlexiSpot \xB7 Deskcise V9", "Meja dan sepeda dalam satu ruang", "Menampilkan penggunaan saat bekerja dan pengaturan tinggi dudukan.", "https://www.flexispot.com/desk-bikes/all-in-one-desk-bikes-deskcise-pro"],
  ["curve", "iReborn \xB7 IR-800", "Variasi latihan", "Pilihan mode dan kontrol alat menjadi topik utama.", "https://www.ireborn.co.id/shop/curved-treadmill-commercial-ir-800/"],
  ["mini", "Zeus \xB7 Mini Bike", "Perangkat portabel", "Judul listing marketplace mengutamakan bentuk mini dan kemudahan pemindahan.", "https://www.blibli.com/p/zeus-mini-static-bike-zeus-mini-exercise-alat-bantu-olah-raga-portable/is--KOS-60058-00169-00003"]
].map(([cats, brand, usp, style, url], id) => ({ cats: cats.split(" "), brand, usp, style, url, id }));
var related = (group) => sources.filter((r) => r.cats.includes(group));

// server/store.ts
import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
var reply = (data, status = 200) => Response.json(data, { status, headers: { "cache-control": "private, no-store" } });
var sameOrigin = (req) => req.headers.get("origin") === new URL(req.url).origin;
var dispatch = (handlers) => ({
  async fetch(req) {
    try {
      if (process.env.VERCEL_ENV === "production") return reply({}, 403);
      if (req.method === "GET" && handlers.GET) return await handlers.GET(req);
      if (req.method === "POST" && handlers.POST) return sameOrigin(req) ? await handlers.POST(req) : reply({}, 403);
      return reply({}, 405);
    } catch (e) {
      console.error("staging request failed", e instanceof Error ? e.name : "error");
      return reply({ error: "Server tidak dapat memproses permintaan." }, 503);
    }
  }
});

// server/sources.ts
var signals = {
  "Latihan di rumah": /di rumah|home gym|home office|rumahan/i,
  "Hybrid race": /hybrid race|hyrox/i,
  "Full body": /full.body|seluruh (otot )?tubuh/i,
  "Resistansi udara": /air resistance|fan resistance|resistansi udara/i,
  "Tanjakan": /incline|tanjakan/i,
  "Desain ringkas": /compact|lipat|hemat ruang|portabel/i,
  "Garansi": /garansi|warranty/i,
  "Monitor": /monitor|lcd|display/i,
  "Variasi gerak": /variasi|multifungsi/i,
  "Konektivitas": /bluetooth|kinomap|fitshow|iFIT\b/i,
  "Latihan terukur": /watt|rpm|tracking|jarak/i
};
async function inspect({ url, id }) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 5200);
  try {
    const r = await fetch(url, { signal: ctl.signal, redirect: "manual", headers: { Accept: "text/html" } });
    if (!r.ok || !r.headers.get("content-type")?.includes("text/html") || !r.body) return null;
    const reader = r.body.getReader(), decoder = new TextDecoder();
    let raw = "";
    try {
      while (raw.length < 62e4) {
        const b = await reader.read();
        if (b.done) break;
        raw += decoder.decode(b.value, { stream: true });
      }
    } finally {
      void reader.cancel().catch(() => {
      });
    }
    const html = raw.replace(/<(script|style|noscript|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
    const clean = (s) => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/(&[^; ]{1,12};|\s)+/g, " ").trim();
    const title = clean(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || html.match(/<title\b[^>]*>([^<]+)</i)?.[1] || "");
    if (!title || /just a moment|captcha|access denied|error |404|robot|not found|blocked|please wait|connection failed|forbidden/i.test(title)) return null;
    const excerpt = clean(html.slice(Math.max(0, html.search(/<h1\b/i)), void 0)).slice(0, 3400);
    const tags = Object.entries(signals).filter(([, regex]) => regex.test(excerpt)).map(([tag]) => tag);
    return { id, title: title.split(/\s+/).slice(0, 15).join(" ").slice(0, 142), tags, at: (/* @__PURE__ */ new Date()).toISOString() };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function GET(req) {
  const group = new URL(req.url).searchParams.get("group") || "";
  const items = related(group).slice(0, 3);
  return Response.json((await Promise.all(items.map(inspect))).filter(Boolean), { headers: { "cache-control": "private,no-store" } });
}
var sources_default = dispatch({ GET });
export {
  GET,
  sources_default as default
};
