const icons={"SquareTerminal":"<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>","Orbit":"<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\"/><path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/>","Asterisk":"<path d=\"M12 6v12\"/><path d=\"M17.196 9 6.804 15\"/><path d=\"m6.804 9 10.392 6\"/>","Waves":"<path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/>","Leaf":"<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\"/><path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\"/>","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","UserRound":"<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>","Bot":"<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","FileText":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","Blocks":"<path d=\"M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2\"/><rect x=\"14\" y=\"2\" width=\"8\" height=\"8\" rx=\"1\"/>","ChartNoAxesColumn":"<path d=\"M5 21v-6\"/><path d=\"M12 21V3\"/><path d=\"M19 21V9\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","Hash":"<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>","Menu":"<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>","UserRoundPlus":"<path d=\"M2 21a8 8 0 0 1 13.292-6\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M19 16v6\"/><path d=\"M22 19h-6\"/>","Play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","PanelRight":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/>","Pin":"<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>","AtSign":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8\"/>","ArrowUp":"<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","ArrowUpRight":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","Square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","Send":"<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/><path d=\"m21.854 2.147-10.94 10.939\"/>","Download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","MessageSquare":"<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\"/>"};
const $=s=>document.querySelector(s),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
const btn=(id,k,t='',cl='',title=t)=>'<button id="'+id+'" class="'+cl+'" aria-label="'+esc(title)+'">'+(k?icon(k):'')+t+'</button>';
const avatars=new Map(Object.entries({'나':'Maestro-Profile',Codex:'Codex',Antigravity:'Antigravity',dot:'dot',muse:'Muse','피클':'Pickle','Gemini Agent':'Gemini'}).map(([k,v])=>[k,'assets/'+v+'.png']))
function ava(i){
 const name=i<0?'나':agents[i][0],src=avatars.get(name);
 if(!src)return '<span class="ava" style="--bg:#e3eee7;--fg:#276245">'+icon('Bot')+'</span>';
 return '<span class="ava official"><img alt="" src="'+src+'"></span>';
}
const nav=$('nav'),main=$('main'),dlg=$('dialog');
function side(){
const work=view==='work';
nav.innerHTML='<div class="brand row"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"> <path fill="#FFE298" d="M3 18Q2.5 15 5 16.7L20 27 30.5 10Q32 7.6 33.5 10L44 27 59 16.7Q61.5 15 61 18L55 44H9ZM10.2 49H53.8L53 52.5Q52.5 54 51 54H13Q11.5 54 11 52.5Z"/></svg><span class="wordmark">MAESTRO</span></div><div class="switch">'+btn('work','NotebookPen','내 작업',work?'on':'')+btn('hub','Bot','에이전트',work?'':'on')+'</div>'+
(work?workNav():
btn('agents','Blocks','에이전트 관리',view==='agents'?'active':'')+btn('usage','ChartNoAxesColumn','사용량',view==='usage'?'active':'')+'<div class="row spread label">대화방'+btn('new','Plus','','','새 대화방')+'</div>'+rooms.map((r,i)=>btn('r'+i,'Hash','<span class="cut">'+esc(r.name)+'</span>',view==='room'&&r===room?'active':'',r.name)).join(''))+
'<div class="bottom"><small>'+esc(running?running.room.name+' · 진행 중':'이 Mac에 저장됨')+'</small></div>';
}
function head(title,buttons=''){return '<header>'+btn('menu','Menu','','mobile','메뉴')+'<h1 class="cut">'+esc(title)+'</h1>'+buttons+'</header>'}
function render(){
side();$('#shade').className='';nav.className='';
if(view==='work')return workPage();
if(view==='agents')return agentPage();
if(view==='usage')return usagePage();
main.innerHTML=head(room.name,btn('invite','UserRoundPlus','<span class="wide">초대</span>','','초대')+btn('start','Play','회의 시작','primary')+btn('info','PanelRight','','narrow','방 정보'))+
'<div class="layout"><div class="chat">'+(room.agenda?'<div class="pin">'+icon('Pin')+'<b>안건</b> <span class="cut">'+esc(room.agenda)+'</span></div>':'')+'<div id="feed" role="log"></div><div id="state" aria-live="polite"></div><div class="composer"><textarea rows="2" id="input" aria-label="메시지" placeholder="메시지를 입력하거나 @로 지정하세요"></textarea><div class="row">'+btn('mention','AtSign','','','대상 지정')+btn('attach','FileText','노트 가져오기','muted')+btn('send','ArrowUp','','primary','보내기')+'</div></div></div><aside></aside></div>';
$('#input').value=room.draft;$('#input').oninput=e=>{room.draft=e.target.value;persist()};
$('#input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();send()}};
feed();rail();state();
}
function modal(title,content,action,fn){
dlg.innerHTML='<h2>'+title+'</h2>'+content+'<div role="alert" hidden></div><footer>'+btn('cancel',null,'닫기')+(action?btn('ok',null,action,'primary'):'')+'</footer>';dlg.showModal();if(action)$('#ok').onclick=()=>{if(fn()!==false){dlg.close();persist()}};
}
function fail(t){const e=$('dialog [role=alert]');e.hidden=false;e.textContent=t;return false}
function create(isAgent){
modal(isAgent?'에이전트 추가':'새 대화방','<input type="text" maxlength="70" aria-label="이름" placeholder="이름">'+(isAgent?'<small>직접 전달로 추가합니다. 설정에서 실행 방식을 변경할 수 있습니다.</small>':'<small>Codex와 Antigravity가 참여합니다.</small>'),'추가',()=>{
const v=$('dialog input').value.trim();if(!v)return fail('이름을 입력하세요.');
if((isAgent?agents.map(a=>a[0]):rooms.map(r=>r.name)).some(n=>n.toLowerCase()===v.toLowerCase()))return fail('이미 사용 중인 이름입니다.');
if(isAgent)agents.push([v,null,'']);else{room=mkRoom(v);rooms.push(room);view='room'}render()})
}
function invite(){
const others=agents.map((a,i)=>i).filter(i=>!room.members.includes(i));
modal('에이전트 초대',others.length?'<p class="muted">이전 대화는 공유하지 않습니다.</p>'+others.map(i=>'<label class="row"><input type="checkbox" value="'+i+'">'+ava(i)+esc(agents[i][0])+'<small>'+mode(i)+'</small></label>').join(''):'<p>모두 참여하고 있습니다.</p>',others.length?'초대':'',()=>{
const ids=[...dlg.querySelectorAll(':checked')].map(e=>+e.value);if(!ids.length)return fail('초대할 에이전트를 선택하세요.');room.members.push(...ids);persist();rail()})
}
function choose(paste){
const list=room.members;
modal(paste?'답변 직접 추가':'답변할 에이전트',list.map(i=>btn('pick'+i,null,ava(i)+esc(agents[i][0])+' · '+mode(i),'link',agents[i][0])).join('')||'<p>직접 전달할 에이전트를 먼저 초대하세요.</p>');
list.forEach(i=>$('#pick'+i).onclick=()=>{dlg.close();if(!paste){$('#input').value=room.draft='@'+agents[i][0]+' '+room.draft;$('#input').focus();return}
modal(esc(agents[i][0])+' 답변','<textarea rows="5" aria-label="직접 가져온 답변" placeholder="가져온 답변을 붙여 넣으세요"></textarea>','추가',()=>{let t=$('dialog textarea').value.trim();if(!t)return fail('답변을 입력하세요.');append(room,i,t,null,'직접 추가')})})
}
function go(v){view=v;week=false;render()}
function closePanels(){nav.className='';$('#shade').className='';if($('aside'))$('aside').className=''}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open)closePanels()});
$('#shade').onclick=closePanels;
