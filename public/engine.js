'use strict'
const mapSize={ring:20,center:8,starter:5}
const extent=mapSize.ring+mapSize.starter
const classes=['No Class','Knight','Tank','Thief'],names=['You','Pip','Ember','Atlas','Kite','Luna','Ash','Nova']
const random=()=>Math.random(),pick=a=>a[Math.floor(random()*a.length)],round=Math.round,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const key=({x,y})=>round(x)+','+round(y), point=(x,y)=>({x,y}), tile=p=>point(round(p.x),round(p.y))
const around=[point(0,-1),point(1,0),point(0,1),point(-1,0)]
const plus=(p,d)=>point(round(p.x)+d.x,round(p.y)+d.y),front=p=>plus(p,p.dir)
const face=(p,q)=>{let a=round(Math.atan2(q.y-p.y,q.x-p.x)*4/Math.PI)*Math.PI/4;p.dir=point(round(Math.cos(a)),round(Math.sin(a)))}
const ahead=(p,q)=>dist(p,q)<.01||(p.dir.x*(q.x-p.x)+p.dir.y*(q.y-p.y))>0.001
let terrainRevision=0,remoteTurn=null
let mode='lobby',team,land,chests,drops,effects,feed,me,order,time,keys={},panel=null,selected=null,watch,now=0,ui={},roster,pressed=false
function lobby(k=1){
 mode='lobby';roster=[k,3,2,0,1,3,2,1];keys={};ui={};panel=null;selected=null
}
function start(limit=8){
 if(mode!=='lobby'||!ui.ready)return
 time=0;mode='play';team=[];chests=[];drops=[];terrainRevision++;land=new Map;effects=[];order=[];feed=[];ui={};keys={};pressed=false
 function island(x,y,r){
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
 if(Math.hypot(i,j)>r+.49)continue
 const q=point(x+i,y+j)
 land.set(key(q),{...q,id:(Math.abs(i)===(r===mapSize.center?5:3)&&Math.abs(j)<=3)?'Wood':'grass',center:r===mapSize.center})
 }}
 function chest(x,y,mid){chests.push({x,y,mid,bag:Array.from({length:24},()=>roll(mid)),open:0,lid:0})}
 island(0,0,mapSize.center)
 for(let d of around)chest(d.x*3,d.y*3,true)
 roster.forEach((k,i)=>{
 let a=(i<limit?round(i*8/limit):i)*Math.PI/4,x=round(Math.sin(a)*mapSize.ring),y=round(Math.cos(a)*mapSize.ring)
 if(i>=limit)return
 island(x,y,mapSize.starter)
 let p={x,y,k,i,name:names[i],dir:point(0,-1),bag:Array(40).fill(null),gear:Array(parts.length).fill(null),slot:0,next:0,think:0,hit:-2,attack:-2,drink:-2,home:point(x,y)}
 p.hp=stats(p).max;team.push(p);chest(x,y-1,false)
 })
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,x=round(Math.sin(a)*mapSize.ring),y=round(Math.cos(a)*mapSize.ring)
  if(!land.has(key({x,y}))){island(x,y,mapSize.starter);chest(x,y-1,false)}
 }
 me=watch=team[0]
 for(let p of team){
 if(p.k===1){give(p,item('Iron Sword'));p.slot=p.bag.findIndex(v=>v?.id==='Iron Sword')}
 if(p.k===2){give(p,item('Shield'));p.slot=p.bag.findIndex(v=>v?.id==='Shield')}
 }
}
function fx(id,p,angle=0,label=''){effects.push({id,x:p.x,y:p.y,angle,label,t:time})}
function note(s){feed.unshift({s,t:time});feed.length=Math.min(feed.length,4)}
const alive=()=>team.filter(p=>p.hp>0)
function die(p,fall=false){
 if(p.dead)return
 p.dead=true;p.hp=0;p.fall=fall;p.end=time;p.mine=p.swing=null;order.unshift(p)
 fx(fall?'dust':'death',p);note(p.name+(fall?' fell':' eliminated'))
 if(p===me)closeBag()
 if(alive().length===1){mode='end';ui.end=now;order.unshift(alive()[0])}
}
function speed(p){return Math.min(10,(1+(p.gear[2]?.val||0))*(p.running?1.6:1))}
function move(p,dx,dy,dt){
 p.moving=false
 if(!dx&&!dy)return
 let n=Math.hypot(dx,dy),step=Math.min(n,speed(p)*2.65*dt)
 if(p.i&&!p.human)face(p,{x:p.x+dx,y:p.y+dy})
 // Sweep the continuous path across each cell edge, including diagonal corner crossings.
 const vx=dx*step/n,vy=dy*step/n
 let cx=round(p.x),cy=round(p.y)
 const ex=round(p.x+vx),ey=round(p.y+vy)
 while(cx!==ex||cy!==ey){
  const tx=cx===ex?Infinity:(cx+Math.sign(vx)*.5-p.x)/vx
  const ty=cy===ey?Infinity:(cy+Math.sign(vy)*.5-p.y)/vy
  if(tx<=ty+1e-10)cx+=Math.sign(vx)
  if(ty<=tx+1e-10)cy+=Math.sign(vy)
  if(!land.has(cx+','+cy)){
   if(p.i&&!p.human){p.step=null;return}
   p.x+=vx*Math.min(tx,ty);p.y+=vy*Math.min(tx,ty);die(p,true);return
  }
 }
 p.x+=vx;p.y+=vy;p.moving=true
}
const rarity=['Common','Uncommon','Rare','Unique','Legendary','Mythic'],parts=['Helmet','Chestplate','Boots'],items={}
function define(id,type,r,val,mat){items[id]={id,type,r,val,mat}}
;['Wood','Stone','Concrete'].forEach((id,i)=>define(id,'Block',i,3+i*2,i))
;['Wooden','Stone','Bronze','Iron','Golden'].forEach((id,i)=>define(id+' Sword','Weapon',i,[50,80,110,130,150][i],i))
;['Leather','Bronze','Iron','Golden'].forEach((id,i)=>parts.slice(0,3).forEach((type,j)=>define(id+' '+type,type,[0,1,3,4][i],[[5,7,9,12],[10,12,15,20],[.5,.75,1,1.25]][j][i],[0,2,3,4][i])))
define('Wooden Pickaxe','Tool',0,.15,0);define('HP Potion','Potion',1,150,0);define('Shield','Shield',3,20,3)
const item=(id,n=1)=>({...items[id],n}),pool=rarity.map((_,r)=>Object.values(items).filter(v=>v.r===r&&v.id!=='Shield'))
const category=v=>parts.includes(v.type)?'Armor':v.type
const loot=['Block','Weapon','Armor','Tool','Potion'].map(type=>
 [[40,29,15,0,0,0],[14,16,32,24,14,0]].map(weights=>{
  let total=0,tiers=[]
  pool.forEach((list,r)=>{
   const choices=list.filter(v=>category(v)===type)
   if(choices.length&&weights[r])tiers.push({choices,end:total+=weights[r]})
  })
  return {tiers,total}
 }))
function roll(mid){
 if(random()<.65)return null
 const f=random(),group=f<.30?0:f<.50?1:f<.65?2:f<.80?3:4
 const {tiers,total}=loot[group][+!!mid],r=random()*total
 const v=pick(tiers.find(t=>r<t.end).choices)
 return item(v.id,v.type==='Block'?1+Math.floor(random()*8):1)
}
const held=p=>p.bag[p.slot],stack=v=>v.type==='Block'||v.type==='Potion'
function insert(bag,v){
 let same=stack(v)&&bag.find(w=>w?.id===v.id)
 if(same){same.n+=v.n;return true}
 let i=bag.indexOf(null);if(i<0)return false
 bag[i]=v;return true
}
function acquired(p,v){
 if(!p.hp)return
 if(p===me){ui.pick=now;ui.message='+'+v.n+' '+v.id}
 if(time>=(p.spark||0)){fx('pickup',p);p.spark=time+.32}
 for(let a of alive())if(a.k===3&&random()<.05&&insert(a.bag,{...v})){
 fx('copy',a);if(!a.i)note('Copied '+v.id)
 }
}
function give(p,v){
 if(!p.hp||!insert(p.bag,v))return false
 acquired(p,v);return true
}
function equip(p,i){
 let v=p.bag[i],j=parts.indexOf(v?.type)
 if(j<0||!p.hp)return
 ;[p.gear[j],p.bag[i]]=[v,p.gear[j]];fx('equip',p)
}
function closeBag(){if(panel)ui.close=now;panel=null;selected=null;pressed=false}
function openBag(box){me.target=null;me.mine=null;panel=box||{};selected=null;ui.open=now;if(box)openChest(box)}
function openChest(box){if(!box.lid)fx('select',box);box.open=time+.45}
function transfer(src,i,dst){
 let v=src[i];if(!me.hp||!v)return
 if(insert(dst,v)){src[i]=null;if(src===panel?.bag)acquired(me,v)}
}
function clickSlot(bag,i,quick){
 let v=bag[i],box=panel.bag
 if(!selected||quick){
 selected=null
 if(!v)return
 if(bag===box||bag===me.gear)return transfer(bag,i,me.bag)
 if(quick&&box)return transfer(bag,i,box)
 if(!quick&&parts.includes(v.type))return equip(me,i)
 if(quick){let j=me.bag.findIndex((w,j)=>!w&&(i<10?j>=10:j<10));if(j>=0){bag[j]=v;bag[i]=null}return}
 selected={bag,i};return
 }
 let {bag:a,i:j}=selected,w=a[j];selected=null
 if(!w||a===bag&&j===i||bag===me.gear&&parts[i]!==w.type)return
 if(stack(w)&&v?.id===w.id){v.n+=w.n;a[j]=null}
 else{a[j]=v;bag[i]=w}
 if(bag===box&&v)acquired(me,v)
}
function consume(p){if(--held(p).n===0)p.bag[p.slot]=null}
function build(p){
 let q=front(p),v=held(p)
 if(!p.hp||v?.type!=='Block'||land.has(key(q))||!land.has(key(p))||alive().some(a=>key(a)===key(q)))return false
 terrainRevision++;land.set(key(q),{...q,id:v.id,born:time});consume(p);fx('dust',q);return true
}
function reachable(p,b){
 return b&&b.id!=='grass'&&land.get(key(b))===b&&Math.max(Math.abs(round(p.x)-b.x),Math.abs(round(p.y)-b.y))===1
}
function mouseMine(p,x,y){
 const b=land.get(x+','+y)
 if(!panel&&!p.jump&&reachable(p,b)){p.target=b;face(p,b)}
}
function mine(p,dt){
 let b=p.target||land.get(key(front(p))),v=held(p)
 if(p.target&&v?.type!=='Tool')v=null
 if(!b||b.id==='grass'||v&&v.type!=='Tool'){p.mine=null;return}
 if(p.mine?.b!==b)p.mine={b,f:0}
 let m=p.mine
 m.f+=dt/(items[b.id].val*(1-(v?.val||0)))
 if(time>=(p.chip||0)){fx('dust',b);p.chip=time+.42}
 if(m.f>=1-1e-9){
 terrainRevision++;land.delete(key(b));p.target=null;fx(b.id.toLowerCase(),b);p.mine=null
 drops.push({...tile(b),v:item(b.id),t:time,owner:p})
 for(let a of alive())if(!a.jump&&key(a)===key(b)&&mode==='play')die(a,true)
 }
}
function stats(p){
 let [h,c,b]=p.gear,v=held(p)
 return {max:p.k===2?1200:1000,damage:50+(v?.type==='Weapon'?v.val:0),interval:.8,speed:speed(p),def:(h?.val||0)+(c?.val||0),shield:v?.type==='Shield'&&p.slot>=0&&p.slot<10?v.val:0}
}
function attack(p,click=false){
 if(!p.hp||p.next>time+1e-8||p.swing||!click&&held(p)&&held(p).type!=='Weapon')return
 p.next=time+stats(p).interval;p.attack=time;p.swing={dir:p.dir,v:held(p),slot:p.slot};p.aim=p.dir
}
function strike(p){
 let {dir,v,slot}=p.swing;p.swing=null
 if(p.slot!==slot||held(p)!==v||!p.hp)return
 let angle=Math.atan2(dir.y,dir.x)
 if(v?.type==='Weapon')fx('cut'+v.mat,p,angle)
 let a=alive().filter(a=>a!==p&&dist(a,p)<=1.58&&ahead({...p,dir},a)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(!a)return
 p.freeze=time+.07
 let s=stats(a)
 if(s.shield&&ahead(a,p)){
 let n=--held(a).val;fx(n?'guard':'shatter',a,Math.atan2(a.dir.y,a.dir.x),String(n));a.block=time;return
 }
 let dmg=stats(p).damage*(100-s.def)/100
 a.hp=Math.max(0,a.hp-dmg);a.hit=time
 fx(s.def?'armor':dmg>=150?'heavy':'hit',a,angle,'-'+dmg)
 if(v?.type==='Weapon'&&v.mat===4)fx('select',a)
 if(p.k===3&&random()<.1){
 let w=pick(a.bag.filter(Boolean))
 if(w&&insert(p.bag,w)){a.bag[a.bag.indexOf(w)]=null;acquired(p,w);fx('steal',p);if(!p.i||!a.i)note('Stole '+w.id)}
 }
 if(a.hp<=0)die(a)
}
function drink(p){
 if(held(p)?.type==='Potion'&&p.hp&&p.hp<stats(p).max){
 p.hp=Math.min(stats(p).max,p.hp+150);consume(p);p.drink=time;fx('heal',p)
 }}
function nearby(p){
 let best,d=1.55
 for(const b of chests){const r=dist(p,b);if(r<d){best=b;d=r}}
 return best
}
function toggleChest(){
 if(me.jump)return
 if(!me.hp)return
 if(panel?.bag)closeBag()
 else if(!panel){const b=nearby(me);if(b)openBag(b)}
}
function jump(p){
 if(!p.hp||p.jump||panel||!land.has(key(p)))return
 const x=+!!keys.KeyD-!!keys.KeyA,y=+!!keys.KeyS-!!keys.KeyW
 if(x||y)p.dir=point(x,y)
 p.jump={x:p.x,y:p.y,dx:p.dir.x*2,dy:p.dir.y*2,t:0}
 p.mine=p.target=null;pressed=false;fx('dust',p)
}
function human(dt){
 let p=me;p.moving=p.running=false
 if(p.jump){
  const j=p.jump
  j.t=Math.min(1,j.t+dt/.4)
  p.x=j.x+j.dx*j.t;p.y=j.y+j.dy*j.t
  if(j.t>=1-1e-9){
   p.x=j.x+j.dx;p.y=j.y+j.dy;p.jump=null
   if(!land.has(key(p)))die(p,true);else fx('dust',p)
  }
  return
 }
 if(panel){p.mine=null;return}
 let x=+!!keys.KeyD-!!keys.KeyA,y=+!!keys.KeyS-!!keys.KeyW
 if(x||y)p.dir=point(x,y)
 p.running=!!((x||y)&&(keys.ShiftLeft||keys.ShiftRight))
 let v=held(p)
 if(p.target){
  if(reachable(p,p.target)){face(p,p.target);mine(p,dt);pressed=false;move(p,x,y,dt);return}
  p.mine=p.target=null
 }
 if(p.mine&&(p.mine.b!==land.get(key(front(p)))||v&&v.type!=='Tool'))p.mine=null
 if(keys.KeyF||pressed){
 if(v?.type==='Block')build(p)
 else if(v?.type==='Potion'){if(pressed)drink(p)}
 else if(v&&parts.includes(v.type)){if(pressed)equip(p,p.slot)}
 else if(!v&&items[land.get(key(front(p)))?.id]&&!alive().some(a=>a!==p&&ahead(p,a)&&dist(a,p)<=1.58)||v?.type==='Tool')mine(p,dt)
 else {p.mine=null;attack(p)}
 }else p.mine=null
 pressed=false
 move(p,x,y,dt)
}

