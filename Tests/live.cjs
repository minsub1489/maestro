const {service}=require('../App/service.cjs')
const fs=require('fs'),os=require('os')
if(process.env.MAESTRO_LIVE!=='1')throw Error('Set MAESTRO_LIVE=1 to authorize a test request per CLI.')
const dir=fs.mkdtempSync(os.tmpdir()+'/maestro-live-')
const api=service(dir)
;(async()=>{
 for(const id of process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2]){
  const cli=['Codex','Antigravity','Gemini'][id]
  try{
   const r=await api('run',{id,prompt:'Connection check. Do not use any tools or read files. Reply only with ROUNDTABLE_OK.'})
   console.log(cli,r.text.includes('ROUNDTABLE_OK')?'OK':'Unexpected response',r.tokens)
  }catch(e){console.log(cli,e.message);process.exitCode=1}
 }
 fs.rmSync(dir,{recursive:true,force:true})
})()
