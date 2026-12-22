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
async function read(path, fallback) {
  const obj = await get(path, { access: "private", useCache: false });
  if (obj === null) return { value: fallback, etag: void 0 };
  if (obj.statusCode !== 200) throw Error("Read failed");
  return { value: await new Response(obj.stream).json(), etag: obj.blob.etag };
}
async function write(path, value, etag) {
  try {
    await put(path, JSON.stringify(value), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: !!etag, ...etag ? { ifMatch: etag } : {} });
    return true;
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || !etag && e instanceof Error && /already exists|overwrite/i.test(e.message)) return false;
    throw e;
  }
}

// src/baseline.json
var baseline_default = [
  {
    url: "https://www.ireborn.co.id/shop/arrezo-motorized-treadmill/",
    name: "Arrezo",
    spec: {
      kind: "run",
      load: 100,
      width: 41,
      length: 121,
      speed: 14,
      motor: "DC",
      hp: 2,
      incline: "Auto",
      rise: 15,
      unit: "%",
      conflict: false,
      signals: [
        "Variasi latihan",
        "Koneksi",
        "Kontrol layar",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 7117500
    },
    at: "2026-12-21",
    lead: [
      "Variasi latihan",
      "Koneksi",
      "Kontrol layar",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/zenius-motorized-treadmill/",
    name: "Zenius Pro",
    spec: {
      kind: "run",
      load: 80,
      width: 46,
      length: 121,
      speed: 15,
      motor: "DC",
      hp: 2,
      incline: "Auto",
      rise: 15,
      unit: "level",
      conflict: false,
      signals: [
        "Koneksi",
        "Kontrol layar",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 75e5
    },
    at: "2026-12-21",
    lead: [
      "Koneksi",
      "Kontrol layar",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/iturin-pro-motorized-treadmill/",
    name: "iTurin Pro",
    spec: {
      kind: "run",
      load: 130,
      width: 50,
      length: 121,
      speed: 18,
      motor: "DC",
      hp: 2.5,
      incline: "Auto",
      conflict: true,
      signals: [
        "Suara motor",
        "Kontrol layar",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 8895e3
    },
    at: "2026-12-21",
    lead: [
      "Suara motor",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/torino-motorized-treadmill/",
    name: "Torino",
    spec: {
      kind: "run",
      load: 130,
      width: 46,
      length: 130,
      speed: 16,
      motor: "DC",
      hp: 2.5,
      incline: "Auto",
      rise: 15,
      unit: "%",
      conflict: false,
      signals: [
        "Hiburan",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 10012500
    },
    at: "2026-12-21",
    lead: [
      "Hiburan",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/ismart-pro-motorized-treadmill/",
    name: "iSmart Pro",
    spec: {
      kind: "run",
      load: 120,
      width: 46,
      length: 120,
      speed: 16,
      motor: "DC",
      hp: 2.5,
      incline: "Auto",
      conflict: true,
      signals: [
        "Suara motor",
        "Kenyamanan",
        "Kontrol layar",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 9495e3
    },
    at: "2026-12-21",
    lead: [
      "Suara motor",
      "Kenyamanan",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/moscow-m1-motorized-treadmill/",
    name: "Moscow",
    spec: {
      kind: "run",
      load: 120,
      width: 45,
      length: 120,
      speed: 15,
      motor: "DC",
      hp: 2.5,
      incline: "Auto",
      rise: 20,
      unit: "%",
      conflict: false,
      signals: [
        "Kenyamanan",
        "Variasi latihan",
        "Koneksi",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 69e5
    },
    at: "2026-12-21",
    lead: [
      "Kenyamanan",
      "Variasi latihan",
      "Koneksi",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/genova-pro-motorized-treadmill/",
    name: "Genova Pro",
    spec: {
      kind: "run",
      load: 100,
      width: 41,
      length: 121,
      speed: 16,
      motor: "DC",
      hp: 2,
      incline: "Auto",
      conflict: true,
      signals: [
        "Hemat ruang",
        "Suara motor",
        "Kenyamanan",
        "Hiburan",
        "Koneksi",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 5145e3
    },
    at: "2026-12-21",
    lead: [
      "Hemat ruang",
      "Suara motor",
      "Kenyamanan",
      "Hiburan",
      "Koneksi",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/treadmill-commercial-ir-500a/",
    name: "IR-500A",
    spec: {
      kind: "run",
      load: 200,
      width: 56,
      speed: 20,
      motor: "AC",
      hp: 3,
      incline: "Auto",
      rise: 15,
      unit: "%",
      conflict: false,
      signals: [
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      warn: "Panjang belt mungkin mencakup keliling. Panjang dikecualikan."
    },
    at: "2026-12-21",
    lead: [
      "Tanjakan",
      "Beban pengguna"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/genova-pro-plus-motorized-treadmill/",
    name: "Genova Pro Plus",
    spec: {
      kind: "run",
      load: 100,
      width: 41,
      length: 121,
      speed: 16,
      motor: "DC",
      hp: 2,
      incline: "Auto",
      rise: 15,
      unit: "%",
      conflict: false,
      signals: [
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 5512500
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://www.ireborn.co.id/shop/x9-motorized-treadmill/",
    name: "X9",
    spec: {
      kind: "run",
      load: 160,
      width: 52,
      length: 150,
      speed: 20,
      motor: "AC",
      hp: 2.5,
      incline: "Auto",
      rise: 18,
      unit: "%",
      conflict: false,
      signals: [
        "Hiburan",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 18495e3
    },
    at: "2026-12-21",
    lead: [
      "Hiburan",
      "Tanjakan",
      "Beban pengguna"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/paris-pro-motorized-treadmill/",
    name: "Paris Pro",
    spec: {
      kind: "run",
      load: 120,
      width: 45,
      length: 130,
      speed: 18,
      motor: "DC",
      hp: 2.5,
      incline: "Auto",
      conflict: true,
      signals: [
        "Kenyamanan",
        "Hiburan",
        "Variasi latihan",
        "Koneksi",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 87e5
    },
    at: "2026-12-21",
    lead: [
      "Kenyamanan",
      "Hiburan",
      "Variasi latihan",
      "Koneksi",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/x8-motorized-treadmill/",
    name: "X8",
    spec: {
      kind: "run",
      load: 150,
      width: 58,
      length: 145,
      speed: 20,
      motor: "AC",
      hp: 2.5,
      incline: "Auto",
      rise: 15,
      unit: "%",
      conflict: false,
      signals: [
        "Hiburan",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 16312500
    },
    at: "2026-12-21",
    lead: [
      "Hiburan",
      "Tanjakan",
      "Beban pengguna"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/treadmill-commercial-ir-1000a/",
    name: "IR-1000A",
    spec: {
      kind: "run",
      load: 200,
      width: 58,
      speed: 20,
      motor: "AC",
      hp: 3,
      incline: "Auto",
      rise: 20,
      unit: "%",
      conflict: false,
      signals: [
        "Hiburan",
        "Koneksi",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      warn: "Panjang belt mungkin mencakup keliling. Panjang dikecualikan."
    },
    at: "2026-12-21",
    lead: [
      "Hiburan",
      "Koneksi",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/q1-quantum-motorized-treadmill/",
    name: "Q1 Max",
    spec: {
      kind: "run",
      load: 150,
      width: 52,
      length: 135,
      speed: 20,
      motor: "DC",
      hp: 3,
      incline: "Auto",
      rise: 32,
      unit: "level",
      conflict: false,
      signals: [
        "Suara motor",
        "Hiburan",
        "Variasi latihan",
        "Koneksi",
        "Kontrol layar",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 14595e3
    },
    at: "2026-12-21",
    lead: [
      "Suara motor",
      "Hiburan",
      "Variasi latihan",
      "Kontrol layar",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/ismart-motorized-treadmill/",
    name: "iSmart",
    spec: {
      kind: "run",
      load: 120,
      width: 43,
      length: 130,
      speed: 15,
      motor: "DC",
      hp: 2.5,
      conflict: false,
      signals: [
        "Hemat ruang",
        "Koneksi",
        "Kontrol layar",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 798e4
    },
    at: "2026-12-21",
    lead: [
      "Hemat ruang",
      "Koneksi",
      "Kontrol layar"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/aires-i8-motorized-treadmill/",
    name: "Aires i8",
    spec: {
      kind: "run",
      load: 90,
      width: 41,
      length: 121,
      speed: 14,
      motor: "DC",
      hp: 2,
      incline: "Manual",
      rise: 3,
      unit: "level",
      conflict: false,
      signals: [
        "Hiburan",
        "Koneksi",
        "Kontrol layar",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 6442500
    },
    at: "2026-12-21",
    lead: [
      "Hiburan",
      "Koneksi",
      "Tanjakan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/curved-treadmill-commercial-ir-800/",
    name: "IR-800 Curved Treadmill",
    spec: {
      kind: "curve",
      load: 180,
      width: 48,
      speed: 20,
      conflict: false,
      signals: [
        "Variasi latihan",
        "Beban pengguna",
        "Area langkah"
      ],
      warn: "Panjang belt mungkin mencakup keliling. Panjang dikecualikan."
    },
    at: "2026-12-21",
    lead: [
      "Variasi latihan"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/isiena-2-in-1-motorized-treadmill/",
    name: "iSiena 2 In 1",
    spec: {
      kind: "pad",
      load: 110,
      speed: 14,
      motor: "DC",
      hp: 1.5,
      conflict: false,
      signals: [
        "Koneksi",
        "Kontrol layar",
        "Dua mode",
        "Beban pengguna"
      ],
      price: 48e5
    },
    at: "2026-12-21",
    lead: [
      "Koneksi",
      "Kontrol layar",
      "Dua mode"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/venice-walking-pad/",
    name: "Venice Walking Pad",
    spec: {
      kind: "pad",
      load: 75,
      width: 38,
      length: 95,
      speed: 6,
      motor: "DC",
      hp: 1.25,
      conflict: false,
      signals: [
        "Hemat ruang",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 189e4
    },
    at: "2026-12-21",
    lead: [
      "Hemat ruang"
    ]
  },
  {
    url: "https://www.ireborn.co.id/shop/venio-motorized-treadmill/",
    name: "Venio",
    spec: {
      kind: "run",
      load: 80,
      speed: 12,
      motor: "DC",
      hp: 1.5,
      conflict: false,
      signals: [
        "Hemat ruang",
        "Hiburan",
        "Variasi latihan",
        "Beban pengguna"
      ],
      price: 3195e3
    },
    at: "2026-12-21",
    lead: [
      "Hemat ruang",
      "Hiburan",
      "Variasi latihan"
    ]
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-dual-pad-max",
    name: "DUAL PAD MAX",
    spec: {
      kind: "pad",
      load: 150,
      width: 46,
      length: 110,
      speed: 16,
      incline: "Auto",
      rise: 15,
      unit: "level",
      conflict: false,
      signals: [
        "Koneksi",
        "Dua mode",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 758e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-dual-pad-pro",
    name: "DUAL PAD PRO",
    spec: {
      kind: "pad",
      load: 120,
      width: 40,
      length: 107,
      speed: 16,
      incline: "Auto",
      rise: 12,
      unit: "level",
      conflict: false,
      signals: [
        "Koneksi",
        "Dua mode",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 478e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-dual-pad",
    name: "DUAL PAD",
    spec: {
      kind: "pad",
      load: 120,
      width: 42,
      length: 103,
      speed: 12,
      incline: "Manual",
      rise: 3,
      unit: "level",
      conflict: false,
      signals: [
        "Koneksi",
        "Dua mode",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 388e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-ultima-auto-incline",
    name: "ULTIMA AUTO INCLINE",
    spec: {
      kind: "run",
      load: 130,
      width: 46,
      length: 122,
      speed: 16,
      incline: "Auto",
      rise: 15,
      unit: "level",
      conflict: false,
      signals: [
        "Koneksi",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 738e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-triangle-pad-auto-incline",
    name: "TRIANGLE PAD AUTO INCLINE",
    spec: {
      kind: "pad",
      load: 120,
      width: 45,
      length: 122,
      speed: 12,
      incline: "Auto",
      rise: 15,
      unit: "level",
      conflict: false,
      signals: [
        "Koneksi",
        "Dua mode",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 588e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-new-running-pad",
    name: "NEW RUNNING PAD",
    spec: {
      kind: "pad",
      load: 120,
      width: 40,
      length: 104,
      speed: 12,
      incline: "Tanpa",
      conflict: false,
      signals: [
        "Koneksi",
        "Dua mode",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 388e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-walking-pad-incline",
    name: "WALKING PAD INCLINE",
    spec: {
      kind: "pad",
      load: 100,
      width: 39,
      length: 100,
      speed: 6,
      incline: "Tetap",
      rise: 6,
      unit: "%",
      conflict: false,
      signals: [
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 258e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-new-running-pad-metallic",
    name: "NEW RUNNING PAD METALLIC",
    spec: {
      kind: "pad",
      load: 120,
      width: 40,
      length: 107,
      speed: 16,
      incline: "Tanpa",
      conflict: false,
      signals: [
        "Hemat ruang",
        "Koneksi",
        "Dua mode",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 478e4
    },
    at: "2026-12-21",
    lead: []
  },
  {
    url: "https://shop.bodimax.co.id/products/bodimax-running-pad-pastel-pro-mint",
    name: "RUNNING PAD PASTEL PRO MINT",
    spec: {
      kind: "pad",
      load: 100,
      width: 42,
      length: 101,
      speed: 10,
      incline: "Manual",
      rise: 1,
      unit: "level",
      conflict: false,
      signals: [
        "Hemat ruang",
        "Suara motor",
        "Variasi latihan",
        "Dua mode",
        "Tanjakan",
        "Beban pengguna",
        "Area langkah"
      ],
      price: 268e4
    },
    at: "2026-12-21",
    lead: []
  }
];

// src/market.ts
var domains = ["www.ireborn.co.id", "shop.bodimax.co.id"];
var brand = (url) => new URL(url).hostname === domains[0] ? "iReborn" : "Bodimax";
var rules = [
  ["Hemat ruang", /ruang terbatas|foldable|compact|bisa dilipat|dapat dilipat|hemat ruang|ringkas|runfold|foldfit|mudah disimpan/i, "Lebih mudah mencari tempat untuk alat. Uji cerita penghuni apartemen yang berbagi ruang dengan keluarga."],
  ["Suara motor", /tidak (?:bising|berisik)|senyap|low noise|silent|quiet motor/i, "Kaitkan suara alat dengan rutinitas pagi saat penghuni lain masih tidur."],
  ["Kenyamanan", /cushion|suspensi|shock absorb|peredam|empuk/i, "Pelari rumahan mungkin mempertimbangkan rasa pijakan. Perlihatkan detail deck saat dicoba."],
  ["Hiburan", /android|entertainment|mp3|speaker|youtube|netflix|hiburan/i, "Uji cerita pengguna yang bosan di tengah sesi indoor. Tunjukkan pilihan hiburan yang tersedia."],
  ["Variasi latihan", /auto program|user program|\bp1 *[-–] *p\d+|variasi|bervariasi|sport mode/i, "Untuk pengguna yang selalu memilih sesi yang sama, perlihatkan dua pilihan latihan di panel."],
  ["Koneksi", /fitshow|kinomap|bluetooth(?!\s*(?:no\b|tidak))|terkoneksi/i, "Tunjukkan satu fungsi yang bisa dipakai setelah perangkat tersambung."],
  ["Kontrol layar", /touch ?screen|layar sentuh/i, "Untuk pengguna baru, perlihatkan cara menemukan pengaturan di layar."],
  ["Dua mode", /walk(?:ing)? speed|(?:run|lari) .{1,20}walk|walking mode|running pad dan walking pad/i, "Perlihatkan transisi dari jalan kaki ke lari di satu ruang."],
  ["Tanjakan", /tanjakan|hiking|(?:auto|manual|fixed) incline|incline\s*(?:level\s*)?(?:auto|manual|fixed|hingga|\d)/i, "Coba cerita pendaki yang sulit menemukan rute menanjak dekat rumah."],
  ["Beban pengguna", /menahan beban|max weight|max bb pengguna/i, "Ajak calon pembeli mengecek kapasitas alat untuk pemakaian bersama."],
  ["Area langkah", /running (?:area|belt)|\bbelt\s*\d/i, "Bantu calon pembeli membayangkan ruang untuk melangkah lewat demo dari atas."]
];
var num = (s) => s ? Number(s.replace(",", ".")) || void 0 : void 0;
function parseSpec(source, kind, tf = false) {
  const s = source.replace(/[|:*~]/g, " ").replace(/[–—−]/g, "-").replace(/\s+/g, " ").split(/tahan klaim/i)[0];
  const belt = s.match(/(?:running (?:area|belt)|\bbelt) (?:p )?(\d{2,3}) *(?:cm *)?(?:[x×]|& l) *(\d{2,3}) *cm/i);
  const [width, length] = belt ? belt.slice(1).map(Number).sort((a, b) => a - b) : [];
  const load = num(s.match(/(?:max weight(?: capacity)?|max bb pengguna|kapasitas beban) (\d{2,3})\b/i)?.[1]);
  const speeds = [...s.matchAll(/(?:speed(?: running)?|kecepatan) (?:(?:run|walk) )?(?:[\d.,]+ *- *)?([\d.,]+) *km\s*\/\s*(?:h|jam)/gi)].map((x) => num(x[1]) || 0);
  const speed = Math.max(0, ...speeds) || void 0;
  const motor = s.match(/(?:dinamo power|motor)(?: \(continuous\))? (?:(AC|DC) )?([\d.,]+) *HP(?: (AC|DC))?/i);
  const incline = /incline (?:level )?manual|manual incline/i.test(s) ? "Manual" : /auto(?:matic)? incline|incline (?:level )?auto/i.test(s) ? "Auto" : /incline level fixed/i.test(s) ? "Tetap" : /incline level no/i.test(s) ? "Tanpa" : void 0;
  const per = s.match(/incline (?:level )?(?:(?:fixed|auto(?:matic)?|hingga) )?(?:[\d.,]+ *- *)?(\d+(?:[,.]\d+)?) *%/i);
  const level = s.match(/incline (?:level )?(?:(?:auto(?:matic)?|manual|hinggal?) )?(?:\d+ *- *)?(\d+)[ -]*level/i) || s.match(/(\d+)[ -]*level (?:auto|manual) incline/i);
  const conflict = !!(per && level);
  const rise = conflict ? void 0 : num((per || level || s.match(/incline (?:automatic |auto )?\d+ *- *(\d+)\b/i))?.[1]);
  const unit = conflict ? void 0 : per ? "%" : level ? "level" : rise ? "tanpa satuan" : void 0;
  const signals = rules.filter(([name, re]) => re.test(s) && !(name === "Tanjakan" && incline === "Tanpa")).map(([name]) => name);
  const price = tf ? num(s.match(/\brp\.? *([\d.]{6,})/i)?.[1]?.replaceAll(".", "")) : void 0;
  const warn = length > 240 ? "Panjang belt mungkin mencakup keliling. Panjang dikecualikan." : void 0;
  return { kind, load, width, length: warn ? void 0 : length, speed, motor: (motor?.[1] || motor?.[3])?.toUpperCase(), hp: motor ? num(motor[2]) : void 0, incline, rise, unit, conflict, signals, price, warn };
}
function extract(url, title, body, date) {
  const ir = brand(url) === "iReborn";
  const name = title.replace(/^bodimax\s+/i, "").replace(/ motorized treadmill$/i, "").replace(/\s+/g, " ").trim();
  if (!name || name.length > 90 || !/treadmill|walking.pad|running.pad|dual.pad|triangle.pad|ultima/i.test(title)) return null;
  const kind = /curve/i.test(title) ? "curve" : /hiking/i.test(title) ? "hike" : /pad\b|isiena/i.test(title) ? "pad" : "run";
  let s = body.replace(/\s+/g, " ").split(/related products|produk terkait|you may also like|rekomendasi produk|pengiriman jabodetabek/i)[0];
  if (ir && s.includes(title)) s = s.slice(s.indexOf(title));
  const spec = parseSpec(s, kind);
  if ([spec.width, spec.speed, spec.load, spec.hp].filter(Boolean).length < 2) return null;
  const prices = [...(s.includes(title) ? s.slice(s.indexOf(title)) : s).split(/(?:\[Input\]|add to cart|tambah ke keranjang|in stock|description|additional information)/i)[0].matchAll(/\brp\.? *(\d{1,3}(?:\.\d{3}){2,3})(?!\d)/gi)].map((x) => Number(x[1].replaceAll(".", "")));
  if (prices.length) spec.price = ir ? Math.min(...prices.slice(0, 2)) : prices[0];
  const opening = ir ? s.split(/download katalog|add to wishlist|categories\s*:|additional information|dinamo power\s*(?:\||\(|\d)|add to cart|\[input\]/i)[0].slice(0, 560) : "";
  const lead = rules.filter(([t, re]) => spec.signals.includes(t) && re.test(opening)).map(([k]) => k);
  return { url, name, spec, at: date, lead };
}

// src/crawl.ts
var indexes = [
  "https://www.ireborn.co.id/product-tag/treadmill/",
  "https://shop.bodimax.co.id/collections/treadmill-pad",
  "https://www.ireborn.co.id/product-tag/treadmill/page/2/",
  "https://shop.bodimax.co.id/collections/treadmill-pad?page=2"
];
function productURL(raw, root) {
  try {
    const u = new URL(raw.replaceAll("&amp;", "&"), root);
    if (u.origin !== new URL(root).origin || u.protocol !== "https:" || u.username || u.password || !domains.includes(u.hostname)) return "";
    const path = u.pathname.replace(/^\/collections\/[\w-]+\/products\//, "/products/");
    if (u.hostname === domains[0] && /^\/shop\/[a-z0-9-]{3,130}\/?$/.test(path) && /treadmill|walking-pad|running-pad/.test(path) && !/running-belt|dinamo|oli-|sparepart|pelumas|motor-dc|board-|remote-/.test(path)) return u.origin + path.replace(/\/?$/, "/");
    if (u.hostname === domains[1] && /^\/products\/bodimax-[a-z0-9-]{2,120}\/?$/.test(path) && /walking-pad|running-pad|triang(le|el)-pad|dual-pad|ultima|treadmill|hiking-pad/.test(path) && !/matras|pelumas|lubricant/.test(path)) return u.origin + path.replace(/\/$/, "");
  } catch {
  }
  return "";
}
function discover(html, url) {
  return [...new Set([...html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']{1,360})["']/gi)].map((x) => productURL(x[1], url)).filter(Boolean))].slice(0, 36);
}
function parseHTML(html, url, date) {
  const h = html.replace(/<(script|style|noscript|nav|footer|header|svg|del)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
  const clean = (s) => s.replace(/<[^>]+>/g, " ").replace(/&#(?:8211|8212);|&[nm]dash;/gi, "-").replace(/&times;|&#215;/g, "x").replace(/&amp;/g, "&").replace(/&#(?:46|044);/g, ".").replace(/&[#\w]{2,12};/g, " ").replace(/\s+/g, " ").trim();
  const title = clean(h.match(/<h1\b[^>]*>([\s\S]{1,800}?)<\/h1>/i)?.[1] || "");
  if (!title || /captcha|not found|404|denied|forbidden/i.test(title)) return null;
  const ir = url.includes("ireborn");
  const b = ir ? h.slice(h.search(/<h1\b/i)) : h.slice(Math.max(0, h.search(/<main\b/i)));
  const text = clean(b.split(/<[^>]*class=["'][^"']*related products/i)[0]).slice(0, 19500);
  return extract(url, title, text, date);
}
function permitted(txt, url) {
  const rules2 = [];
  let g;
  for (const raw of txt.split(/\r?\n/)) {
    const match = raw.split("#")[0].trim().match(/^([\w-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const k = match[1].toLowerCase(), v = match[2].trim();
    if (k === "user-agent") {
      if (!g || g.rules.length) {
        g = { agents: [], rules: [] };
        rules2.push(g);
      }
      g.agents.push(v.toLowerCase());
    } else if (g && (k === "allow" || k === "disallow")) g.rules.push([k, v]);
  }
  const special = rules2.filter((x) => x.agents.includes("tfcontentstudio"));
  const path = new URL(url).pathname + new URL(url).search;
  let len = -1, ok = true;
  for (const [type, p] of (special.length ? special : rules2.filter((x) => x.agents.includes("*"))).flatMap((x) => x.rules)) {
    if (!p || p.length < len) continue;
    const segments = p.replace(/\$$/, "").split("*");
    let pos = 0;
    if (!path.startsWith(segments[0])) continue;
    const hit = segments.every((part) => {
      const i = path.indexOf(part, pos);
      if (i < 0) return false;
      pos = i + part.length;
      return true;
    });
    if (hit && (!p.endsWith("$") || p.endsWith("*$") || pos === path.length) && (p.length > len || type === "allow")) {
      len = p.length;
      ok = type === "allow";
    }
  }
  return ok;
}
async function readPage(url, robots = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6200);
  try {
    const r = await fetch(url, { redirect: "manual", signal: controller.signal, headers: { "User-Agent": "TFContentStudio/1.0", "Accept": robots ? "text/plain" : "text/html" } });
    if (robots && r.status === 404) return "";
    if (!r.ok || !r.body) throw Error("HTTP " + r.status);
    const type = r.headers.get("content-type") || "";
    if (robots ? type.includes("html") : !type.includes("text/html")) throw Error("Format berbeda");
    const reader = r.body.getReader(), decoder = new TextDecoder();
    let text = "";
    try {
      while (text.length < (robots ? 15e4 : 15e5)) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      void reader.cancel().catch(() => {
      });
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

// server/market.ts
var dynamic = "force-dynamic";
var out = (payload, status = 200) => Response.json(payload, { status, headers: { "Cache-Control": "no-store, private" } });
var isPolicy = (s) => s.endsWith("/robots.txt");
var file = "staging/market.json";
var dataset = () => read(file, []);
var asMap = (rows) => new Map(rows.map((r) => [r.url, r]));
var all = async () => asMap((await dataset()).value);
var read2 = (row) => row?.data ? JSON.parse(row.data) : null;
function state(rows) {
  const items = new Map(baseline_default.map((x) => [x.url, x]));
  const pending = /* @__PURE__ */ new Set();
  const records = [...rows.values()].filter((x) => !isPolicy(x.url));
  for (const row of records) {
    const value = read2(row);
    if (!value) continue;
    if (indexes.includes(row.url)) {
      for (const url of value) if (productURL(url, row.url) === url) pending.add(url);
    } else if (value.url === row.url) items.set(row.url, value);
  }
  return { items: [...items.values()], pending: [...pending].filter((u) => !items.has(u)).slice(0, 50), issues: records.filter((x) => x.status !== "ok").map((x) => ({ url: x.url, reason: x.status, checked: x.checked })), checked: Math.max(0, ...records.map((x) => x.checked)), scanned: records.filter((x) => x.status === "ok" && !indexes.includes(x.url)).length };
}
async function commit(rows) {
  if (!rows.size) return;
  for (let i = 0; i < 4; i++) {
    const { value, etag } = await dataset();
    const latest = asMap(value);
    for (const [url, entry] of rows) {
      const old = latest.get(url);
      if (!old || old.checked <= entry.checked) latest.set(url, { ...entry, data: entry.data ?? old?.data ?? null });
    }
    if (await write(file, [...latest.values()], etag)) return;
  }
  throw Error("Concurrent cache update");
}
async function refresh(u, rows, manual, updates) {
  const write2 = async (url, checked, status, data) => updates.set(url, { url, checked, status, data: data === void 0 ? null : JSON.stringify(data) });
  const now = Date.now(), last = rows.get(u);
  const ttl = manual ? 9e5 : last?.status === "ok" ? 7 * 864e5 : 36e5;
  if (last && now - last.checked < ttl) return "cache";
  const policy = new URL("/robots.txt", u).href;
  try {
    const old = rows.get(policy);
    let robots = read2(old);
    if (!old || now - old.checked > 864e5 || old.status !== "ok") {
      if (old && old.status !== "ok" && now - old.checked < 9e5) throw Error("Policy");
      try {
        robots = await readPage(policy, true);
        await write2(policy, now, "ok", robots);
      } catch {
        await write2(policy, now, "Batas akses");
        throw Error("Policy");
      }
    }
    if (!permitted(robots, u)) throw Error("Dibatasi robots.txt");
    const html = await readPage(u);
    const isList = indexes.includes(u);
    const value = isList ? discover(html, u) : parseHTML(html, u, new Date(now).toISOString());
    if (!value || Array.isArray(value) && !value.length) throw Error("Data belum terbaca");
    await write2(u, now, "ok", value);
    return "ok";
  } catch (err) {
    const msg = err.message;
    const status = /^(HTTP \d+|Dibatasi robots\.txt|Data belum terbaca|Format berbeda)$/.test(msg) ? msg : msg === "Policy" ? "Aturan akses belum terbaca" : "Koneksi gagal";
    await write2(u, now, status);
    return "failed";
  }
}
async function GET() {
  return out(state(await all()));
}
async function POST(req) {
  if (req.headers.get("origin") !== new URL(req.url).origin || !req.headers.get("content-type")?.includes("application/json")) return out({}, 403);
  const raw = await req.text();
  if (raw.length > 1500) return out({}, 400);
  const { urls, manual } = JSON.parse(raw);
  if (!Array.isArray(urls) || !urls.length || urls.length > 2) return out({}, 400);
  const rows = await all(), catalog = state(rows);
  const allowed = /* @__PURE__ */ new Set([...indexes, ...catalog.items.map((x) => x.url), ...catalog.pending]);
  if (!urls.every((x) => allowed.has(x)) || new Set(urls.map(brand)).size !== urls.length) return out({}, 400);
  const updates = /* @__PURE__ */ new Map();
  const results = await Promise.all(urls.map((u) => refresh(u, rows, manual === true, updates)));
  await commit(updates);
  return out({ data: state(await all()), results });
}
var market_default = dispatch({ GET, POST });
export {
  GET,
  POST,
  market_default as default,
  dynamic
};
