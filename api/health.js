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

// src/products.json
var products_default = [{ sku: "TL-26AC", name: "Speedrunner", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 9", info: "ULTIMATE+ Series Motor : AC 7 HP Max Weight : 180 kg Running Belt : 179 x 57 cm Dimension : 224 x 92 x 170 cm Program : One Key Selection Speed : 1.0 - 20 km/h Incline : Automatic 1 - 15 Function : Burning Calories & Train The Heart HyperStop Control Tombol respons cepat untuk menghentikan mesin secara instan saat kondisi darurat. Speed Control Penyesuaian kecepatan instan untuk pengalaman latihan yang lebih presisi. SPEEDRUNNER TL-26 AC" }, { sku: "TL-88AC", name: "Sprintwave", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 10", info: "ULTIMATE+ Series Monitor Features : \u2022 Touch Screen \u2022 Heart Rate, Gradient, Time, Speed, Distance & Calorie SPRINTWAVE TL-88 AC Motor : AC 4 HP peak 7 HP Max Weight : 150 kg Running Belt : 167 x 58 cm Dimension : 208 x 95 x 173 cm Program : P1 - P24 Speed : 1.0 - 22 km/h Incline : Automatic 1 - 22 Function : Burning Calories & Train The Heart Color : Onyx Black Prestige Silver BUTTON TOUCHSCREEN" }, { sku: "TL-33TT", name: "Runvision", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 11", info: "ULTIMATE+ Series Motor : AC 4 HP Max Weight : 150 kg Running Belt : 163 x 53 cm Dimension : 200 x 92 x 159 cm Program : P1 - P24 Speed : 1.0 - 22 km/h Incline : Automatic 1 - 15 Function : Burning Calories, Train The Heart Monitor Features : \u2022 Monitor 6 Inch with Android 15 \u2022 Timer, Distance, Body Fat, Speed & Hand Pulse Sensors RUNVISION TL-33 TT SMART TREADMILL WITH LCD TOUCHSCREEN 6 inch + ANDROID 15" }, { sku: "TL-33AC", name: "Quickmotion", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 12", info: "ULTIMATE+ Series Monitor Features : LCD, Time, Calories, Speed, Distance/pace number, Step & Heart Rate QUICKMOTION TL-33 AC Program : P1 - P24 Running Belt : 163 x 53 cm Max Weight : 150 kg Dimension : 200 x 92 x 159 cm Incline : Automatic 1 - 15 Speed : 1.0 - 20 Km/H Motor : AC 4 HP Function : Burning Calories, Train The Heart Color : Onyx Black Prestige Silver LCD TOUCHSCREEN BEST SELLER COMMERCIAL TREADMILL" }, { sku: "TL-99AC", name: "Swiftrun Pro", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 13", info: "ULTIMATE+ Series Program : P1 - P20 Running Belt : 150 x 52 cm Max Weight : 150 kg Dimension : 180 x 87 x 159 cm Incline : Auto Incline 1-20 Speed : 1.0 - 18 Km/H Motor : AC 4 HP Function : Burning Calories, Train The Heart Monitor Features : \u2022 Touch Screen \u2022 Heart Rate, Time, Speed & Distance SWIFTRUN PRO TL-99 AC COMPATIBLE WITH FITSHOW, KINOMAP & ZWIFT WIRELESS CHARGING SYSTEM LED Speed Indicator Monitor Touchscreen" }, { sku: "TL-55TT", name: "Ultimate Run+", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 14", info: "ULTIMATE+ Series SMART TREADMILL WITH LCD TOUCHSCREEN 16\u201D + ANDROID 11 Program : P1 - P24 Running Belt : 148 x 51 cm Max Weight : 150 kg Dimension : 193 x 86 x 140 cm Fan : 1-2-3 ROM : 32 Gb Incline : Auto Incline 1-18 Speed : 1.0 - 20 km/h Motor : AC 4 HP Function : Burning Calories & Train The Heart Monitor Features : Heart rate, Time, Speed, Distance, Calorie & Pulse ULTIMATE RUN+ TL-55 TT COMPATIBLE WITH FITSHOW" }, { sku: "TL-55AC", name: "Ultimate Run", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 15", info: "ULTIMATE+ Series CLUDCUSHION TECHNOLOGY Program : P1 - P24 Running Belt : 148 x 51 cm Max Weight : 150 kg Dimension : 193 x 86 x 140 cm Fan : 1-2-3 Incline : Auto Incline 1-18 Speed : 1.0 - 20 km/h Motor : AC 4 HP Function : Burning Calories & Train The Heart Monitor Features : Heart rate, Time, Speed, Distance, Calorie & Pulse ULTIMATE RUN TL-55 AC COMPATIBLE WITH FITSHOW BEST BUY COMMERCIAL TREADMILL" }, { sku: "TL-177", name: "Pacepulse", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 16", info: "ULTIMATE+ Series 4IN1 QUAD FUNCTION SYSTEM Treadmill | Massage Belt | Dumbbell Sit Up Assistance MASSAGE + DUMBELL 1kg & 2kg Program : P1 - P24 Running Belt : 148 x 51 cm Max Weight : 150 kg Dimension : 193 x 86 x 148 cm Incline : Auto Incline 1-18 Speed : 1.0 - 18 km/h Motor : DC 4 HP Function : Running, dumbell 1 kg 2 pcs & sit up, Massage Monitor Features : Heart rate, Time, Speed, Distance, Calorie & Pulse PACEPULSE TL-177 COMPATIBLE WITH FITSHOW BEST DURRABILITY HOME TREADMILL" }, { sku: "Winflow Curve", name: "Winflow Curve", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 17", info: "ULTIMATE+ Series WITH ALUMINIUM DECK FOR MORE PROTECTION Max Weight : 180 kg Running Belt : 170 x 48 cm Dimension : 210 x 86 x 151 cm Running Material : ABS Rubber Monitor Features : LCD Screen, Time Calories, Distance & Speed WINFLOW Treadmill Curve ABS Rubber" }, { sku: "Hyperstep", name: "Hyperstep", cat: "Stair Climber", source: "Katalog 2026 \xB7 hal. 18", info: "ULTIMATE+ Series BIG MONITOR Max Weight : 150 kg Dimension : 210 x 86 x 206 cm Break System : Magnet Function : Burning Calories, Tighten Body Muscle Color : Onyx Black Monitor Features : LCD Touch Screen, Timer, Distance, Body Fat, Speed & Hand Pulse Sensor HYPERSTEP Commercial Stair Climber Real Sensation Stair Climber" }, { sku: "TL-146", name: "Trackflick", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 20", info: "ELITE Series Monitor Features : LCD, Timer, Distance, Body Fat, Speed & Hand Pulse Sensor. TRACKFLICK TL-146 Motor : DC 2,5 HP Max Weight : 130 kg Running Belt : 149 x 49 cm Dimension : 210 x 83 x 140 cm Program : P1 - P60 Speed : 1.0 - 20 km/h Incline : Automatic 1 - 18 Function : Burning Calories, Train The Heart Color : Onyx Black Elegant White COMPATIBLE WITH FITSHOW BEST BUY HOME TREADMILL" }, { sku: "TL-188", name: "Paceblazer", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 21", info: "ELITE Series Motor : DC 3 HP Max Weight : 140 kg Running Belt : 142 x 48 cm Dimension : 195 x 80 x 150 cm Program : P1 - P12 Speed : 1.0 - 18 km/h Incline : Automatic 1 - 15 Feature : Burn Calories, Massage, Sit up & Dumble Monitor Features : LCD, Time, Calories, Speed, Distance, Step & Heart Rate PACEBLAZER TL-188" }, { sku: "TL-170", name: "Neorun", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 22", info: "ELITE Series Motor : DC 3 HP Max Weight : 130 kg Running Belt : 142 x 48 cm Dimension : 170 x 76 x 147 cm Program : P1 - P15 Speed : 1.0 - 18 km/h Incline : Auto Incline 1-20 Function : Burning Calories, Train The Heart Monitor Features : LCD, Timer, Distance, Body Fat, Speed, Calories & Hand Pulse Sensor NEORUN TL-170 TOUCH SCREEN MONITOR Walking | Running | Hiking COMPATIBLE WITH FITSHOW, KINOMAP & ZWIFT" }, { sku: "TL-122", name: "Speedshow", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 23", info: "ELITE Series Monitor Features : LCD, Timer, Distance, Body Fat, Speed, Calories & Hand Pulse Sensor SPEEDSHOW TL-122 Motor : DC 3 HP Max Weight : 130 kg Running Belt : 148 x 50 cm Dimension : 188 x 92 x 144 cm Program : P1 - P60 Speed : 1.0 - 20 Km/H Incline : Automatic 1 - 20 Function : Burning Calories, Train The Heart Color : Prestige Silver BEST SELLER HOME TREADMILL" }, { sku: "TL-198", name: "Foldfit", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 24", info: "ELITE Series Motor : DC 4 HP Max Weight : 150 kg Running Belt : 135 x 53 cm Dimension : 177 x 85 x 143 cm Program : P1 - P12 Speed : 1.0 - 22 km/h Incline : Automatic 1 - 20 Function : Running, Burning Calories, Train The Heart. Monitor Features : Heart Rate, Time, Speed Distance, Calories & Pulse FOLDFIT TL-198 COMPATIBLE WITH FITSHOW NEW ARRIVAL HOME TREADMILL" }, { sku: "TL-333", name: "Runfusion", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 25", info: "ELITE Series Monitor Features : LCD, Timer, Distance, Body Fat, Speed, Calories & Hand Pulse Sensor RUNFUSION TL-333 Motor : DC 2,5 HP Max Weight : 130 kg Running Belt : 135 x 45 cm Dimension : 164 x 75 x 139 cm Program : P1 - P12 Speed : 1.0 - 15 km/h Incline : Automatic 1 - 15 Function : Burning Calories, Massage & Train The Heart Color : Onyx Black Elegant White BEST BUY HOME TREADMILL" }, { sku: "TL-66", name: "Runvibes", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 26", info: "ELITE Series Motor : DC 2,5 HP Max Weight : 130 kg Running Belt : 128 x 47 cm Dimension : 158 x 75 x 131 cm Program : P1 - P24 Speed : 1.0 - 16 km/h Incline : Automatic 1 - 18 Function : Burning Calories, Massage & Train The Heart Color : Onyx Black Elegant White Monitor Features : LED, Time, Calories, Speed, Distance, Step & Heart Rate RUNVIBES TL-66 COMPATIBLE WITH FITSHOW" }, { sku: "TL-680", name: "Trackwave", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 27", info: "ELITE Series Motor : DC 2 HP Max Weight : 120 kg Running Belt : 135 x 48 cm Dimension : 195 x 80 x 150 cm Program : P1 - P12 Speed : 1.0 - 18 km/h Incline : Automatic 1 - 15 Feature : Burn Calories, Massage, Sit up & Dumble Monitor Features : LCD, Time, Calories, Speed, Distance, Step & Heart Rate TRACKWAVE TL-680" }, { sku: "TL-633", name: "Turbotrack Elite", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 28", info: "ELITE Series Motor : DC 2 HP Max Weight : 120 kg Running Belt : 118 x 42 cm Dimension : 140 x 64 x 127 cm Program : P1 - P12 Speed : 1.0 - 14 km/h Incline : Auto Incline 1-12 Function : Burning Calories, Train The Heart, Massage, Sit Up & Dumble Monitor Features : Time, Speed, Distance, Calories TURBOTRACK ELITE TL-633 COMPATIBLE WITH FITSHOW BEST BUY HOME TREADMILL" }, { sku: "TL-130", name: "Runcraze", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 29", info: "ELITE Series Motor : DC 2 HP Max Weight : 120 kg Running Belt : 129 x 45 cm Dimension : 166 x 70 x 126 cm Program : P1 - P8 Speed : 1.0 - 14 km/h Incline : 3 Levels Manual Incline Function : Burning Calories, Massage & Train The Heart Monitor Features : LED, Time, Calories, Speed, Distance, Step & Heart Rate RUNCRAZE TL-130" }, { sku: "TL-777", name: "Runfold", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 30", info: "ELITE Series Monitor Features : Heart Rate, Time, Speed, Calories & Distance RUNFOLD TL-777 Motor : DC 2 HP Max Weight : 120 kg Running Belt : 128 x 42 cm Dimension : 155 x 68 x 127 cm Speed : 1.0 - 14 km/h Incline : Automatic 1 - 15 Function : Burning Calories, Train The Heart Color : Onyx Black Elegant White COMPATIBLE WITH FITSHOW" }, { sku: "TL-299", name: "Runstream", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 32", info: "PRO Series Motor : DC 2 HP Max Weight : 120 kg Running Belt : 122 x 43 cm Dimension : 143 x 66 x 140 cm Program : P1 - P12 + Body Fat Speed : 0.8 - 12 km/h Incline : 3 Levels Manual Incline Function : Burning Calories, Train The Heart, Massage & Sit Up Monitor Features : Time, Speed, Distance, Caloriest, Bluetooth Music, USB Type C & Speaker RUNSTREAM TL-299 COMPATIBLE WITH FITSHOW, KINOMAP & ZWIFT" }, { sku: "TL-625", name: "Turbotrack", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 33", info: "PRO Series Motor : DC 2 HP Max Weight : 120 kg Running Belt : 124 x 42 cm Dimension : 143 x 74 x 131 cm Program : P1 - P12 Speed : 1.0 - 14 km/h Incline : 3 Levels Manual Incline Function : Burning Calories, Train The Heart, Massage, Sit Up & Dumble Monitor Features : LCD, Timer, Distance, Body Fat, Speed, Calories & Hand Pulse Sensor TURBOTRACK TL-625 BEST SELLER HOME TREADMILL" }, { sku: "TL-246", name: "Powerun", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 34", info: "PRO Series Motor : DC 1,5 HP Max Weight : 110 kg Running Belt : 115 x 40 cm Dimension : 136 x 61 x 116 cm Program : P1 - P12 Speed : 1.0 - 12 km/h Incline : 3 Levels Manual Incline Function : Burning Calories, Train The Heart, Massage & Sit Up Monitor Features : LED, Time, Calories, Speed, Distance, Step & Heart Rate POWERUN TL-246" }, { sku: "TL-266", name: "Nexrun", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 35", info: "PRO Series Motor : DC 1,5 HP Max Weight : 100 kg Running Belt : 112 x 40 cm Dimension : 135 x 62 x 104 cm NW / GW : 34 / 43 kg Speed : 1.0 - 14 km/h Incline : Manual Incline Function : Burning Calories, Train The Heart, Massage Monitor Features : LCD, Timer, Distance, Body Fat, Speed, Calories, Hand Pulse Sensor, USB Type C, Mp3 & Speaker. NEXRUN TL-266 COMPATIBLE WITH FITSHOW" }, { sku: "TL-607", name: "Speedrush", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 36", info: "PRO Series Motor : DC 1,5 HP Max Weight : 110 kg Running Belt : 108 x 39 cm Dimension : 124 x 64 x 126 cm Program : P1 - P12 Speed : 1.0 - 12,8 km/h Incline : 3 Levels Manual Incline Function : Burning Calories, Train The Heart, Massage, Sit Up & Dumble Monitor Features : LCD, Timer, Distance, Speed & Calories SPEEDRUSH TL-607 BEST BUY HOME TREADMILL" }, { sku: "TL-004", name: "Stepmotion", cat: "Treadmill", source: "Katalog 2026 \xB7 hal. 37", info: "PRO Series Max Weight : 100 kg Running Belt : 120 x 34 cm Dimension : 136 x 63 x 145 cm Incline : Manual Feature : Walking, Jogging, Running, Stepper, Massage, Twister Monitor Features : LCD, Timer, Distance, Speed & Hand Pulse STEPMOTION TL-004" }, { sku: "TL-555", name: "Flowmotion", cat: "Walking pad / treadmill", source: "Katalog 2026 \xB7 hal. 38", info: "ULTIMATE Series Hiking Mode Running Mode Walking Mode Motor : DC 2 HP Max Weight : 120 kg Running Belt : 110 x 43 cm Dimension : 137 x 76 x 109 cm NW / GW : 32,5 / 38,5 Kg Program : P1 - P15 Speed : 0,8 - 14 km/h Incline : Automatic 1 - 12 Function : Burning Calories, Train The Heart Monitor Features : Time, Speed, Distance, Calories, Step & Mode Program, Bluetooth. FLOWMOTION TL-555 COMPATIBLE WITH FITSHOW Walking | Running | Hiking BEST SELLER WALKING PAD" }, { sku: "TL-220", name: "Fitwalker", cat: "Walking pad / treadmill", source: "Katalog 2026 \xB7 hal. 39", info: "PRO Series Monitor Features : Time, Speed, Distance & Step FITWALKER TL-220 Motor : DC 1,5 HP Max Weight : 100 kg Running Belt : 111 x 40 cm Dimension : 131 x 59 x 114 cm NW / GW : 25 / 28.5 kg Speed : 1.0 - 10 km/h Incline : Manual Incline Function : Burning Calories, Train The Heart MAGNETIC REMOTE SYSTEM COMPATIBLE WITH FITSHOW Walking | Running | Hiking Scarlet Red Elysian Green Classy Blue" }, { sku: "TL-212", name: "Flowstep", cat: "Walking pad / treadmill", source: "Katalog 2026 \xB7 hal. 40-41", info: "FLOWSTEP TL-212 Monitor Features : Time, Speed & Distance Motor : DC 1,5 HP Max Weight : 110 kg Running Belt : 107 x 37 cm Dimension : 122 x 55 x 115 cm NW / GW : 24 / 27 kg Speed Running : 1.0 - 12 km/h Speed Massage : P1 - P5 Function : Burning Calories, Train The Heart INTEGRATED REMOTE SYSTEM PRO Series DESIGNED WITH MASSAGE POINTS FOR REFLEXOLOGY AND EXTRA COMFORT" }, { sku: "TL-336", name: "Flowpad", cat: "Walking pad", source: "Katalog 2026 \xB7 hal. 42", info: "PRO Series INCLINE MODE RUNNING & WALKING MODE Motor : DC 1 HP Max Weight : 90 kg Running Belt : 95 x 40 cm Dimension : 110 x 54 x 94 cm NW / GW : 19 / 22 kg Incline : Manual Incline Speed : 1.0 - 10 Km/H Function : Burning Calories, Train The Heart Monitor Features : Time, Speed, Distance, Calories FLOWPAD TL-336 2IN1 DUAL FUNCTION SYSTEM Compact Walking Pad MAGNETIC REMOTE SYSTEM" }, { sku: "HG-088", name: "Multi Power Rack", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 44-45", info: "Dimension : 200 x 202 x 220 cm Weight Stack : 75 Kg x 2 Color : Black & Red MULTI POWER RACK HG-088 Home Gym BEST CHOICE HOMEGYM ULTIMATE+ Series DIPS PULL UP CABLE CHEST FLY BICEP TRICEP LEG PRESS PULL DOWN SQUAT DOUBLE PULL ROPE INCLINE BAR PRESS CHIN UP FLAT BAR PRESS FUNCTIONAL TRAINER - POWER RACK - SMITH MACHINE PLUS OVER 30 ADDITIONAL FUNCTIONS ALL IN ONE MACHINE DECLINE BAR PRESS SMITH SOULDER" }, { sku: "HG-026", name: "Power Rack", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 46", info: "ULTIMATE+ Series Dimension : 205 x 228 x 210 cm Weight Stack : 75 kg x 2 = 150 kg Weight Stack Material : Steel / PVC Function : \u2022 Smith machine \u2022 Chin up \u2022 Sit Up Cables Cross over \u2022 Lat pull down POWER RACK HG-026 Home Gym \u2022 Rowing Machine \u2022 Bicep \u2022 Tricep \u2022 Leg Press BEST BUY HOMEGYM" }, { sku: "HG-099", name: "Multi Gym", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 47", info: "ULTIMATE+ Series Dimension : 210 x 170 x 225 cm Weight Stack : 150 kg Function : \u2022 High Pulling \u2022 low Puling \u2022 Chest Fly \u2022 Preacer Squat Color : Black & Red MULTI GYM HG-099 Home Gym \u2022 Abdominal \u2022 Butterfly \u2022 Chest Press \u2022 Squat \u2022 Rowing \u2022 Leg Press" }, { sku: "HG-077", name: "Force Master", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 48-49", info: "Dimension : 157 x 230 x 206 cm Plate Weight : 75 kg (15pcs) Tube Thickness : 40 : 80 mm FORCE MASTER HG-077 Home Gym DIPS BICEP CURL PULL DOWN CHIN UP LEG EXTENSION CABLE CRUNCH SIT UP CHEST PRESS TRICEP PUSHDOWN SPEED BALL BOXING DRILL BOXING BUTTERFLY FUNCTION ELITE Series PLUS OVER 30 ADDITIONAL FUNCTIONS" }, { sku: "HG-011", name: "Prime Strength", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 50-51", info: "Dimension : 201 x 150 x 215 cm Weight Stack : 75 kg Frame Tube Size : 40 : 80 mm PRIME STRENGTH HG-011 Home Gym BEST SELLER HOMEGYM ELITE Series LAT PULLDOWN CABLE BICEP CURL SIDE LATERAL RAISE LEG EXTENSION SEATED CABLE CRUNCH CABLE GLUTE KICKBACK STANDING LEG CURL SEATED CABLE ROW LEG PRESS CHEST PRESS REVERSE FLY PEC FLY FUNCTION PLUS OVER 30 ADDITIONAL FUNCTIONS" }, { sku: "HG-055", name: "Maxforce Trainer", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 52", info: "ELITE Series Dimension : 195 x 263 x 232 cm Weight Stack : 75 kg Function : \u2022 Triceps Pushdown \u2022 Lat Pulldown \u2022 Leg Extention \u2022 Butterfly \u2022 Standing Leg Curl \u2022 Vertical Chest MAXFORCE TRAINER HG-055 Home Gym \u2022 Press & AB Crunch \u2022 Bicep Curl \u2022 Pull up \u2022 Chin up \u2022 Squat \u2022 Rowing" }, { sku: "HG-006", name: "Stronghold Pro", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 53", info: "PRO Series Dimension : 173 x 170 x 213 cm Weight Stack : 75 Kg Function : \u2022 Triceps Pushdown \u2022 Lat Pulldown \u2022 Leg Extention \u2022 Butterfly \u2022 Standing Leg Curl \u2022 Vertical Chest Press Color : Onyx Black STRONGHOLD PRO HG-006 Home Gym \u2022 AB Crunch \u2022 Bicep Curl \u2022 Pec Fly \u2022 Rowing \u2022 Cable Crossover" }, { sku: "HG-009", name: "Coremax Active", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 54", info: "PRO Series Dimension : 165 x 100 x 208 cm Weight Stack : 75 kg Function : \u2022 Katrol \u2022 Butterfly \u2022 Chess Press Color : Onyx Black COREMAX ACTIVE HG-009 Home Gym \u2022 Rowing \u2022 Bicep Exercise \u2022 Leg Curl BEST BUY HOMEGYM" }, { sku: "B-1500", name: "Adjust Bench", cat: "Home Gym", source: "Katalog 2026 \xB7 hal. 55", info: "PRO Series Dimension : 160 x 41x 130 cm Bench setting : Incline Bench, Flat Bench, Decline Bench. Function : Sit Up Material : Rubber, Iron & Foam POWER RACK B-1500 ADJUST BENCH Home Gym" }, { sku: "Dumbbell + Rack 22,5\u201340 kg", name: "Dumbbell + Rack 22,5\u201340 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 56", info: "183 x 58 x 88 cm, iron & rubber" }, { sku: "Dumbbell + Rack 2,5\u201320 kg", name: "Dumbbell + Rack 2,5\u201320 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 56", info: "183 x 58 x 88 cm, iron & rubber" }, { sku: "Dumbbell + Rack Hexagonal 1\u201310 kg", name: "Dumbbell + Rack Hexagonal 1\u201310 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 57", info: "Lihat gambar untuk pilihan ukuran" }, { sku: "Stick EZ", name: "Stick EZ", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 57", info: "Lihat gambar untuk pilihan ukuran" }, { sku: "Stick Olimpia", name: "Stick Olimpia", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 57", info: "Lihat gambar untuk pilihan ukuran" }, { sku: "Stick Dumbbell", name: "Stick Dumbbell", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 57", info: "Lihat gambar untuk pilihan ukuran" }, { sku: "Dumbbell Set Chrome 50 kg", name: "Dumbbell Set Chrome 50 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 58-59", info: "50 kg Plat 0,5 kg : 6 pcs Plat 1,25 kg : 6 pcs Plat 2,5 kg : 4 pcs Plat 5,0 kg : 4 pcs Stick : 2 pcs Stick Connection : 1 pcs Spin Lock : 6 pcs Long Stick : 2 pcs Dumbbell Series" }, { sku: "Dumbbell Set Chrome 30 kg", name: "Dumbbell Set Chrome 30 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 58-59", info: "30 kg Plat 0,5 kg : 4 pcs Plat 1,25 kg : 4 pcs Plat 2,5 kg : 8 pcs Stick : 2 pcs Stick Connection : 1 pcs Spin Lock : 4 pcs Dumbbell Series" }, { sku: "Dumbbell Set Chrome 20 kg", name: "Dumbbell Set Chrome 20 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 58-59", info: "20 kg Plat 0,5 kg : 4 pcs Plat 1,25 kg : 4 pcs Plat 2,5 kg : 4 pcs Stick : 2 pcs Stick Connection : 1 pcs Spin Lock : 4 pcs Dumbbell Series" }, { sku: "Dumbbell Set PVC 10 kg", name: "Dumbbell Set PVC 10 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 60-61", info: "Connection stick. Cek komposisi pelat pada gambar." }, { sku: "Dumbbell Set PVC 20 kg", name: "Dumbbell Set PVC 20 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 60-61", info: "Connection stick. Cek komposisi pelat pada gambar." }, { sku: "Dumbbell Set PVC 30 kg", name: "Dumbbell Set PVC 30 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 60-61", info: "Connection stick. Cek komposisi pelat pada gambar." }, { sku: "Dumbbell Set PVC 40 kg", name: "Dumbbell Set PVC 40 kg", cat: "Dumbbell", source: "Katalog 2026 \xB7 hal. 60-61", info: "Connection stick. Cek komposisi pelat pada gambar." }, { sku: "Poweride", name: "Poweride", cat: "Bike", source: "Katalog 2026 \xB7 hal. 63", info: "ULTIMATE+ Series Max Weight : 150 kg Dimension : 118 x 63 x 148 cm Brake System : Magnet Drive System : Fan Belt Monitor : LCD Screen, Timer, Distance, Body Fat, Speed & Hand Pulse Sensor Function : Burning calories, Train the heart & Tighten body muscles POWERIDE Commercial Magnetic Bike Targeted Muscle Grup BEST SELLER COMMERCIAL BIKE" }, { sku: "Elliptiride", name: "Elliptiride", cat: "Bike", source: "Katalog 2026 \xB7 hal. 64", info: "ULTIMATE+ Series Max Weight : 150 kg Dimension : 184 x 76 x 163 cm Brake System : Magnet Drive System : Fan Belt Monitor : LCD Screen, Timer, Distance, Calories, Speed & Hand Pulse Sensor Function : Burning calories, Train the heart & Tighten body muscles ELLIPTIRIDE Commercial Eleptical Bike Targeted Muscle Grup" }, { sku: "Pulseride", name: "Pulseride", cat: "Bike", source: "Katalog 2026 \xB7 hal. 65", info: "ULTIMATE+ Series Targeted Muscle Grup Max Weight : 150 kg Dimension : 158 x 66 x 141 cm Brake System : Magnet Drive System : Fan Belt Monitor : LCD Screen, Timer, Distance, Body Fat, Speed & Hand Pulse Sensor Function : Burning calories, Train the heart & Tighten body muscles PULSERIDE Commercial Recumbent Bike" }, { sku: "Cyclerush", name: "Cyclerush", cat: "Bike", source: "Katalog 2026 \xB7 hal. 66", info: "ULTIMATE+ Series Targeted Muscle Grup Max Weight : 125 kg Dimension : 127 x 64 x 124 cm Transmission : Belt System Handle : Dipping Handle Bar Monitor : Shuttle Flying, (Speed, Calories Distance & App) (Phone Holder) Function : Burning calories, Train the heart & Tighten body muscles CYCLERUSH Spin Bike Race" }, { sku: "TL-8300", name: "Cyclelogic", cat: "Bike", source: "Katalog 2026 \xB7 hal. 68", info: "ULTIMATE Series Targeted Muscle Grup Flywheel : 13 kg Max Weight : 130 kg Dimension : 104 x 54 x 122 cm Monitor : LCD Screen, Timer, Calories Distance, Speed & Hand Pulse Sensor, ODO. Function : Reduce and control weight, increse body fitness and stamina Color : Scarlet Red Aqua Orange Majestic Yellow CYCLELOGIC TL-8300" }, { sku: "TL-366E", name: "Motivaride", cat: "Bike", source: "Katalog 2026 \xB7 hal. 69", info: "ULTIMATE Series NW/GW : 31 kg/35 kg Max Weight : 130 kg Dimension : 115 x 63 x 155 cm Control Tension : 8 Level Monitor : Time, Speed, Distance, Calori, Pulse, ODO Function : Training Breathing, Lower Cholesterol, Strengthens Bones & Joints MOTIVARIDE TL-366E Targeted Muscle Grup BEST SELLER HOME BIKE" }, { sku: "TL-368R", name: "Axionmove", cat: "Bike", source: "Katalog 2026 \xB7 hal. 70", info: "ULTIMATE Series Targeted Muscle Grup NW/GW : 27 kg/30 kg Max Weight : 130 kg Dimension : 138 x 67 x 118 cm Control Tension : 8 Level Monitor : Time, Speed, Distance, Calori, Pulse, ODO Function : Training Breathing, Lower Cholesterol, Strengthens Bones & Joints AXIONMOVE TL-368R" }, { sku: "TL-360B", name: "Cyclift", cat: "Bike", source: "Katalog 2026 \xB7 hal. 71", info: "ULTIMATE Series NW/GW : 23 kg/25 kg Max Weight : 130 kg Dimension : 87 x 49 x 135 cm Control Tension : 8 Level Monitor : Time, SPeed, Distance, Calori, Pulse, ODO Function : Training Breathing, Lower Cholesterol, Strengthens Bones & Joints CYCLIFT TL-360B Targeted Muscle Grup" }, { sku: "TL-960", name: "Cyclepulse", cat: "Bike", source: "Katalog 2026 \xB7 hal. 72", info: "ULTIMATE Series Flywheel : 6 kg Max Weight : 110 kg Dimension : 108 x 49 x 128 cm Monitor : LCD Screen, Timer, Calories Distance, Speed & Hand Pulse Sensor, ODO. Function : Reduce and Control Weight, Increse Body Fitness and Stamina Color : Scarlet Red Majestic Yellow CYCLEPULSE TL-960 BEST BUY HOME BIKE Targeted Muscle Grup" }, { sku: "TL-925", name: "Gearflash", cat: "Bike", source: "Katalog 2026 \xB7 hal. 73", info: "Max Weight : 100 kg Dimension : 80 x 53 x 113 cm Frame : Iron Pipe Monitor : LCD LED Function : Training Breathing, Lowers cholesterol, Strengthens bones and joints Color : Onyx Black Grand Orange" }, { sku: "TL-8200", name: "Stair Climber", cat: "Stair Climber", source: "Katalog 2026 \xB7 hal. 73", info: "Max Weight : 100 kg Dimension : 87 x 49 x 129 cm Material : Iron, Rubber & PP Function : Training Breathing, Lowers cholesterol, Strengthens bones and joints Color : Scarlet Red Grand Orange Classy Blue" }, { sku: "TB-907", name: "Electric Trainer", cat: "Therapy", source: "Katalog 2026 \xB7 hal. 75", info: "Dimension: 54 x 41 x 109 cm" }, { sku: "TB-906", name: "Electric Mini Bike", cat: "Therapy", source: "Katalog 2026 \xB7 hal. 75", info: "Dimension: 41 x 19 x 33 cm" }, { sku: "Stepnova", name: "Stepnova", cat: "Therapy", source: "Katalog 2026 \xB7 hal. 75", info: "Dimension: 51 x 33.5 x 26 cm" }, { sku: "TB-901", name: "Mini Cycle", cat: "Therapy", source: "Katalog 2026 \xB7 hal. 75", info: "Dimension: 53 x 37 x 30 cm" }, { sku: "TB-903", name: "Manual Trainer", cat: "Therapy", source: "Katalog 2026 \xB7 hal. 75", info: "Dimension: 53 x 44 x 100 cm" }, { sku: "House Ride Machine", name: "House Ride Machine", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 77", info: "Dimension: 85 x 65 x 115 cm" }, { sku: "Air Walker", name: "Air Walker", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 77", info: "Dimension: 90 x 35 x 130 cm" }, { sku: "Upright Exercise Machine", name: "Upright Exercise Machine", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 77", info: "Dimension: 85 x 65 x 115 cm" }, { sku: "Rowing Machine", name: "Rowing Machine", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 77", info: "Dimension: 120 x 90 x 70 cm" }, { sku: "Double Sit Up Machine", name: "Double Sit Up Machine", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 77", info: "Dimension: 160 x 125 x 85 cm" }, { sku: "Eleptical Machine", name: "Eleptical Machine", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 77", info: "Dimension: 85 x 65 x 115 cm" }, { sku: "Back Massager", name: "Back Massager", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 120 x 100 x 150 cm" }, { sku: "Three Position Waist Twister", name: "Three Position Waist Twister", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 90 x 35 x 130 cm" }, { sku: "Rotor 2 Circle", name: "Rotor 2 Circle", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 100 x 55 x 180 cm" }, { sku: "Chest Press 2 Set", name: "Chest Press 2 Set", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 180 x 70 x 200 cm" }, { sku: "Double Leg Pree", name: "Double Leg Pree", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 180 x 40 x 170 cm" }, { sku: "Warming Arm 4 Circle", name: "Warming Arm 4 Circle", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 115 x 100 x 140 cm" }, { sku: "Lay Pull Down 2 Set", name: "Lay Pull Down 2 Set", cat: "Outdoor", source: "Katalog 2026 \xB7 hal. 78", info: "Dimension: 210 x 70 x 200 cm" }, { sku: "TL-805", name: "Selvdevense Hiking Treadmill", cat: "Treadmill", source: "K15420", info: "Lembar produk 12 Des 2026. Auto incline 0\u201342%, kecepatan 1\u201316 km/jam, P1\u2013P15, belt 120 \xD7 42 cm, Bluetooth untuk app dan musik, touch, hand pulse. Tahan klaim daya motor (1,75 HP vs tulisan label 2,5 HP), dimensi terbuka, kapasitas, nama peredam dan merek aplikasi sampai diverifikasi. Jangan gabungkan batas maksimal speed dan incline. Lihat register." }, { sku: "TL-580", name: "Skiing Machine", cat: "Skiing", source: "Konfirmasi Bri", info: "Skiing Machine untuk latihan hybrid. Kategori Commercial Gym di Total Fitness Jateng. Jangan gunakan angka resistansi, fitur monitor atau klaim resmi HYROX sebelum lembar spesifikasi dikonfirmasi." }, { sku: "TL-588", name: "Rowing Machine", cat: "Rowing", source: "Konfirmasi Bri", info: "Konfirmasi Bri untuk Januari 2027. Beda dari outdoor halaman 77. Belum ada lembar spek tervalidasi. Jangan klaim resistansi, metrik atau sertifikasi lomba." }, { sku: "TL-988", name: "Working Bike Ade Rai Series", cat: "Bike", source: "Brief", info: "Brief sebelumnya. Sepeda kerja dengan meja, dudukan dan resistansi yang bisa diatur. Verifikasi fitur, angka dan atribusi di materi resmi terbaru sebelum tayang." }];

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
var kinds = { run: "Treadmill", pad: "Walking / running pad", curve: "Curved", hike: "Hiking" };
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
var local = (p, kind) => parseSpec(p.name + " " + p.info, kind, true);
var rupiah = (v) => v ? "Rp" + v.toLocaleString("id-ID") : "\u2014";
function grade(a, b) {
  const parts = [];
  function pair(key, weight, l, r, value) {
    if (l && r) parts.push({ key, weight, ratio: value ?? Number(l === r), mine: l, theirs: r });
  }
  function range(key, weight, l, r, span, u) {
    if (l && r) pair(key, weight, l + u, r + u, Math.max(0, 1 - Math.abs(l - r) / span));
  }
  const same = a.kind === b.kind;
  pair("Jenis", 25, kinds[a.kind], kinds[b.kind], same ? 1 : 0.22);
  pair("Motor", 12, a.motor, b.motor);
  range("Daya", 7, a.hp, b.hp, 3, " HP");
  range("Kecepatan", 12, a.speed, b.speed, 12, " km/jam");
  range("Panjang area", 11, a.length, b.length, 55, " cm");
  range("Lebar area", 11, a.width, b.width, 22, " cm");
  range("Kapasitas", 10, a.load, b.load, 100, " kg");
  pair("Tanjakan", 9, a.incline, b.incline);
  if (a.unit === b.unit && a.unit !== "tanpa satuan") range("Incline", 10, a.rise, b.rise, a.unit === "%" ? 35 : 25, " " + a.unit);
  if (a.price && b.price) pair("Harga", 8, rupiah(a.price), rupiah(b.price), Math.min(a.price, b.price) / Math.max(a.price, b.price));
  const overlap = a.signals.filter((x) => b.signals.includes(x));
  const comparable = parts.length - 1;
  const total = parts.reduce((sum, r) => sum + r.weight, 0);
  const base = parts.reduce((sum, r) => sum + r.weight * r.ratio, 0) / total;
  const available = [a.motor, a.hp, a.length, a.width, a.load, a.speed, a.incline, a.unit && a.unit !== "tanpa satuan" ? a.rise : void 0, a.price].filter(Boolean).length;
  const coverage = comparable / Math.max(available, 1);
  const score = comparable === 0 ? 0 : Math.min(100, Math.round(base * (0.7 + 0.3 * Math.min(comparable / 5, 1)) * (0.8 + 0.2 * coverage) * 97 + Math.min(3, overlap.length)));
  const direct = same && comparable >= 4 && coverage >= 0.7 && score >= 80 && !(a.motor && b.motor && a.motor !== b.motor);
  const type = direct ? "Kandidat langsung" : !same ? "Lintas jenis" : comparable < 3 ? "Data terbatas" : "Produk serupa";
  return { parts, overlap, score, comparable, direct, type, same };
}
function ranking(a, items) {
  return items.filter((b) => b.spec.kind === "curve" === (a.kind === "curve") && (a.kind !== "hike" || b.spec.incline === "Auto" || b.spec.kind === "hike")).map((item) => ({ item, ...grade(a, item.spec) })).sort((x, y) => Number(y.direct) - Number(x.direct) || y.score - x.score || x.item.name.localeCompare(y.item.name));
}

// server/health.ts
var health_default = dispatch({ async GET() {
  await read("staging/healthcheck.json", null);
  const demo = local(products_default.find((x) => x.sku === "TL-146"), "run");
  return reply({ application: "Content Studio", environment: process.env.VERCEL_ENV || "local", storage: "ready", catalog: products_default.length, competitors: baseline_default.length, matching: ranking(demo, baseline_default).length > 0 });
} });
export {
  health_default as default
};
