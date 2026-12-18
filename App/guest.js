const $=s=>document.querySelector(s),statusEl=$('#status')
const key=location.hash.slice(1)
if(key)sessionStorage.removeItem('guest')
history.replaceState(null,'','/')
let token=sessionStorage.getItem('guest'),after=0
async function request(op,args={}){
 const response=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(op==='join'?key:token)},body:JSON.stringify({op,...args})})
 if(!response.ok)throw Error(String(response.status))
 return response.json()
}
$('#join').onsubmit=async e=>{
 e.preventDefault()
 try{
  token=(await request('join',{name:$('input').value})).token
  sessionStorage.setItem('guest',token);poll()
 }catch{statusEl.textContent='링크와 이름을 확인하세요. 같은 이름으로 두 번 입장할 수 없습니다.'}
}
async function poll(){
 $('#join').hidden=true;$('#join').style.display='none'
 try{
  const state=await request('read',{after})
  if(state.approved){
   $('h1').textContent=state.name;document.querySelector('header span').textContent='게스트 · '+state.name.slice(0,14)
   statusEl.textContent='참여 중 · AI 질문은 방장 승인 후 실행됩니다.'
   $('footer').hidden=false
   const bottom=document.documentElement.scrollHeight-scrollY-innerHeight<100
   for(const m of state.messages){
    const art=document.createElement('article'),b=document.createElement('b')
    b.textContent=m.author+(m.kind==='ask'?' · AI 질문 요청':'')
    art.append(b,document.createTextNode(m.text));$('section').append(art);after=m.seq
   }
   if(bottom&&state.messages.length)window.scrollTo(0,document.documentElement.scrollHeight)
  }else statusEl.textContent='방장의 승인을 기다리고 있습니다.'
 }catch(e){
  statusEl.textContent='회의 연결이 끊겼습니다.'
  $('footer').hidden=true
  if(e.message==='403'){sessionStorage.removeItem('guest');return}
 }
 setTimeout(poll,1400)
}
async function send(op){
 const input=$('textarea'),text=input.value.trim()
 if(!text)return
 try{await request(op,{text});if(input.value.trim()===text)input.value=''}catch{statusEl.textContent='전송하지 못했습니다. 잠시 후 다시 시도하세요.'}
}
$('#say').onclick=()=>send('say')
$('#ask').onclick=()=>send('ask')
if(token)poll()
