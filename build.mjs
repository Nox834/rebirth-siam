// Only these public files are served. Source, DB migrations and secrets stay outside.
import {readFileSync, readdirSync, writeFileSync, mkdirSync} from 'node:fs'
import {extname} from 'node:path'
const mime={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.ttf':'font/ttf','.svg':'image/svg+xml'}
const assets={}
function include(path,file){
  assets[path]=[mime[extname(file)]||'text/plain; charset=utf-8',readFileSync(file,'base64')]
}
for(const dir of ['','art/']){
  for(const name of readdirSync('docs/'+dir,{withFileTypes:true})){
    if(name.isFile()&&!name.name.startsWith('.'))include('/'+dir+name.name,'docs/'+dir+name.name)
  }
}
include('/admin','admin/index.html')
include('/report.js','admin/report.js')
include('/fflate.js','admin/vendor/index.js')
include('/fflate-license','admin/vendor/LICENSE')
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+'\n'+readFileSync('admin/worker.mjs','utf8'))
