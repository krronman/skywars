process.chdir(require('node:path').join(__dirname,'../public'))
const fs=require('fs'),vm=require('vm')
vm.runInThisContext(['engine.js','bots.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
let seed=970
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let i=0;i<100;i++){
 lobby(i%4);ui.ready=true;start()
 if(i%2)die(me,true)
 for(let n=0;n<12000&&mode==='play';n++)tick(1/60)
 if(mode!=='end'||alive().length!==1||new Set(order).size!==8)throw Error('Match '+i+' failed at '+time)
}
console.log('100 seeded matches passed')
`)
