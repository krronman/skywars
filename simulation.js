lobby()
let capacity=8,locked=false
function configure(n){if(!locked&&Number.isInteger(n)&&n>=Math.max(2,clients.length)&&n<=8)capacity=n}
let code,version=-1,terrain
function control(c,fn){
 me=team[clients.indexOf(c)]
 keys=c.keys;pressed=c.pressed;panel=c.panel;selected=c.selected;ui=c.ui
 fn()
 Object.assign(c,{pressed,panel,selected})
}
remoteTurn=(p,dt)=>{
 let c=clients[p.i]
 if(c.gone)return die(p,true)
 control(c,()=>human(dt))
}
function input(c,[cmd,x,y,z]){
 if(mode==='end'&&cmd==='ready'){
  c.ready=!c.ready
  if(clients.every(a=>a.ready||a.gone)){
   for(let i=clients.length-1;i>=0;i--)if(clients[i].gone)clients.splice(i,1)
   lobby()
   for(const a of clients)Object.assign(a,{keys:{},pressed:false,panel:null,selected:null,ui:{},version:null})
   team=null;cmd=null
   if(clients.length===1){clients[0].ready=false;return sync(code)}
  }else return sync(code)
 }
 if(mode==='lobby'){
  if(cmd==='limit'&&c.host&&!locked){
   const previous=capacity
   configure(x)
   if(previous!==capacity)for(const a of clients)a.ready=false
  }
  if(cmd==='class'&&Number.isInteger(x)&&x>=0&&x<4&&!c.ready)c.k=x
  if(cmd==='ready')c.ready=!c.ready
  if(clients.length>=2&&clients.every(a=>a.ready)){
   clients.forEach((a,i)=>{roster[i]=a.k;names[i]='P'+(i+1)})
   locked=true;ui.ready=true;start(capacity)
   clients.forEach((a,i)=>{team[i].human=true;a.ready=false})
  }
  return sync(code)
 }
 if(mode!=='play'||!team[clients.indexOf(c)].hp)return
 control(c,()=>{
  if(cmd==='mine'&&Number.isInteger(x)&&Number.isInteger(y))mouseMine(me,x,y)
  if(cmd==='release'&&me.target)me.mine=me.target=null
  if(cmd==='jump')jump(me)
  if(cmd==='attack'&&!panel)attack(me,true)
  if(cmd==='key'&&['KeyG','ShiftLeft','ShiftRight','KeyW','KeyA','KeyS','KeyD','KeyF','KeyE','Escape'].includes(x)){
   keys[x]=!!y
   if(y&&x==="KeyG")toggleChest()
   if(y&&x==='KeyF'&&!panel)pressed=true
   if(y&&(x==='KeyE'||x==='Escape'&&panel))panel?closeBag():openBag()
  }
  if(cmd==='slot'&&Number.isInteger(x)&&x>=0&&x<10){me.slot=x;me.mine=null}
  if(cmd==='take'&&panel?.bag)panel.bag.forEach((_,i)=>transfer(panel.bag,i,me.bag))
  if(cmd==='click'&&panel){
   let bag=[me.bag,me.gear,panel.bag][x]
   if(Number.isInteger(x)&&bag&&Number.isInteger(y)&&y>=0&&y<bag.length)clickSlot(bag,y,!!z)
  }
 })
}
function sync(id){
 code=id
 let state={mode,code,capacity,locked,players:clients.map(a=>[a.k,a.ready,!!a.gone])}
 if(mode!=='lobby'){
  if(version!==terrainRevision){version=terrainRevision;terrain=Array.from(land.values())}
  Object.assign(state,{time,effects,feed,order:order.map(p=>p.i),drops:drops.map(({owner,...d})=>d),
   chests:chests.map(b=>({...b,bag:[b.bag.some(Boolean)]})),team:team.map(({bag,swing,visited,...p})=>({...p,bag:{[p.slot]:bag[p.slot]}}))})
 }
 clients.forEach((c,i)=>{
  if(c.gone||c.ws.readyState!==1||c.ws.bufferedAmount>100000)return
  let out={...state,i,host:!!c.host}
  if(team){
   if(c.version!==version){out.land=terrain;c.version=version}
   out.bag=team[i].bag
   if(mode==="play"&&team[i].hp){out.panel=c.panel;if(c.selected)out.selection=[c.selected.bag===team[i].bag?0:1,c.selected.i]}
  }
  c.ws.send(JSON.stringify(out))
 })
}
return {configure,limit:()=>capacity,input,sync,started:()=>mode!=='lobby',playing:()=>mode==='play',step(){if(mode==='play'){now=time;tick(1/60);if(mode==='end')sync(code)}}}
