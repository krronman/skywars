const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const factory=new Function('clients',read('public/engine.js')+'\n'+read('public/bots.js')+'\n'+read('simulation.js'))
const clients=Array.from({length:8},(_,i)=>({k:i%4,keys:{},ui:{},ws:{readyState:1,send(s){this.state=JSON.parse(s)}}}))
const game=factory(clients)
game.sync('123456')
for(let round=0;round<5;round++){
 for(const c of clients)game.input(c,['ready'])
 for(const c of clients){
  const s=c.ws.state
  assert.equal(s.mode,'play');assert.equal(s.code,'123456')
  assert.equal(s.team.length,8);assert.equal(s.team.filter(p=>p.human).length,8)
  assert.equal(s.chests.length,12);assert.equal(s.order.length,0)
  assert.equal(s.time,0);assert.equal(s.players.some(p=>p[1]),false)
  assert.equal(s.bag.length,40);assert(!s.panel)
  game.input(c,['key','KeyS',true]);game.input(c,['key','ShiftLeft',true])
 }
 for(let i=0;i<140;i++)game.step()
 for(const c of clients){assert.equal(c.ws.state.mode,'end');assert.equal(c.ws.state.order.length,8)}
}
console.log('Five eight-player matches passed')
