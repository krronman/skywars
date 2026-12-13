'use strict'
function wield(p,type){
 let best=null,i=-1
 p.bag.forEach((v,j)=>{if(v?.type===type&&(!best||best.val<v.val)){best=v;i=j}})
 if(!best&&type==='Weapon')i=p.bag.indexOf(null)
 if(i<0)return false
 if(i>=10){[p.bag[9],p.bag[i]]=[p.bag[i],p.bag[9]];i=9}
 p.slot=i;return true
}
function dress(p){
 p.bag.forEach((v,j)=>{let i=parts.indexOf(v?.type);if(i>=0&&v.val>(p.gear[i]?.val||0))equip(p,j)})
 wield(p,'Weapon')
}
// Search in order of construction cost, then walking distance.
let nav
function route(p,goal){
 const limit=Math.max(extent,Math.abs(round(goal.x)),Math.abs(round(goal.y)),Math.abs(round(p.x)),Math.abs(round(p.y)))+1
 const w=2*limit+3,size=w*w,origin=(size-1)/2
 if(!nav||nav.w!==w){
  const array=()=>new Int32Array(size)
  nav={w,ground:array(),seen:array(),first:array(),cost:array(),next:array(),heads:new Int32Array(4*limit+2),dirs:[-w,1,w,-1]}
 }
 const {ground,seen,first,cost,next,heads,dirs}=nav
 if(nav.rev!==terrainRevision){
  ground.fill(0)
  for(const b of land.values())if(Math.abs(b.x)<=limit&&Math.abs(b.y)<=limit)ground[origin+b.x+b.y*w]=1
  nav.rev=terrainRevision
 }
 const start=origin+round(p.x)+round(p.y)*w,end=origin+round(goal.x)+round(goal.y)*w
 seen.fill(0);heads.fill(0);heads[0]=start;seen[start]=1;next[start]=cost[start]=first[start]=0
 // Circular priority buckets. A void step costs 4*limit extra.
 for(let i=0,pending=1;pending;){
  const slot=i%heads.length,q=heads[slot]
  if(!q){i++;continue}
  heads[slot]=next[q];pending--
  if(q===end){let a=first[q];return {cost:cost[q],first:a?point(a%w-limit-1,Math.floor(a/w)-limit-1):null}}
  for(const d of dirs){
   const a=q+d
   if(seen[a]||a<w||a>=size-w||a%w===0||a%w===w-1)continue
   seen[a]=1;first[a]=first[q]||a
   const gap=1-ground[a],j=(i+1+gap*4*limit)%heads.length
   cost[a]=cost[q]+gap;next[a]=heads[j];heads[j]=a;pending++
  }
 }
}
function bot(p,dt){
 p.moving=false
 if(p.swing)return
 if(p.wait>time)return
 if(p.step){
 let a=p.step
 if(!land.has(key(a)))p.step=null
 else if(dist(a,p)>.001){move(p,a.x-p.x,a.y-p.y,dt);return}
 else p.step=null
 }
 if(p.wait>time)return
 if(p.mine){
 if(!land.has(key(p.mine.b)))p.mine=null
 else if(!alive().some(a=>a!==p&&dist(a,p)<1.6)){mine(p,dt);return}
 else p.mine=null
 }
 if(p.think>time)return
 p.think=time+.08
 if(p.hp<=stats(p).max-150&&wield(p,'Potion')){drink(p);p.wait=time+.15;return}
 dress(p)
 let enemies=alive().filter(a=>a!==p).sort((a,b)=>dist(p,a)-dist(p,b)),e=enemies[0]
 if(!e)return
 let near=dist(p,e)
 if(near<2.5&&p.hp<stats(p).max*.26&&stats(e).damage*e.hp>stats(p).damage*p.hp&&time>=(p.retreat||0)){
 let escape=around.map(d=>plus(p,d)).filter(a=>land.has(key(a))&&dist(e,a)>near).sort((a,b)=>dist(e,b)-dist(e,a))[0]
 p.retreat=time+4
 if(escape){p.step=escape;return}
 }
 if(near<=1.52){
 face(p,e)
 // Guard between swings only while actually holding a usable shield.
 if(time<p.next&&p.bag.some(v=>v?.type==='Shield'&&v.val>0))wield(p,'Shield')
 else attack(p)
 return
 }
 let box=chests.filter(b=>!p.visited?.has(b)&&b.bag.some(Boolean)&&(!p.looted||b.mid||dist(b,p)<3)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(box&&dist(box,p)<=1.5){
 face(p,box);openChest(box)
 box.bag.forEach((v,j)=>{
 if(!v)return
 let slot=parts.indexOf(v.type)
 if(slot>=0&&p.gear[slot]?.val>=v.val||['Tool','Weapon'].includes(v.type)&&p.bag.some(w=>w?.type===v.type&&w.val>=v.val))return
 if(give(p,v))box.bag[j]=null
 })
 p.looted=true;dress(p);p.visited??=new Set;p.visited.add(box);p.wait=time+.38;return
 }
 let target=near<3?e:box||e
 let path=route(p,target)
 if(!path?.first)return
 let blocks=p.bag.reduce((n,v)=>n+(v?.type==='Block'?v.n:0),0)
 if(path.cost>blocks){
 let wood=[...land.values()].filter(a=>a.id==='Wood'&&a.born==null&&key(a)!==key(p)).sort((a,b)=>dist(a,p)-dist(b,p))
 for(let w of wood){
 if(dist(p,w)<1.5){
 face(p,w)
 if(!wield(p,'Tool'))wield(p,'Empty')
 if(held(p)?.type!=='Tool'&&held(p)){let j=p.bag.indexOf(null);if(j<0)continue;[p.bag[8],p.bag[j]]=[null,p.bag[8]];p.slot=8}
 mine(p,dt);return
 }
 let r=route(p,w)
 if(r?.cost===0){path=r;break}
 }
 }
 let q=path.first;face(p,q)
 if(!land.has(key(q))){
 let v=p.bag.find(v=>v?.type==='Block')
 if(!v)return
 wield(p,'Block');if(!build(p))return
 p.wait=time+.18
 }
 p.step=q
}
function tick(dt){
 if(mode!=='play')return
 time+=dt
 for(let p of team){
 if(!p.hp)continue
 if(p.swing&&time-p.attack>=.12)strike(p)
 if(mode!=='play')break
 if(p.human)remoteTurn(p,dt);else if(p.i)bot(p,dt);else human(dt)
 if(mode!=='play')break
 }
 for(let box of chests)box.lid=Math.max(0,Math.min(.5,box.lid+(box===panel||box.open>time?dt*2:-dt*2)))
 drops=drops.filter(d=>{
 if(time-d.t<.18)return true
 let a=d.owner.hp&&dist(d.owner,d)<2.2?d.owner:alive().find(p=>dist(p,d)<1.55)
 return !a||!give(a,d.v)
 })
 let expired=0
 while(expired<effects.length&&time-effects[expired].t>=.85)expired++
 if(expired)effects.splice(0,expired)
 if(!watch.hp&&time-watch.end>1)watch=alive()[0]
}

