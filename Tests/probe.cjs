const {service,profile}=require('../App/service.cjs'),fs=require('fs'),os=require('os'),cp=require('child_process')
const dir=fs.mkdtempSync(os.tmpdir()+'/probe-'),api=service(dir)
;(async()=>{
 for(let id=0;id<3;id++){
 const r=cp.spawnSync('/usr/bin/sandbox-exec',['-p',profile(id,'/private/tmp/example'),'/bin/cat',__filename])
 console.log('blocked',r.status,r.signal,r.stderr.toString().slice(0,150))
 try{console.log(id,await api('run',{id,prompt:'',probe:true,timeout:10000}))}catch(e){console.log(id,e.message)}
 }
})()
