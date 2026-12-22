import {build} from 'esbuild'
import fs from 'node:fs/promises'
if(process.env.VERCEL_ENV==='production')throw Error('Use a protected preview deployment for this staging workspace.')
if(process.env.VERCEL_PROJECT_ID && process.env.VERCEL_PROJECT_ID!=='prj_4SEhBjTgA91RiHKXr13rLfO1B1Pd') throw Error('Use the existing staging project.')
if(process.env.VERCEL_GIT_PROVIDER && process.env.VERCEL_GIT_COMMIT_REF && process.env.VERCEL_GIT_COMMIT_REF!=='staging')throw Error('This workspace builds the staging branch only.')
const shared={bundle:true,logLevel:'info',jsx:'automatic',target:'es2022',legalComments:'none'}
await fs.rm('dist',{recursive:true,force:true})
await fs.cp('public','dist',{recursive:true})
const output=await build({...shared,entryPoints:['src/entry.tsx'],outdir:'dist',format:'esm',minify:true,entryNames:'studio-[hash]',metafile:true})
const js=Object.keys(output.metafile.outputs).find(key=>key.endsWith('.js')).slice(5)
await fs.copyFile('src/globals.css','dist/studio.css')
await fs.writeFile('dist/index.html',(await fs.readFile('src/index.html','utf8')).replace('__BUNDLE__',js))
await build({...shared,entryPoints:['server/data.ts','server/cover.ts','server/sources.ts','server/market.ts','server/health.ts'],platform:'node',format:'esm',outdir:'api',external:['@vercel/blob']})
