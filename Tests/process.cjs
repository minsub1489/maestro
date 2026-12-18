const fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict'),test=require('node:test')
test('isolated CLI adapter sends stdin, stops, expires and recovers',async t=>{
 const dir=fs.mkdtempSync('/private/tmp/maestro-proc-')
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 process.env.HOME=dir
 fs.mkdirSync(dir+'/.local/bin',{recursive:true})
 for(const name of ['codex','agy'])fs.writeFileSync(dir+'/.local/bin/'+name,`#!/bin/sh
if [ "$1" = "--version" ];then echo test; exit 0;fi
request=$(/bin/cat)
case "$request" in
  slow) /bin/sleep 6 ;;
  *event*) echo '{"event":"result","result":{"response":"agy","status":"SUCCESS","usage":{"total_tokens":7}}}' ;;
  *) echo '{"type":"item.completed","item":{"type":"agent_message","text":"codex"}}'; echo '{"type":"turn.completed","usage":{"input_tokens":4,"output_tokens":2}}' ;;
esac
`,{mode:0o700})
 assert.equal(os.homedir(),dir)
 const api=require('../App/service.cjs').service(dir)
 const run=(prompt,timeout=3000,id=0)=>api('run',{id,timeout,prompt})
 assert.equal(await api('run',{id:0,probe:true,prompt:''}),'test')
 assert.deepEqual(await run('test'),{text:'codex',tokens:6})
 await assert.rejects(run('slow',100),/제한/)
 const busy=run('slow')
 await assert.rejects(run('test'),/진행/)
 await api('stop')
 await assert.rejects(busy,/중단/)
 assert.deepEqual(await run('hello',3000,1),{text:'agy',tokens:7})
})
