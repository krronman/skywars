process.chdir(require('node:path').join(__dirname,'../public'))
const fs=require('fs'),assert=require('node:assert/strict')
eval(['engine.js','bots.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const original=Math.random
function sequence(...a){Math.random=()=>a.shift()??.95}
let seed=42
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const mid of [false,true]){
 let counts=[0,0,0,0,0],n=0,high=0
 for(let i=0;i<200000;i++){
  const v=roll(mid);if(!v)continue
  n++;counts[['Block','Weapon','Armor','Tool','Potion'].indexOf(category(v))]++
  assert(v.r<=(mid?4:2)&&v.id!=='Shield')
  if(v.r>=2)high++
 }
 assert(Math.abs(n/200000-.35)<.005)
 counts.forEach((v,i)=>assert(Math.abs(v/n-[.3,.2,.15,.15,.2][i])<.008))
 assert(mid?high/n>.3:high/n<.12)
 console.log({mid,n,counts,high:high/n})
}
sequence(.95)
lobby(1);start();assert.equal(mode,'lobby')
ui.ready=true;start();assert.equal(chests.length,12)
assert.equal(stats(me).damage,180)
assert.equal(extent,25)
assert.equal(new Set(team.map(key)).size,8)
for(const p of team){
 const needed=route(p,point(0,0)).cost
 assert(needed>=6&&needed<=10)
 assert.equal([...land.values()].filter(b=>dist(p,b)<=5.49&&b.id==='Wood').length,14)
}
let tank=team[2];Object.assign(tank,point(0,mapSize.ring-1));face(tank,me)
function hit(){time+=.8;attack(me);assert(me.swing);strike(me);attack(me);assert(!me.swing)}
assert.equal(tank.gear.length,3)
let shield=held(tank)
assert.equal(shield.val,20)
tank.slot=1;hit();assert.equal(tank.hp,1020);assert.equal(shield.val,20)
tank.slot=0;face(tank,point(0,0));hit();assert.equal(tank.hp,840);assert.equal(shield.val,20)
face(tank,me);hit();assert.equal(shield.val,19)
tank.bag[0]=null
tank.bag[10]=shield;assert.equal(stats(tank).shield,0)
tank.slot=10;assert.equal(stats(tank).shield,0)
tank.slot=2;tank.bag[2]=shield;tank.bag[10]=null
tank.hp=1200
for(let i=0;i<19;i++)hit()
assert.equal(tank.hp,1200);assert.equal(stats(tank).shield,0)
hit();assert.equal(tank.hp,1020)
tank.gear=[item('Golden Helmet'),item('Iron Chestplate'),item('Bronze Boots')]
face(tank,point(0,0));hit();assert.equal(tank.hp,888.6);assert.equal(stats(tank).speed,1.75)
lobby(3);ui.ready=true;start();assert.equal(time,0)
let a=team[3];Object.assign(a,point(0,mapSize.ring-1))
sequence(.049,.05,.05);give(a,item('Wood',7));assert.equal(me.bag[0].n,7)
assert.equal(team[1].bag[0],null)
me.slot=3;sequence(.099);hit();assert.equal(me.bag[0].n,14);assert.equal(a.bag[0],null)
sequence(.05,.05,.05,.1);give(a,item('Stone'));hit();assert(a.bag[0])
me.bag[3]=item('HP Potion');drink(me);assert(held(me));me.hp=951;drink(me);assert.equal(me.hp,1000);assert(!held(me))
let box=chests[4];box.bag.fill(null);box.bag[0]=item('Leather Helmet')
openBag(box);clickSlot(box.bag,0,false);clickSlot(me.bag,1,false);assert(me.gear[0])
clickSlot(me.gear,0,false);clickSlot(me.bag,1,true);assert(box.bag[0])
closeBag()
me.slot=0;Object.assign(me,point(0,mapSize.ring-mapSize.starter));assert(build(me));assert(!build(me))
me.slot=1;me.bag[1]=item('Wooden Pickaxe')
mine(me,2.54);assert(!drops.length);mine(me,.011);assert.equal(drops.length,1)
tick(.2);assert.equal(me.bag[0].n,14)
move(me,0,-1,.25);assert(me.dead)
for(const fps of [30,60,120,144]){
 lobby(0);ui.ready=true;start()
 keys={ShiftRight:true,KeyW:true,KeyD:true}
 for(let i=0;i<fps;i++)human(1/fps)
 assert(Math.abs(dist(me,me.home)-2.65*1.6)<1e-8)
 keys.ShiftRight=false;human(1/fps);assert.equal(stats(me).speed,1)
 me.gear[2]=item('Golden Boots');keys.ShiftLeft=true;human(1/fps)
 assert(Math.abs(stats(me).speed-3.6)<1e-8)
 Object.assign(me,point(0,25));keys={KeyS:true,ShiftLeft:true}
 for(let i=0;i<fps&&me.hp;i++)human(1/fps)
 assert(me.dead)
}
lobby(0);ui.ready=true;start()
 me.bag[0]=item('Wood',2)
 let target=team[3];Object.assign(target,point(0,19))
 attack(me,true);strike(me);assert.equal(target.hp,950);assert.equal(held(me).n,2)
 attack(me,true);assert(!me.swing)
 Object.assign(me,point(0,24));toggleChest();assert(!panel)
for(let limit=2;limit<=8;limit++){
 lobby();ui.ready=true;start(limit);assert.equal(team.length,limit);assert.equal(chests.length,12)
}
for(const [i,id] of ['Leather','Bronze','Iron','Golden'].entries()){
 me.gear[2]=item(id+' Boots');assert.equal(stats(me).speed,1.5+i*.25)
}
me.x=.125;me.y=15;me.dir=point(0,-1)
land.set('0,13',{x:0,y:13,id:'Wood'})
jump(me);human(.2);jump(me);human(.2);assert.equal(me.y,13);assert.equal(me.x,.125);assert(me.hp)
jump(me);human(.4);assert(me.dead)
Math.random=original
console.log('Rules passed')
`)
