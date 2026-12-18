'use strict'
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto')
const {execFileSync}=require('child_process')
const random=()=>crypto.randomBytes(32).toString('base64url')
const interfaces=()=>Object.entries(os.networkInterfaces()).flatMap(([name,all])=>
 all.filter(i=>i.family==='IPv4' && /^en\d+$/.test(name) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address)).map(i=>i.address))
function certificate(address){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'maestro-tls-'))
 try{
  const cfg='[req]\nprompt=no\ndistinguished_name=dn\nx509_extensions=ext\n[dn]\nCN=ROUNDTABLE\n[ext]\nsubjectAltName=IP:'+address+'\n'
  fs.writeFileSync(tmp+'/config',cfg)
  execFileSync('/usr/bin/openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-sha256','-config',tmp+'/config','-keyout',tmp+'/key','-out',tmp+'/cert'],{stdio:'ignore'})
  return {key:fs.readFileSync(tmp+'/key'),cert:fs.readFileSync(tmp+'/cert'),minVersion:'TLSv1.2'}
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
async function createRoom({name,address,secure=false}){
 const local=address==='127.0.0.1'
 if(!local&&!interfaces().includes(address))throw Error('로컬 네트워크 주소를 확인하세요.')
 const tls=local&&!secure?null:certificate(address)
 const server=tls?require('https').createServer(tls):require('http').createServer()
 const key=random(),people=new Map(),events=[],messages=[]
 let seq=0,origin,closed=false
 const expires=Date.now()+2*3600000
 const publish=(author,text,kind='chat')=>{
  messages.push({seq:++seq,author,text:text.slice(0,16000),kind})
  if(messages.length>100)messages.shift()
 }
 server.maxConnections=32
 server.requestTimeout=10000
 server.headersTimeout=10000
 server.on('request',async(req,res)=>{
  function reply(code,data={}){
   res.writeHead(code,{'content-type':'application/json','cache-control':'no-store'})
   res.end(JSON.stringify(data))
  }
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  if(closed||req.headers.host!==new URL(origin).host)return reply(403)
  const routes={'/mark.png':['assets/Roundtable-Mark.png','image/png'],'/':['guest.html','text/html'],'/guest.js':['guest.js','text/javascript'],'/guest.css':['guest.css','text/css']}
  const route=routes[req.url]
  if(Array.isArray(route)&&req.method==='GET'){
   res.writeHead(200,{'content-type':route[1]+'; charset=utf-8','cache-control':'no-store'})
   return res.end(fs.readFileSync(path.join(__dirname,route[0])))
  }
  if(req.url!=='/room'||req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return reply(403)
  const auth=req.headers.authorization||''
  if(!auth.startsWith('Bearer '))return reply(403)
  const token=auth.slice(7)
  try{
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){raw+=chunk;if(raw.length>10000)return reply(413)}
   const a=JSON.parse(raw),now=Date.now()
   if(a.op==='join'&&token===key&&people.size<12&&typeof a.name==='string'){
    const nick=a.name.trim()
    if(!/^[\p{L}\p{N} _-]{1,20}$/u.test(nick)||[...people.values()].some(p=>p.name===nick))return reply(400)
    const id=random()
    people.set(id,{id:crypto.randomUUID(),name:nick,approved:false,last:now,count:0})
    return reply(200,{token:id})
   }
   const p=people.get(token)
   if(!p)return reply(403)
   if(!p.window||now-p.window>10000){p.window=now;p.hits=0}
   if(++p.hits>30)return reply(429)
   p.last=now
   if(a.op==='read')return reply(200,p.approved?{name,approved:true,messages:messages.filter(m=>m.seq>Math.max(p.from,Number(a.after)||0))}:{approved:false})
   if(!p.approved||!['say','ask'].includes(a.op))return reply(403)
   if(typeof a.text!=='string'||!a.text.trim()||a.text.length>3000)return reply(400)
   if(now-p.sent<1200||events.length>=50||p.count>=300)return reply(429)
   p.sent=now;p.count++
   const kind=a.op,text=a.text.trim()
   events.push({kind,name:p.name,text})
   publish('참가자 · '+p.name,text,kind)
   reply(200)
  }catch{reply(400)}
 })
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,address,resolve)})
 origin=(tls?'https':'http')+'://'+address+':'+server.address().port
 function close(){closed=true;clearTimeout(timer);server.close();server.closeAllConnections();people.clear()}
 const timer=setTimeout(close,expires-Date.now())
 return {link:origin+'/#'+key,expires,fingerprint:tls?new crypto.X509Certificate(tls.cert).fingerprint256:null,
  poll(){
   for(const [token,p] of people)if(Date.now()-p.last>120000)people.delete(token)
   return {closed,events:events.splice(0),people:[...people.values()].map(({id,name,approved})=>({id,name,approved}))}
  },
  admit(id){for(const p of people.values())if(p.id===id&&!p.approved){p.from=seq;p.approved=true}},
  remove(id){for(const [token,p] of people)if(p.id===id)people.delete(token)},
  publish,close}
}
module.exports={createRoom,interfaces,certificate}
