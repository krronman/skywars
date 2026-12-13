let net=null
function send(...args){if(net?.ws.readyState===1)net.ws.send(JSON.stringify(args))}
function exitRoom(k=1){
 const old=net;net=null;old?.ws.close();lobby(k)
}
function joinRoom(code){
 if(code===null||net)return
 code=code.trim()
 if(code&&!/^\d{6}$/.test(code))return alert('Enter a six-digit room code')
 const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/room')
 net={ws,i:0,code:'...',players:[]}
 ui={}
 ws.onopen=()=>send(code)
 ws.onclose=e=>{
 if(net?.ws===ws){exitRoom();alert(e.reason||'Connection closed. Please reconnect.')}
 }
 ws.onmessage=e=>{
 if(net?.ws!==ws)return
 let s=JSON.parse(e.data)
 Object.assign(net,{players:s.players,i:s.i,code:s.code})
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
 if(!net){
 button(90,281,144,'Solo',ready)
 button(243,281,150,'Create',()=>joinRoom(''))
 button(402,281,148,'Join',()=>{let c=prompt('Room code');if(c?.trim())joinRoom(c)})
 }else{
 button(90,281,144,'Leave',()=>exitRoom())
 box(242,281,158,32);center(net.code,321,289,gold,2)
 button(407,281,143,net.players[net.i]?.[1]?'Cancel':'Ready',ready)
 }
}
