let net=null
function send(...args){if(net?.ws.readyState===1)net.ws.send(JSON.stringify(args))}
function exitRoom(k=1){
 const old=net;net=null;old?.ws.close();lobby(k)
}
function joinRoom(code,limit=8){
 if(code===null||net)return
 code=code.trim()
 if(code&&!/^\d{6}$/.test(code))return alert('Enter a six-digit room code')
 const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/room')
 net={ws,i:0,code:'...',players:[]}
 ui={}
 ws.onopen=()=>send(code,limit)
 ws.onclose=e=>{
 if(net?.ws===ws){exitRoom();alert(e.reason||'Connection closed. Please reconnect.')}
 }
 ws.onmessage=e=>{
 if(net?.ws!==ws)return
 let s=JSON.parse(e.data)
 if(s.error){exitRoom();alert(s.error);return}
 Object.assign(net,{host:s.host,capacity:s.capacity,locked:s.locked,players:s.players,i:s.i,code:s.code})
 if(s.mode==='lobby'){
 roster=[1,3,2,0,1,3,2,1]
 s.players.forEach(([k],i)=>roster[i]=k)
 return
 }
 if(mode!==s.mode)ui={end:now}
 const prev=mode==='play'&&s.mode==='play'?team:null
 net.received=performance.now();net.clock=s.time
 mode=s.mode;time=s.time;team=s.team
 for(const p of team){
  p.toX=p.x;p.toY=p.y
  const old=prev?.[p.i]
  p.fromX=old?.x??p.x;p.fromY=old?.y??p.y
 }
 me=team[s.i];me.bag=s.bag
 watch=me.hp||time-me.end<.7?me:alive()[0]
 if(s.land)land=new Map(s.land.map(b=>[key(b),b]))
 chests=s.chests;drops=s.drops;effects=s.effects;feed=s.feed;order=s.order.map(i=>team[i])
 if(!panel&&s.panel)ui.open=now
 panel=s.panel;selected=s.selection?{bag:s.selection[0]?me.gear:me.bag,i:s.selection[1]}:null
 }
}
function smoothFrame(ms){
 const t=Math.min(1,Math.max(0,(ms-net.received)/50))
 time=net.clock+t*.05
 for(const p of team)if(p.hp){
  p.x=p.fromX+(p.toX-p.fromX)*t
  p.y=p.fromY+(p.toY-p.fromY)*t
 }
}
function roomButtons(){
 if(ui.creating){
  box(90,281,460,34)
  text('Players',99,293)
  for(let i=2;i<=8;i++){
   const x=145+(i-2)*32
   const hot=zone(x,285,29,25,()=>ui.limit=i)
   box(x,285,29,25,i===ui.limit?edge:ink,hot||i===ui.limit?gold:dim)
   center(i,x+14,294)
  }
  button(372,281,96,'Host',()=>joinRoom('',ui.limit))
  button(473,281,77,'Back',()=>ui.creating=false)
  return
 }
 if(net){
  box(242,281,158,32)
  center(net.code+'   '+net.players.length+'/'+(net.capacity||8),321,293,gold)
  if(net.host&&!net.locked)for(const d of [-1,1]){
   let x=d<0?246:372
   if(zone(x,284,24,26,()=>send('limit',net.capacity+d)))rect(x,285,24,23,edge)
   center(d<0?'-':'+',x+12,291,snow,2)
  }
 }
 if(!net){
 button(90,281,144,'Solo',ready)
 button(243,281,150,'Create',()=>{ui.creating=true;ui.limit=8})
 button(402,281,148,'Join',()=>{let c=prompt('Room code');if(c?.trim())joinRoom(c)})
 }else{
 button(90,281,144,'Leave',()=>exitRoom())
 
 button(407,281,143,net.players[net.i]?.[1]?'Cancel':'Ready',ready)
 }
}
