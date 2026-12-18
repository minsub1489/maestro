'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto')
const {DatabaseSync}=require('node:sqlite'),{spawn}=require('node:child_process')
const home=os.homedir(),bin=path.join(home,'.local/bin')
const tools=['codex','agy','gemini'].map(name=>[bin,'/usr/local/bin','/opt/homebrew/bin'].map(d=>path.join(d,name)).find(p=>fs.existsSync(p)))
const bundled='/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex'
if(home===os.userInfo().homedir&&fs.existsSync(bundled))tools[0]=bundled
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
function check(ok,message){if(!ok)throw Error(message)}
function parse(id,out){
 let text='',tokens=null,complete=false
 for(const line of out.split('\n')){
  let e
  try{e=JSON.parse(line)}catch{continue}
  if(id===0){
   if(e.type==='item.completed'&&e.item?.type==='agent_message')text=e.item.text
   if(e.type==='turn.completed'){
    complete=true
    const n=e.usage?.input_tokens+e.usage?.output_tokens
    if(Number.isFinite(n))tokens=n
   }
  }else if(id===1&&e.event==='result'){
   complete=e.result?.status==='SUCCESS'
   text=e.result?.response;tokens=e.result?.usage?.total_tokens??null
  }else if(id===2&&e.type==='result'){
   complete=e.status==='success';tokens=e.stats?.total_tokens??null
  }else if(id===2&&e.type==='message'&&e.role==='assistant')text+=e.content
 }
 check(complete&&typeof text==='string'&&text.trim(),'응답이 완료되지 않았습니다. CLI 로그인과 권한을 확인하세요.')
 return {text,tokens}
}
function profile(id,tmp){
 const allowed=[bin,path.join(home,'.local/lib/node_modules'),id===0?home+'/.codex':id===1?home+'/.gemini/antigravity-cli':home+'/.gemini']
 const sub=p=>'(subpath '+JSON.stringify(p)+')'
 return '(version 1)(allow default)(deny file-write*)(deny file-read-data (subpath "/Users") (subpath "/Volumes") (subpath "/private/tmp") (subpath "/private/var/folders"))(allow file-read-data '+
 ['/bin','/sbin','/System','/private/var/db/dyld','/usr','/opt/homebrew','/Library/Apple','/private/etc','/private/var/db/timezone','/dev',...allowed].map(sub).join(' ')+
 ')(allow file-read-data file-write* '+sub(tmp)+' '+sub(allowed[2])+(id===1?' '+sub(home+'/.gemini/config/projects'):'')+' (literal "/dev/null"))(deny appleevent-send)'
}
let active,shared
const guest=require('./guest.cjs')
async function run({id,prompt,timeout,probe}){
 check(!active,'다른 요청이 진행 중입니다.')
 check(Number.isInteger(id)&&tools[id]&&id>=0&&id<3,'CLI를 찾을 수 없습니다.')
 check(typeof prompt==='string'&&prompt.length<=60000,'공유 내용을 줄여 주세요.')
 const tmp=fs.realpathSync(fs.mkdtempSync('/private/tmp/maestro-'))
 const args=[['exec','--json','--sandbox','read-only','--ephemeral','--skip-git-repo-check','-'],
 ['--mode','plan','--sandbox','--disable-slash-commands','--input-format','stream-json','--output-format','stream-json'],
 ['--approval-mode','plan','--output-format','stream-json','-p','Read the request from stdin.']][id]
 try{return await new Promise((resolve,reject)=>{
  const child=spawn('/usr/bin/sandbox-exec',['-p',profile(id,tmp),tools[id],...(probe?['--version']:args)],{
   cwd:tmp,detached:true,env:{PATH:bin+':/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin',HOME:home,TMPDIR:tmp,LANG:'en_US.UTF-8',USER:os.userInfo().username}
  })
  let out='',reason='',err=''
  active=message=>{reason=message;if(child.pid)try{process.kill(-child.pid,'SIGKILL')}catch{}}
  const timer=setTimeout(()=>active('제한 시간이 지났습니다.'),Math.min(timeout||60000,60000))
  child.stdout.setEncoding('utf8').on('data',s=>{out+=s;if(out.length>4000000)active('응답 크기를 초과했습니다.')})
  child.stderr.on('data',s=>{if(err.length<8192)err+=s})
  child.on('error',()=>{reason='실행 실패'})
  child.stdin.on('error',()=>{})
  child.on('close',code=>{
   clearTimeout(timer);active=null
   try{
    check(!reason,reason)
    if(err.includes('IneligibleTierError'))throw Error('이 계정은 Gemini CLI를 지원하지 않습니다. Gemini 앱을 이용하세요.')
    check(code===0,/permitted|denied|sandbox/i.test(err)?'격리 환경에서 접근이 거부됐습니다. 직접 전달을 이용하세요.':'CLI 실행 실패 · 터미널에서 로그인 및 설정을 확인하세요.')
    resolve(probe?out.trim().slice(0,80):parse(id,out))
   }catch(e){reject(e)}
  })
  child.stdin.end(probe?'':id===1?JSON.stringify({event:'user',message:{content:prompt}})+'\n':prompt)
 })}finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
function service(dir){
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const db=new DatabaseSync(path.join(dir,'maestro.sqlite'))
 db.exec('CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY,value TEXT)')
 const get=k=>db.prepare('SELECT value FROM state WHERE key=?').get(k)?.value
 const put=(k,v)=>db.prepare('INSERT OR REPLACE INTO state VALUES(?,?)').run(k,v)
 let root,pattern
 const code=/\.(swift|kt|dart|m?js|jsx|ts|tsx|css|html|py|go|rs|java|cpp|h|c|txt|vue|rb|sql)$/i
 function file(name){
  check(root&&fs.realpathSync(root)===root,'보관함을 다시 연결하세요.')
  check(typeof name==='string'&&pattern.test(name)&&!name.includes('\0'),'허용되지 않은 파일입니다.')
  let p=root
  for(const part of name.split('/')){
   check(part&&!part.startsWith('.'),'숨김 경로는 사용할 수 없습니다.')
   p=path.join(p,part)
   const stat=fs.lstatSync(p,{throwIfNoEntry:false})
   check(!stat||(!stat.isSymbolicLink()&&(stat.isDirectory()||stat.isFile()&&stat.nlink===1)),'외부 링크는 사용할 수 없습니다.')
  }
  return p
 }
 function list(){
  const files=[]
  function walk(p){
   for(const d of fs.readdirSync(p,{withFileTypes:true})){
    if(d.name.startsWith('.')||['node_modules','dist','build'].includes(d.name))continue
    const f=path.join(p,d.name)
    if(d.isDirectory())walk(f)
    else if(d.isFile()&&pattern.test(f))files.push(path.relative(root,f))
   }
  }
  if(root){check(fs.realpathSync(root)===root,'보관함 경로가 변경되었습니다.');walk(root)}
  return {root,files:files.sort()}
 }
 return async(op,a={})=>{
  const project=['project','sources','source','apply','editor'].includes(op)
  const key=project?'project':'root'
  root=get(key)
  pattern=project?code:/\.md$/i
  switch(op){
   case 'addresses':return guest.interfaces()
   case 'host':{
    check(!shared,'다른 방에서 공유 중입니다.')
    shared=await guest.createRoom(a)
    return {link:shared.link,expires:shared.expires,fingerprint:shared.fingerprint}
   }
   case 'poll':return shared?.poll()||{closed:true}
   case 'admit':shared?.admit(a.id);return true
   case 'remove':shared?.remove(a.id);return true
   case 'publish':shared?.publish(a.author,a.text);return true
   case 'end':shared?.close();shared=null;return true
   case 'init':return {value:get('app'),tools:tools.map(Boolean),root,project:get('project')}
   case 'store':put('app',a.value);return true
   case 'project':case 'folder':{
    const old=root
    try{root=fs.realpathSync(a.root)
     check(root!=='/'&&root!==home&&!root.split('/').some(part=>part.startsWith('.')),'개별 작업 폴더를 선택하세요.')
     const result=list();put(key,root);return result}
    catch(e){root=old;throw e}
   }
   case 'sources':case 'list':return list()
   case 'source':case 'read':{
    const p=file(a.name)
    check(fs.statSync(p).size<4000000,'4MB 이하의 파일만 열 수 있습니다.')
    const data=fs.readFileSync(p)
    return {body:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(data),hash:hash(data)}
   }
   case 'apply':case 'save':{
    if(project)check(a.hash,'기존 파일을 먼저 여세요.')
    check(typeof a.body==='string','잘못된 내용입니다.')
    const p=file(a.name),data=Buffer.from(a.body)
    check(data.length<4000000,'4MB 이하로 저장하세요.')
    if(!a.hash)fs.writeFileSync(p,data,{flag:'wx',mode:0o600})
    else{
     const tmp=path.join(path.dirname(p),'.'+crypto.randomUUID())
     fs.writeFileSync(tmp,data,{flag:'wx',mode:0o600})
     try{
      const prev=fs.readFileSync(file(a.name))
      check(hash(prev)===a.hash,'다른 곳에서 변경됐습니다. 비교하거나 새 사본으로 저장하세요.')
      fs.writeFileSync(path.join(dir,a.hash+'.bak'),prev,{mode:0o600})
      check(hash(fs.readFileSync(file(a.name)))===a.hash,'파일이 변경되었습니다.')
      fs.chmodSync(tmp,fs.statSync(p).mode&0o777);fs.renameSync(tmp,p)
     }finally{fs.rmSync(tmp,{force:true})}
    }
    return {hash:hash(data)}
   }
   case 'editor':{
    spawn('/usr/bin/open',['-t',file(a.name)],{stdio:'ignore'});return true
   }
   case 'open':{
    const p=file(a.name)
    const url='obsidian://open?path='+encodeURIComponent(p)
    spawn('/usr/bin/open',[url],{stdio:'ignore'});return true
   }
   case 'run':return run(a)
   case 'stop':active?.('중단했습니다.');return true
   default:throw Error('지원하지 않는 요청입니다.')
  }
 }
}
module.exports={parse,service,profile}
if(require.main===module){
 process.umask(0o077)
 const api=service(process.argv[2])
 const input=require('node:readline').createInterface({input:process.stdin})
 input.on('line',async line=>{
  const {id,op,args}=JSON.parse(line)
  const send=data=>process.stdout.write(JSON.stringify({id,...data})+'\n')
  try{send({result:await api(op,args)})}catch(e){send({error:e.code==='EEXIST'?'같은 이름이 있습니다.':e.message})}
 })
 input.on('close',()=>{shared?.close();active?.('종료')})
}
