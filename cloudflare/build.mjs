import {build} from 'esbuild'
import fs from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
if(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH!=='cloudflare-pages')throw Error('Only cloudflare-pages is a staging branch for Pages.')
const config={bundle:true,format:'esm',target:'es2022',legalComments:'none',minify:true,write:false}
const client=(await build({...config,entryPoints:['src/entry.tsx'],jsx:'automatic',platform:'browser'})).outputFiles[0].text
const filename='studio-'+createHash('sha256').update(client).digest('hex').slice(0,12)+'.js'
const files={
  '/admin-pdf.mjs':['application/javascript; charset=utf-8',await fs.readFile('node_modules/pdfjs-dist/build/pdf.min.mjs','utf8')],
  '/admin-pdf-worker.mjs':['application/javascript; charset=utf-8',await fs.readFile('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','utf8')],
  ['/'+filename]:['application/javascript; charset=utf-8',client],
  '/index.html':['text/html; charset=utf-8',(await fs.readFile('src/index.html','utf8')).replace('__BUNDLE__',filename)],
  '/studio.css':['text/css; charset=utf-8',await fs.readFile('src/globals.css','utf8')+await fs.readFile('src/admin.css','utf8')],
  '/favicon.svg':['image/svg+xml',await fs.readFile('public/favicon.svg','utf8')],
  '/shots.webp':['image/webp',await fs.readFile('public/shots.webp','base64')],
  '/geist.woff2':['font/woff2',await fs.readFile('public/geist.woff2','base64')]
}
// Protect the catalog and JS as well as the API. No private files in static fallback.
const worker=(await build({...config,entryPoints:['cloudflare/worker.ts'],platform:'browser',define:{STUDIO_FILES:JSON.stringify(files)}})).outputFiles[0].contents
await fs.rm('pages-dist',{recursive:true,force:true})
await fs.mkdir('pages-dist')
await fs.writeFile('pages-dist/_worker.js',worker)
await fs.writeFile('pages-dist/404.html','Staging unavailable.')
console.log('Cloudflare Pages staging ready:',worker.length,'bytes;',gzipSync(worker).length,'gzip')
