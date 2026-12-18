const {chromium}=require('playwright'),{service}=require('../App/service.cjs')
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
 const dir=fs.mkdtempSync('/private/tmp/maestro-ui-'),root=dir+'/vault'
 fs.mkdirSync(root);fs.writeFileSync(root+'/app.ts','const n=1')
 const api=service(dir),browser=await chromium.launch(),calls=[],errors=[]
 try{
 const page=await browser.newPage({viewport:{width:1360,height:860}})
 page.setDefaultTimeout(3000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.exposeFunction('bridge',async({op,args})=>{
  if(op==='run'){
   calls.push(args)
   await new Promise(r=>setTimeout(r,180))
   return {text:'응답 '+calls.length,tokens:15}
  }
  if(op==='folder'||op==='project')return api(op,{root})
  if(op==='init')return {...await api(op),tools:[true,true,true]}
  return api(op,args)
 })
 await page.addInitScript(()=>window.webkit={messageHandlers:{native:{postMessage:window.bridge}}})
 await page.goto(require('url').pathToFileURL(path.resolve('dist/MAESTRO.app/Contents/Resources/index.html')).href)
 const click=s=>page.click(s),fill=(s,t)=>page.fill(s,t)
 await page.waitForSelector('#start')
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await page.screenshot({path:'review/app.png'})
 await click('#invite');await click('dialog input[value="4"]');await click('#ok')
 await click('#paste');await click('#pick4');await fill('dialog textarea','<b>수동</b>');await click('#ok')
 const start=async()=>{await click('#start');await fill('dialog textarea','모바일 검색');await click('#agree');await click('#ok')}
 await start();await page.waitForSelector('#stop');await click('#stop');await page.waitForTimeout(300);assert.equal(calls.length,1)
 await start();await page.waitForSelector('#state:has-text("답변 4개")')
 assert.equal(calls.length,5);assert(calls[2].prompt.includes('응답 2'));assert(!calls[2].prompt.includes('수동'))
 await click('aside #minutes');await click('#ok');await click('#folder');await page.waitForSelector('#note')
 await click('#save');await fill('dialog input','테스트.md');await click('#ok')
 await page.waitForSelector('#n0')
 assert(fs.readFileSync(root+'/테스트.md','utf8').includes('응답 5'))
 await page.locator('#note').selectText();await click('#share');await click('#ok')
 await page.waitForTimeout(200);await page.reload();await page.waitForSelector('#input')
 assert((await page.inputValue('#input')).includes('응답 5'))
 await click('#usage');assert((await page.innerText('.stats')).includes('60'))
 await click('#agents');await click('#add');await fill('dialog input','새 에이전트');await click('#ok')
 await click('#dm6');await fill('#input','요청');await click('#send');await click('#cancel')
 await click('#work');await click('#code');await click('#project');await click('#src0')
 await fill('#note','const n=2');await click('#review');await click('#ok')
 await page.waitForSelector('dialog',{state:'hidden'})
 assert.equal(fs.readFileSync(root+'/app.ts','utf8'),'const n=2')
 assert.deepEqual(errors,[]);console.log('UI passed')
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})()
