import assert from 'node:assert/strict'
import {key,seed} from '../src/model'
import {inventory,review,archived,parseDelimited,readRows,upsert,csv,bytes,maxBytes} from '../src/adminData'
import {validate,backup,previewBackup,restore} from '../src/adminBackup'
import {lookup} from '../src/analysis'
const d=structuredClone(seed)
const first=inventory(d).find(p=>p.sku==='TL-146')!
const template='SKU;Nama;Kategori;Spesifikasi;Sumber\r\n'
const input=readRows(parseDelimited(template+'TL146;Tes;Lari;"satu; dua";Tes\nABC-1;Baru;Kardio;Tinggi;\nABC1;Konflik;Kardio;Tinggi;\nAB-20;Produk;Kardio;Berat;\n;Hilang;Jenis;Detail;'), 'uji.csv')
const rows=review(input,d)
assert.deepEqual(rows.map(r=>r.action),['Perbarui','Periksa','Periksa','Baru','Periksa'])
assert.equal(rows[0].p.sku,'TL-146')
assert.equal(rows[0].p.info,'satu; dua')
assert.equal(rows[3].p.source,'uji.csv')
assert.equal(first.sku,'TL-146')
assert.equal(inventory(d).length,86)
d.products=upsert(d,[rows[0].p,rows[3].p])
assert.equal(inventory(d).length,87)
assert.equal(lookup(inventory(d),'AB-20')[0].p.name,'Produk')
d.archivedSkus=[key(first.sku)]
assert.equal(review([first],d)[0].action,'Periksa')
assert.equal(inventory(d).filter(p=>!archived(d,p)).length,86)
assert.equal(d.cards.length,seed.cards.length)
assert.deepEqual(readRows(parseDelimited(csv(d.products)),'test'),d.products)
assert.throws(()=>readRows([['SKU','Nama']],'')); assert.throws(()=>validate({}))
assert.throws(()=>validate({...d,cards:[{id:'x'}]}))
assert.throws(()=>validate({...d,research:[{...d.research[0],url:'javascript:void(0)'}]}))
assert.throws(()=>validate({...d,products:[first,first]}))
assert.throws(()=>validate({...d,brand:'x'.repeat(maxBytes)}))
assert.ok(bytes(d)<maxBytes)
async function run(){
 const data=await restore(await previewBackup(new File([await backup(d)],'tf.json')))
 assert.deepEqual(data,validate(d))
 assert.equal(validate(seed).cards.length,seed.cards.length)
 console.log('Admin checks passed: imports, duplicates, archive, search, size, backup and restore')
}
run().catch(e=>{console.error(e); process.exitCode=1})
