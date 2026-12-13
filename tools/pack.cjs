process.chdir(require('node:path').join(__dirname,'../public'))
const fs=require('fs'),read=file=>fs.readFileSync(file,'utf8')
const inline=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file).replace(/'(assets\/[^']+\.png)'/g,(_,png)=>"'data:image/png;base64,"+fs.readFileSync(png).toString('base64')+"'")+'\n</script>')
fs.writeFileSync('../SkyWars.html','<!doctype html>\n<!--\n'+read('PixelFX-LICENSE')+'\n'+read('NOTICE.md')+'\n-->\n'+inline.slice(15))
