import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import {createHash} from 'node:crypto'

const files=readdirSync('dist',{recursive:true}).filter(file=>/\.(html|js|css|woff2|svg|webp|mp3|webmanifest)$/.test(file) && file!=='sw.js').sort()
const hash=createHash('sha256')
for(const file of files) hash.update(file).update(readFileSync('dist/'+file))
const worker = readFileSync('scripts/worker.js','utf8')
const version=hash.update(worker).digest('hex').slice(0,16)
const urls=files.map(file=>'/'+file.replaceAll('\\','/'))
writeFileSync('dist/sw.js',`const version='littlevoice-${version}'\nconst urls=new Set(${JSON.stringify(urls)})\n`+worker)
console.log(`Offline pack · ${urls.length} files`)
