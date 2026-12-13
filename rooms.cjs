const {WebSocketServer}=require('ws')
const {randomInt}=require('node:crypto')
const fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
// Each factory invocation owns the same simulation as offline play, isolated per room.
const factory=new Function('clients',read('public/engine.js')+'\n'+read('public/bots.js')+'\n'+read('simulation.js'))
module.exports=server=>{
 const rooms=new Map()
 const wss=new WebSocketServer({server,path:'/room',maxPayload:512})
 wss.on('connection',(ws,req)=>{
  if(req.headers.origin!==('https://'+req.headers.host)&&req.headers.origin!==('http://'+req.headers.host))return ws.close()
  let room,c,count=0
  ws.alive=true
  ws.on('pong',()=>ws.alive=true)
  ws.on('message',raw=>{
   if(++count>250)return ws.close()
   let a
   try{a=JSON.parse(raw)}catch{return}
   if(!Array.isArray(a))return
   if(c)return room.game.input(c,a)
   let code=a[0]
   if(code===''){
    if(rooms.size>=50)return ws.close(4000,'Server full')
    do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
    const clients=[]
    rooms.set(code,{code,clients,game:factory(clients)})
   }
   room=rooms.get(code)
   if(!room||room.game.started()||room.clients.length>=room.game.limit()){
    const error=!room?'Unknown room':room.game.started()?'Match already started':'Room full'
    ws.send(JSON.stringify({error}))
    return ws.close(4000,error)
   }
   if(!room.clients.length)room.game.configure(a[1])
   c={ws,host:room.clients.length===0,k:1,ready:false,keys:{},ui:{}}
   room.clients.push(c)
   room.game.sync(code)
  })
  ws.on('close',()=>{
   if(!c)return
   if(room.game.started())c.gone=true
   else {room.clients.splice(room.clients.indexOf(c),1);for(const a of room.clients)a.ready=false}
   if(room.clients.every(a=>a.gone))rooms.delete(room.code)
   else room.game.sync(room.code)
  })
  const reset=setInterval(()=>{count=0},1000)
  ws.once('close',()=>clearInterval(reset))
 })
 let n=0,last=performance.now(),bank=0
 const timer=setInterval(()=>{
  const ms=performance.now();bank+=Math.min(250,ms-last);last=ms
  const steps=Math.floor(bank*60/1000);bank-=steps*1000/60
  n++
  for(const room of rooms.values()){
   for(let i=0;i<steps;i++)room.game.step()
   if(n%3===0&&room.game.playing())room.game.sync(room.code)
  }
  if(n%900===0)for(const ws of wss.clients){
   if(!ws.alive)ws.terminate()
   else {ws.alive=false;ws.ping()}
  }
 },1000/60)
 timer.unref()
 server.on('close',()=>clearInterval(timer))
}
