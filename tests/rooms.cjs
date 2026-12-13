const server=require('../server.cjs')(),assert=require('node:assert/strict')
server.listen(0,'127.0.0.1',async()=>{
 const browser=await require('playwright').chromium.launch({channel:'chrome'})
 try{
 const pages=await Promise.all([browser.newPage(),browser.newPage()])
 const [a,b]=pages
 for(const p of pages){p.setDefaultTimeout(8000);p.on('pageerror',console.error);await p.goto(process.argv[2]||'http://127.0.0.1:'+server.address().port)}
 await a.evaluate(()=>joinRoom(''))
 await a.waitForFunction(()=>net?.players.length===1)
 await b.evaluate(c=>joinRoom(c),await a.evaluate(()=>net.code))
 await a.waitForFunction(()=>net.players.length===2)
 await b.keyboard.press('3');await b.keyboard.press('Enter')
 await a.waitForFunction(()=>net.players[1][1])
 assert.equal(await a.evaluate(()=>mode),'lobby')
 await a.keyboard.press('Enter')
 for(const p of pages)await p.waitForFunction(()=>mode==='play'&&team[1].hp===1200)
 await b.keyboard.press('g');await b.waitForFunction(()=>panel?.bag)
 await b.evaluate(()=>send('take'));await b.waitForFunction(()=>!panel.bag.some(Boolean))
 await b.keyboard.press('e');await b.keyboard.down('s')
 await a.waitForFunction(()=>team[1].y>15)
 await b.keyboard.up('s')
 const room=await a.evaluate(()=>net.code)
 await b.keyboard.down('s');await b.waitForFunction(()=>me.dead);await b.keyboard.up('s')
 await a.keyboard.down('s');await a.waitForFunction(()=>me.dead);await a.keyboard.up('s')
 for(const p of pages)await p.waitForFunction(()=>mode==='end',null,{timeout:180000})
 await a.keyboard.press('Enter')
 await b.waitForFunction(()=>net.players[0][1])
 await b.keyboard.press('Enter')
 for(const p of pages){
  await p.waitForFunction(()=>mode==='play'&&me.hp>0)
  assert.deepEqual(await p.evaluate(()=>[net.code,team.length,team.filter(a=>a.human).length,order.length,chests.length,team[1].k]),[room,8,2,0,12,2])
 }
 await b.close();await a.waitForFunction(()=>team[1].dead)
 console.log('Two player checks passed')
 }finally{await browser.close();server.close()}
})
