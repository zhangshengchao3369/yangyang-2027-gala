'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(label,id,cls='primary')=>'<button class="btn '+cls+'" id="'+id+'">'+label+'</button>';
const program=[
 ['20:00','开场致辞',10,'opening',0],
 ['20:10','第一轮抽奖',5,'draw-one',1],
 ['20:15','代表分享',20,'speakers',2],
 ['20:35','才艺展示',20,'show',4],
 ['20:55','游戏环节',20,'games',5],
 ['21:15','第二轮抽奖',5,'draw-two',3],
 ['21:20','收尾环节',10,'blessings',6]
];
const games=[
 {id:'picture',name:'看图猜谐音梗',start:'20:55',end:'21:00',minutes:5,people:5,rounds:5,art:0,
 rule:'每组看一张图，限时 1 分钟。组员可以讨论，由一人说出「我们组的答案是……」。每组只答一次，答错或超时换组。'},
 {id:'memory',name:'记忆力大作战',start:'21:00',end:'21:05',minutes:5,people:5,rounds:5,art:1,
 rule:'每轮 1 分钟。先看图 10 秒，不能截图。图片消失后听问题，组内讨论，由一人说出「我们组的答案是……」。每组只答一次，答错或超时换组。'},
 {id:'relay',name:'接歌大作战',start:'21:05',end:'21:15',minutes:10,people:10,rounds:2,art:3,
 rule:'主持人给出起始字或唱一句。按 1 至 10 号循环，用上一句的尾字或词开头接唱另一首歌。每人想 15 秒，接不上喊「过」，下一位沿用上一个有效尾字。每组 5 分钟，接对至少 6 首就获胜。'}
];
const tiers=['三羊开泰奖','喜气洋洋奖','得意洋洋奖','神采飞扬奖'];
const stages=['第一轮抽奖','才艺展示','游戏环节','第二轮抽奖'];
// 奖项序号、礼品、第一轮、才艺、游戏、第二轮
const gifts=[
 [0,'小羊玩偶',3,2,3,2],
 [0,'办公座椅靠垫',3,1,4,2],
 [0,'护颈枕',3,1,4,2],
 [1,'眼罩',15,0,25,10],
 [1,'解压 26 按键小礼物',5,0,10,5],
 [1,'手套',5,0,10,5],
 [1,'2027 羊年台历',0,0,10,0],
 [2,'普通 2027 年台历',18,0,4,18],
 [2,'羊年新年窗户贴纸',10,0,0,10],
 [3,'羊年冰箱贴',25,0,0,25],
 [3,'钥匙扣',50,0,0,50]
];
const sum=a=>a.reduce((n,x)=>n+x,0);
const totals=stages.map((s,i)=>sum(gifts.map(row=>row[2+i])));
const byTier=tiers.map((name,i)=>gifts.filter(g=>g[0]===i));
const prizes=byTier.map((items,i)=>{
 const split=stages.map((s,j)=>sum(items.map(g=>g[j+2])));
 return [tiers[i],sum(split),items.map(g=>[g[1],sum(g.slice(2))]),stages.map((s,j)=>split[j]?s+' '+split[j]+' 份':'').filter(Boolean).join('　·　')];
});
prizes.push(['阳光普照奖',343,[['新年快乐冰箱贴',343]],'收尾时发放，全员每人一份，已获其他奖品的同学也能领取。']);
for(let i=0;i<40;i++){
 const el=document.createElement('i'),size=1+Math.random()*1.9;
 el.style.cssText='width:'+size+'px;height:'+size+'px;top:'+Math.random()*89+'%;left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*4+'s;animation-duration:'+(2+Math.random()*3)+'s';
 $('.glimmer').append(el);
}
const menu=$('.menu');
function toggleNav(open){$('nav').classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.innerHTML=icon(open?'x':'menu')}
menu.onclick=()=>toggleNav(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{
 if(!e.target.closest('.menu'))toggleNav(false);
 const link=e.target.closest('[data-prize]');if(link)showPrize(+link.dataset.prize);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleNav(false)});

$('.prizetabs').innerHTML=prizes.map(([name,n],i)=>'<button data-prize="'+i+'">'+name+'<span>'+n+' 份</span></button>').join('');
function showPrize(i){
 const [name,n,items,words]=prizes[i];
 $$('.prizetabs button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('#prizeitems').innerHTML='<div class="giftname"><span class="asset a'+[7,1,3,6,1][i]+'"></span><div>'+name+'<strong>'+(i===4?'全员每人一份':n+' 份好礼')+'</strong></div></div><div class="giftinfo"><ul>'+items.map(([g,c])=>'<li>'+g+'<b>× '+c+'</b></li>').join('')+'</ul><p class="small">'+words+'</p></div>';
}
showPrize(0);
const modal=$('#modal'),view=$('#view');let cleanup=()=>{};
function openModal(html,wide=false){
 modal.classList.toggle('wide',wide);view.innerHTML=html;modal.showModal();$('#modalScroll').scrollTop=0;
}
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.onclose=()=>{cleanup();cleanup=()=>{};view.innerHTML=''};
let noticeTimer;
function notice(t){const el=$('#toast');(modal.open?modal:document.body).append(el);el.textContent=t;el.className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{el.className='';document.body.append(el)},2700)}
function download(name,text,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
const inviteText='喜气羊羊 · 2027 线上元旦晚会\n2026 年 12 月 30 日（周三）20:00–21:30（北京时间）\n谢谢你这一年的付出！邀请你和大家一起回顾这一年，听听大家的故事，看看才艺表演，再来一场新年游戏。12 月 30 日，我们线上见！';
$('#invite').onclick=()=>{
 openModal('<section class="ticket"><div><img src="title.png" alt="喜气羊羊"></div><h3 id="modalTitle">2027 线上元旦晚会邀请函</h3><p>亲爱的同学，辛苦了一年，今晚一起放松一下吧！<br>听听彼此的故事，看看伙伴们藏了一年的才艺，<br>再用一场接歌大作战迎接新年。</p><div class="info">2026 年 12 月 30 日 · 周三<br>20:00 – 21:30 &nbsp; 北京时间 · 线上相聚</div><p>343 位同学，90 分钟。我们线上见！</p><div class="row">'+btn('复制邀请文案','copy')+'</div></section>');
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(inviteText);notice('已复制邀请文案')}catch{if(!$('#fallback'))view.insertAdjacentHTML('beforeend','<textarea readonly id="fallback" rows="5"></textarea>');$('#fallback').value=inviteText;$('#fallback').select();notice('已选中文案，请手动复制')}};
};
const puzzles=[
 ['🐑 🐑 🐑 ☀️','四字新年祝福，开头是数字','三阳开泰','三只羊谐音「三阳」，旭日升起，迎接新气象。'],
 ['🐝 🐝 🔥 🔥','四字成语，形容做事很有干劲','风风火火','「蜂」和「风」同音。'],
 ['📅 📅 🈶 🐟','四个字，祝大家每年都有富余','年年有余','两本年历代表年年，「鱼」和「余」同音。'],
 ['💰 🛣️ 🈚️ 📏','四个字，形容未来大有可为','前途无量','钱、途、无、量。'],
 ['💯 🍐 挑 1️⃣','四个字，形容特别出众','百里挑一','「梨」谐音「里」，从一百个里选一个。']
];
function shuffle(src){
 const a=src.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a;
}
function roundTitle(i,total){return '<div class="small">第 '+(i+1)+' 组　/　共 '+total+' 组</div>'}
function punGame(z){
 let i=0;
 const rounds=games[0].rounds;
 function ask(){
  const [pic,hint,ans,why]=puzzles[i];
  z.innerHTML=roundTitle(i,rounds)+'<div class="question">'+pic+'</div><p>'+hint+'</p><div id="result" aria-live="polite"></div><div class="row">'+btn('揭晓答案','reveal')+btn(i===rounds-1?'重新开始':'下一组','next','outline')+'</div>';
  $('#reveal').onclick=()=>{$('#result').innerHTML='<p class="answer">'+ans+'</p><div class="small">'+why+'</div>';$('#reveal').disabled=true};
  $('#next').onclick=()=>{i=(i+1)%rounds;ask()};
 }ask();
}
function memoryGame(z){
 const pics=Array.from(['🎁','🧤','🐑','🎤','🍎','☃️','🍊','🎀','🔔','🧸','🎈','⏰','🧁','🐼','🎧','⚽️']);
 let i=0,hideBoard=null,targets=[],boards=[];
 const rounds=games[1].rounds;
 function newSet(){
  targets=shuffle([...Array(9).keys()]).slice(0,rounds);
  boards=targets.map((target,k)=>{const objects=shuffle(pics.filter(p=>p!==pics[k])).slice(0,8);objects.splice(target,0,pics[k]);return objects});
 }
 function ready(){
  z.innerHTML=roundTitle(i,rounds)+'<p>记住物品的位置。图片将在 10 秒后隐藏。</p><div class="row">'+btn('开始看图','start')+'</div>';
  $('#start').onclick=start;
 }
 function start(){
  const idx=targets[i],items=boards[i];
  const board='<div class="mboard">'+items.map(v=>'<span>'+v+'</span>').join('')+'</div>';
  z.innerHTML=roundTitle(i,rounds)+board;
  hideBoard=setTimeout(()=>{
   hideBoard=null;
   z.innerHTML=roundTitle(i,rounds)+'<p>第 '+(Math.floor(idx/3)+1)+' 行第 '+(idx%3+1)+' 列是什么？</p><div class="row">'+btn('揭晓答案','memReveal')+'</div>';
   $('#memReveal').onclick=()=>{
    z.innerHTML=roundTitle(i,rounds)+'<div class="answer">答案　'+items[idx]+'</div>'+board+btn(i===rounds-1?'重新开始':'下一组','again','outline');
    z.querySelectorAll('.mboard span')[idx].classList.add('correct');
    $('#again').onclick=()=>{i=(i+1)%rounds;if(!i)newSet();ready()};
   }
  },10000);
 }
 newSet();ready();
 return ()=>{if(hideBoard!==null){clearTimeout(hideBoard);hideBoard=null;ready()}};
}
function relayGame(z){
 let i=0;
 const turns=[[],[]];
 function show(){
  const actions=turns[i],n=actions.filter(Boolean).length,win=n>=6;
  z.innerHTML='<div class="team-switch">'+turns.map((a,k)=>'<button data-team="'+k+'" aria-pressed="'+(i===k)+'">第 '+(k+1)+' 组</button>').join('')+'</div>'+
   '<p aria-live="polite" class="relay-total"><b>'+n+'</b> / 6 首</p><p>'+(win?'挑战成功！全组 10 人获得抽奖机会。':'请 '+(actions.length%10+1)+' 号接唱'+(actions.length&&actions.at(-1)===false?'，沿用上一有效尾字。':'。'))+'</p>'+
   '<div class="row">'+(win?'':btn('接上了','pass')+btn('过','skip','outline'))+(actions.length?'<button class="inset" id="undoTurn">撤销上次</button>':'')+'</div>';
  z.querySelectorAll('[data-team]').forEach(b=>b.onclick=()=>{i=Number(b.dataset.team);show()});
  if(!win){$('#pass').onclick=()=>{actions.push(true);show()};$('#skip').onclick=()=>{actions.push(false);show()}}
  if(actions.length)$('#undoTurn').onclick=()=>{actions.pop();show()};
 }show();
}
const stage=$('main'), navigation=$$('#links a');
const pageLabels=[],hashList=[],chapters=[],parents=[];
const frame=(id,title,parent,el)=>{
 const i=chapters.length;
 el.dataset.id=id;el.setAttribute('role','group');el.setAttribute('aria-label',title);el.setAttribute('aria-roledescription','页面');
 el.inert=true;pageLabels.push(title);hashList.push('#'+id);chapters.push(el);parents.push('#'+parent);
 stage.append(el);return el;
};
function existing(id,name){return frame(id,name,id,$('#'+id).parentElement)}
function createPage(id,title,content,classes='',parent='program'){
 const item=document.createElement('div');
 item.className='page flow scene '+classes;
 item.innerHTML='<section class="wrap scene-inner" id="'+id+'">'+content+'</section>';
 return frame(id,title,parent,item);
}
const navTo=(dest,label,kind='outline')=>'<a class="btn '+kind+'" href="#'+dest+'">'+label+'</a>';
const timeTag=(from,end)=>'<div class="duration">'+icon('time')+'<time>'+from+' – '+end+'</time></div>';
const stageArt=i=>'<div class="spotlight" aria-hidden="true"><div class="orbits"></div><span class="asset a'+i+'"></span></div>';
const action=(label,index)=>'<button class="btn primary" data-award="'+index+'">'+icon('gift')+label+'</button>';
const fmt=n=>String(n).padStart(2,'0');
function speech(id,title,start,end,art,copy){
 createPage(id,title,'<div class="scene-text">'+timeTag(start,end)+'<h2>'+title+'</h2><p class="copy">'+copy+'</p></div>'+stageArt(art),'speech');
}
function award(round){
 const first=round===0,idx=first?1:5;
 const [start,title,,,art]=program[idx];
 const amounts=byTier.map(items=>sum(items.map(g=>g[round+2])));
 const page=createPage(program[idx][3],title,'<div class="scene-text">'+timeTag(start,program[idx+1][0])+'<h2>'+title+'</h2><p class="lead">小程序抽奖　·　'+totals[round]+' 名</p><p class="copy">'+(first?'全体同学均可参与，每人一次抽奖机会。':'仅限尚未中奖的同学参与，请留意小程序的开奖结果。')+'</p><ul class="loot">'+amounts.map((count,i)=>'<li><span>'+tiers[i]+'</span><strong>× '+count+'</strong></li>').join('')+'</ul><div class="stage-btns">'+action('登记抽奖结果',round)+'<button class="btn outline" data-plan>查看奖品明细</button></div></div>'+stageArt(art),'award');
 page.style.setProperty('--hue',first?'#f94a57':'#f99831');
}
const slots=['视频侧 · 管理代表','视频侧 · 审核代表','视频侧 · 标注代表','音频侧 · 管理代表','音频侧 · 审核代表','音频侧 · 标注代表','第一位表演者','第二位表演者','第三位表演者','第四位表演者'];
const refreshSlots=[];
function showcase(talks){
 const i=talks?2:3,offset=talks?0:6;
 const [start,title,,id,art]=program[i],order=talks?slots.slice(0,6):slots.slice(6);
 const desc=talks?'6 位代表依次上麦，用 3 分钟聊聊这一年的收获，送上新年祝福。':'4 位同学依次登台，每人含串场不超过 5 分钟。每位表演者都有一次抽奖机会。';
 const page=createPage(id,title,'<div class="scene-text">'+timeTag(start,program[i+1][0])+'<h2>'+title+'</h2><p class="lead current-act" aria-live="polite"></p><p class="copy">'+desc+'</p><div class="performers" role="group" aria-label="选择上麦顺序">'+order.map((label,n)=>'<button title="'+label+'" aria-label="'+label+'">'+(talks?label:'第 '+(n+1)+' 位')+'</button>').join('')+'</div>'+(talks?'':'<div class="stage-btns">'+action('登记才艺奖',1)+'</div>')+'</div>'+stageArt(art),'acts '+id);
 const people=[...page.querySelectorAll('.performers button')];
 let selected=0;
 function select(k,entries=[]){
  selected=k;
  const name=entries[offset+k];
  page.querySelector('.current-act').textContent=(talks?'有请 ':'掌声欢迎 ')+(name?(talks?order[k]+'　':'')+name:order[k]);
  people.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===k));b.onclick=()=>select(j,entries)});
 }
 refreshSlots.push(entries=>select(selected,entries));select(0);
}
existing('home','首页');
existing('program','晚会流程');
$('#timeline').innerHTML=program.map(([time,label,minutes,id,art])=>'<a class="stop" href="#'+id+'"><span class="asset a'+art+'"></span><span class="rail"></span><time>'+time+'</time><strong>'+label+'</strong><small>'+minutes+' 分钟</small></a>').join('');
$('#detail').outerHTML='<div class="run-actions">'+navTo('opening','开始晚会','primary')+navTo('prizes','查看全部好礼')+'</div>';
existing('prizes','新年好礼');
speech('opening','开场致辞','20:00','20:10',0,'回望这一年的团队成果，感谢每一位同学的付出。今晚，让我们一起迎接 2027 年！');
award(0);
showcase(true);
showcase(false);
existing('games','互动游戏');
$('#gamesList').innerHTML=games.map(g=>'<a href="#'+g.id+'" class="game"><span class="gameart g'+g.art+'"></span><span class="caption"><strong>'+g.name+'</strong><span class="small">'+g.people+' 人 × '+g.rounds+' 组<span>'+g.minutes+' 分钟</span></span></span></a>').join('');
const leaveGame=new Map();
games.forEach((g,i)=>{
 const page=createPage(g.id,g.name,
 '<div class="playcopy">'+timeTag(g.start,g.end)+'<h2>'+g.name+'</h2><p class="lead">'+g.people+' 人 × '+g.rounds+' 组　·　每组 '+g.minutes/g.rounds+' 分钟</p><p class="copy">'+g.rule+'</p><div class="game-prize">'+icon('gift')+(i===2?'挑战成功':'一人答对')+'，全组每人获得一次抽奖机会</div><div class="stage-btns"><button class="btn outline" data-group="'+i+'">抽取组员</button>'+action('登记游戏奖',2)+'</div></div>'+
 '<div class="playpanel"><div class="gameart g'+g.art+'"></div><div class="gamezone"></div></div>',
 'play-page play-'+i,'games');
 const onLeave=[punGame,memoryGame,relayGame][i](page.querySelector('.gamezone'));
 if(onLeave)leaveGame.set(page,onLeave);
});
award(3);
speech('blessings','新年祝福','21:20','21:30',6,'杨哥和大家一起回顾今晚的精彩时刻，送上新年祝福。愿新的一年，我们继续并肩前行。');
createPage('sunshine','阳光普照奖','<div class="scene-text"><div class="duration">收尾环节　·　全员有礼</div><h2>阳光普照奖</h2><p class="lead">新年快乐冰箱贴</p><p class="copy">送给每一位同学的新年纪念。每人一份，已经中奖的同学也可以领取。</p></div>'+stageArt(1),'speech');
createPage('finale','结束致谢','<div class="goodbye"><div class="duration">2027　·　喜气羊羊</div><h2>新年快乐！</h2><p>谢谢你，这一年的每一份付出。</p><p>愿新的一年，大家平安喜乐，事事如意。</p><div class="stage-btns">'+navTo('home','回到首页','primary')+'<button class="btn outline" data-results>获奖记录</button></div></div>','ending');
const markers=$('#markers');
markers.innerHTML='<button id="directory" title="跳转至任意环节" aria-haspopup="dialog" aria-label="页面目录">'+icon('list')+'<span>页面目录</span></button>';
$('#directory').onclick=()=>{
 openModal('<h3 id="modalTitle">页面目录</h3><div class="pagegrid">'+pageLabels.map((title,i)=>'<button data-jump="'+i+'" '+(i===pageIndex?'aria-current="page"':'')+'><span>'+fmt(i+1)+'</span>'+title+'</button>').join('')+'</div>',true);
 $$('.pagegrid button').forEach(b=>b.onclick=()=>{modal.close();turnTo(Number(b.dataset.jump))});
};
let pageIndex=-1;
const originalTitle=document.title;
function pageFromUrl(){return Math.max(0,hashList.indexOf(location.hash))}
function turnTo(target,sync=true){
 if(modal.open||!Number.isInteger(target)||target<0||target>=chapters.length)return;
 toggleNav(false);
 if(sync&&location.hash!==hashList[target]){
  try{history.replaceState(null,'',hashList[target])}catch{}
 }
 const previous=pageIndex;
 if(previous===target){chapters[target].scrollTop=0;return}
 const incoming=chapters[target],outgoing=chapters[previous];
 if(outgoing?.contains(document.activeElement))stage.focus({preventScroll:true});
 leaveGame.get(outgoing)?.();
 pageIndex=target;
 chapters.forEach((p,i)=>{p.inert=i!==target;p.classList.toggle('shown',i===target)});
 navigation.forEach(link=>{
  const active=parents[target]===link.hash;
  link.classList.toggle('active',active);
  if(active)link.setAttribute('aria-current',link.hash===hashList[target]?'page':'location');else link.removeAttribute('aria-current')
 });
 incoming.scrollTop=0;
 document.title=target?pageLabels[target]+' · '+originalTitle:originalTitle;
 $('#position').innerHTML='<b>'+fmt(target+1)+'</b><span>/ '+fmt(chapters.length)+'</span><em>'+pageLabels[target]+'</em>';
 $('#prev').disabled=target===0;
 $('#nextPage').disabled=target===chapters.length-1;
 $('#prev').title=target?'上一页 · '+pageLabels[target-1]:'已是首页';
 $('#nextPage').title=target+1<chapters.length?'下一页 · '+pageLabels[target+1]:'已是最后一页';
 chapters.forEach(el=>el.getAnimations?.().forEach(a=>a.cancel()));
 if(outgoing&&incoming.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const dir=target>previous?1:-1,opts={duration:340,easing:'cubic-bezier(.24,.72,.18,1)'};
  outgoing.animate([{transform:'translateX(0)',visibility:'visible'},{transform:'translateX('+(-100*dir)+'%)',visibility:'visible'}],opts);
  incoming.animate([{transform:'translateX('+(100*dir)+'%)'},{transform:'translateX(0)'}],opts);
 }
}
$('#prev').onclick=()=>turnTo(pageIndex-1);
$('#nextPage').onclick=()=>turnTo(pageIndex+1);
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a[href^="#"]');
 if(!a||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
 const dest=hashList.indexOf(a.hash);
 if(dest!==-1){ev.preventDefault();turnTo(dest)}
});
window.addEventListener('hashchange',()=>turnTo(pageFromUrl(),false));
turnTo(pageFromUrl(),false);

const root=document.documentElement,fullBtn=$('#full');
function nativeFull(){return document.fullscreenElement||document.webkitFullscreenElement}
function isFull(){return !!nativeFull()||root.classList.contains('focus-view')}
function syncFull(){
 const active=isFull(),label=active?'退出全屏':'全屏';
 fullBtn.setAttribute('aria-pressed',String(active));fullBtn.setAttribute('aria-label',label);
 fullBtn.title=label+' (F)';
 fullBtn.innerHTML=icon(active?'collapse':'expand')+'<span>'+label+'</span>';
 root.classList.toggle('presenting',active);
}
async function switchFull(){
 toggleNav(false);
 if(isFull()){
  root.classList.remove('focus-view');
  if(nativeFull()){
   try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}
   catch{notice('请按 Esc 或使用浏览器的退出全屏按钮')}
  }
 }else{
  try{
   const enter=root.requestFullscreen||root.webkitRequestFullscreen;
   if(!enter)throw Error();
   await enter.call(root);
  }catch{
   root.classList.add('focus-view');
   notice('浏览器未开放系统全屏，已切换为沉浸视图。');
  }
 }
 syncFull();
}
fullBtn.onclick=switchFull;
['fullscreenchange','webkitfullscreenchange'].forEach(name=>document.addEventListener(name,syncFull));
syncFull();
document.addEventListener('keydown',event=>{
 if(modal.open||event.defaultPrevented||event.isComposing||event.altKey||event.shiftKey||event.ctrlKey||event.metaKey||
  event.target.closest('input,textarea,select,[contenteditable]'))return;
 const k=event.key;
 if(k==='Escape'&&root.classList.contains('focus-view')){switchFull();return}
 if(k==='f'||k==='F'){event.preventDefault();if(!event.repeat)switchFull();return}
 if(event.repeat)return;
 if(['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End'].includes(k)){
  event.preventDefault();
  if(k==='Home'||k==='End')turnTo(k==='Home'?0:chapters.length-1);
  else turnTo(pageIndex+(['ArrowRight','PageDown'].includes(k)?1:-1));
 }
});
let touch=null;
stage.addEventListener('touchstart',e=>{
 touch=e.touches.length===1&&!modal.open?[e.touches[0].clientX,e.touches[0].clientY]:null;
},{passive:true});
stage.addEventListener('touchcancel',()=>touch=null,{passive:true});
stage.addEventListener('touchend',e=>{
 if(!touch||modal.open||!e.changedTouches.length)return;
 const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;
 if(Math.abs(dx)>46&&Math.abs(dx)>1.4*Math.abs(dy)){
  if(e.cancelable)e.preventDefault();
  turnTo(pageIndex+(dx<0?1:-1));
 }
},{passive:false});
let scrollTotal=0,lastWheel=0,lockedUntil=0;
stage.addEventListener('wheel',e=>{
 if(modal.open||e.ctrlKey||Math.abs(e.deltaX)<1.45*Math.abs(e.deltaY)||!e.deltaX)return;
 if(e.cancelable)e.preventDefault();
 const t=performance.now();
 if(t-lastWheel>190)scrollTotal=0;
 if(t<lockedUntil){lastWheel=t;return}
 scrollTotal+=e.deltaX;lastWheel=t;
 if(Math.abs(scrollTotal)>60){turnTo(pageIndex+Math.sign(scrollTotal));lockedUntil=t+720;scrollTotal=0}
},{passive:false});
