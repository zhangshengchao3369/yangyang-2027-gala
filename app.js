'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(label,id,cls='primary')=>'<button class="btn '+cls+'" id="'+id+'">'+label+'</button>';
const program=[
 ['20:00','开场致辞',8,'杨哥回顾这一年的团队成果，向每一位同学道一声感谢，送上新年祝福。'],
 ['20:08','第一轮抽奖',8,'从参会名单中滚动抽取 40 位同学。主持人喊停后截屏确认，重复中奖的名额重新抽取。',0],
 ['20:16','代表发言',18,'管理层、审核层和标注侧各推选 1 位视频代表和 1 位音频代表。6 位同学依次上麦，每人用 3 分钟分享年度感悟与新年祝福。'],
 ['20:34','第二轮抽奖',12,'从未中奖名单里抽取 110 位同学，分四批揭晓。',1],
 ['20:46','才艺展示',18,'3 至 4 位同学带来线上表演。听到报幕后依次上麦，每人含串场不超过 5 分钟，整段共 18 分钟。'],
 ['21:04','互动游戏',20,'从猜图到接歌，四个小游戏接连开场。留出 2 分钟换人和串场，答对或完成指定挑战就有机会拿到钥匙扣。','game'],
 ['21:24','新年祝福',6,'杨哥用 3 分钟回顾今晚的精彩时刻。最后 3 分钟从未中奖的同学中抽取 90 人，游戏剩余的奖品一并加抽。主持人致谢，21:30 晚会结束。',3]
];
const games=[
 ['看图猜谐音梗',4,'5 人一组','主持人发出报名口令后，按举手顺序选前 5 位上麦。轮流看图猜词，答对可以继续挑战下一题，答错由下一位补上。','约 30 份'],
 ['记忆力大作战',5,'5 人一组','共 2 组，每组 5 人。先看图 5 秒，图片消失后轮流回答细节问题，答错就换人。','约 25 份'],
 ['音乐倒放猜歌名',4,'3 人一组','听倒放的歌曲片段，猜中歌名后再唱出对应的一句才能获奖。答错换人继续抢答，共 3 至 4 首。','约 15 份'],
 ['接歌大作战',5,'5 人一组','第一位同学唱一句，下一位用上一句的最后一个字或词开头，接唱另一首歌。5 人接力成功，全组获奖。失败则换组，计划进行 2 至 3 组。','约 30 份']
];
const prizes=[
 ['第一轮抽奖',40,[['小羊玩偶',10],['2027 羊年台历',10],['办公座椅靠垫',10],['护颈枕',10]],'20:08 开奖，每种礼物各抽 10 人。'],
 ['第二轮抽奖',110,[['羊年新年窗户贴纸',20],['解压 26 按键小礼物',20],['手套',20],['羊年冰箱贴',50]],'20:34 开奖，分四批抽取 110 人，已中奖的同学不再重复参与。'],
 ['游戏奖励',100,[['新年钥匙扣',100]],'四个游戏依次预留约 30、25、15、30 份，按实际结果发放。剩余名额转入阳光普照奖。'],
 ['阳光普照奖',90,[['眼罩',50],['普通 2027 年台历',40]],'21:27 从未获奖的同学中抽取 90 人。若游戏有剩余钥匙扣，现场加抽。']
];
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

$('.prizetabs').innerHTML=prizes.map(([name,n],i)=>'<button data-prize="'+i+'">'+name+' · '+n+' 份</button>').join('');
function showPrize(i){
 const [name,n,items,words]=prizes[i];
 $$('.prizetabs button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('#prizeitems').innerHTML='<div class="giftname"><span class="asset a'+[1,3,5,6][i]+'"></span><div>'+name+'<strong>'+n+' 份好礼</strong></div></div><div class="giftinfo"><ul>'+items.map(([g,c])=>'<li>'+g+'<b>× '+c+'</b></li>').join('')+'</ul><p class="small">'+words+'</p></div>';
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
 ['🐑 🐑 🐑 ☀️','四字新年祝福，开头是数字','三阳开泰','三只羊谐音「三阳」，太阳升起，迎接新气象。'],
 ['🐝 🐝 🔥 🔥','四字成语，形容做事很有干劲','风风火火','「蜂」和「风」同音。'],
 ['📅 📅 🈶 🐟','四个字，祝大家每年都有富余','年年有余','两本年历代表年年，「鱼」和「余」同音。'],
 ['🍊 🍐','两个字，讨个好彩头','吉利','橘、梨，听起来像「吉利」。'],
 ['🖊️ ❤️','两个字，拍照时常做的动作','比心','「笔」与「比」同音。'],
 ['🐟 💧','两个字，天气预报里经常听到','雨水','「鱼」谐音「雨」。'],
 ['💰 🛣️ 🈚️ 📏','四个字，形容未来大有可为','前途无量','钱、途、无、量。'],
 ['🐴 🐴 🐯 🐯','四字成语，形容做事不仔细','马马虎虎','马、马、虎、虎。'],
 ['🦐 🥭','两个字，形容忙了半天没有成效','瞎忙','虾、芒。'],
 ['💯 🍐 挑 1️⃣','四个字，形容特别出众','百里挑一','「梨」谐音「里」，从一百个里选一个。']
];
function punGame(z){
 let i=0;
 function ask(){
  const [pic,hint,ans,why]=puzzles[i];
  z.innerHTML='<div class="small">看图猜词 · '+(i+1)+' / '+puzzles.length+'</div><div class="question">'+pic+'</div><p>'+hint+'</p><div id="result" aria-live="polite"></div><div class="row">'+btn('揭晓答案','reveal')+btn(i===puzzles.length-1?'再来一轮':'下一题','next','outline')+'</div>';
  $('#reveal').onclick=()=>{$('#result').innerHTML='<p class="answer">'+ans+'</p><div class="small">'+why+'</div>';$('#reveal').disabled=true};
  $('#next').onclick=()=>{i=(i+1)%puzzles.length;ask()};
 }ask();
}
function shuffle(src){
 const a=src.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a;
}
function memoryGame(z){
 const pics=['🎁','🧤','🐑','🎤','🍎','☃️','🍊','🎀','🔔','🧸','🎈','⏰','🧁','🐼','🎧','⚽️'];
 z.innerHTML='<p>记住 9 件物品的位置，5 秒后图片会消失。</p><div class="row">'+btn('开始挑战','start')+'</div>';
 let hideBoard = null;
 const initial=z.innerHTML;
 function start(){
  const items=shuffle(pics).slice(0,9),idx=Math.floor(Math.random()*9),choices=shuffle([items[idx],...shuffle(items.filter((a,i)=>i!==idx)).slice(0,3)]);
  const board='<div class="mboard">'+items.map(v=>'<span>'+v+'</span>').join('')+'</div>';
  z.innerHTML=board;
  hideBoard=setTimeout(()=>{
   hideBoard=null;
   z.innerHTML='<p>第 '+(Math.floor(idx/3)+1)+' 行第 '+(idx%3+1)+' 列是什么？</p><div class="row">'+choices.map((v,j)=>btn(v,'choice'+j,'outline')).join('')+'</div>';
   choices.forEach((v,j)=>$('#choice'+j).onclick=()=>{z.innerHTML='<b class="gold">'+(v===items[idx]?'答对啦！':'正确答案是 '+items[idx])+'</b>'+board+btn('再来一次','again');$('#again').onclick=start});
  },5000);
 }
 $('#start').onclick=start;
 return ()=>{
  if(hideBoard===null)return;
  clearTimeout(hideBoard);
  hideBoard=null;
  z.innerHTML=initial;
  z.querySelector('#start').onclick=start;
 };
}
function reverseGame(z){
 z.innerHTML='<label for="sound">选择你有权使用的本地歌曲片段</label><input type="file" accept="audio/*" id="sound"><div class="small" aria-live="polite" id="status">仅在当前设备播放，不上传。最多使用开头 10 秒。</div><div class="row">'+btn('倒放片段','back')+btn('正放核对','forward','outline')+btn('停止','silence','outline')+'</div>';
 let ctx,source,normal,reverse,serial=0;
 const stop=()=>{if(source){source.stop();source=null}};
 function lock(x){['#back','#forward','#silence'].forEach(b=>$(b).disabled=x)}lock(true);
 $('#sound').onchange=async e=>{
  const file=e.target.files[0],id=++serial;stop();lock(true);if(!file){$('#status').textContent='请选择音频片段。';return}
  const status=$('#status');status.textContent='正在读取片段…';
  try{
   if(file.size>50*1024*1024){status.textContent='请选择小于 50 MB 的音频文件。';return}
   ctx??=new AudioContext();const input=await ctx.decodeAudioData(await file.arrayBuffer());if(id!==serial)return;
   const n=Math.min(input.length,10*input.sampleRate);
   normal=ctx.createBuffer(input.numberOfChannels,n,input.sampleRate);reverse=ctx.createBuffer(input.numberOfChannels,n,input.sampleRate);
   for(let ch=0;ch<input.numberOfChannels;ch++){const a=input.getChannelData(ch).slice(0,n);normal.copyToChannel(a,ch);reverse.copyToChannel(a.reverse(),ch)}
   lock(false);status.textContent='片段已就绪 · '+(n/input.sampleRate).toFixed(1)+' 秒';
  }catch{status.textContent='无法读取，请换用可播放的 MP3 或 WAV 片段。'}
 };
 function play(buf){stop();ctx.resume();source=ctx.createBufferSource();source.buffer=buf;source.connect(ctx.destination);source.start()}
 $('#back').onclick=()=>play(reverse);$('#forward').onclick=()=>play(normal);$('#silence').onclick=stop;return stop;
}
function relayGame(z){
 let n=1;
 function show(){
  z.innerHTML='<div class="small">接歌进度</div><div class="question">'+(n>5?'接力成功！':'第 '+n+' 位 / 5')+'</div><p>'+(n>5?'全组完成！可以邀请下一组上麦了。':n===1?'请第一位同学唱一句，大家留意最后一个字。':'请接住上一位的尾字，换一首歌唱。')+'</p><div class="row">'+(n<=5?btn(n===5?'完成接力':'已接上','pass'):'')+btn('换一组','retry','outline')+'</div>';
  if(n<=5)$('#pass').onclick=()=>{n++;show()};$('#retry').onclick=()=>{n=1;show()};
 }show();
}

const itinerary=['opening','draw-one','speakers','draw-two','show','games','blessings'];
const gamePages=['picture','memory','reverse','relay'];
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
function award(id,n,start,end,art,prompt,description,cta,mode){
 const [title,total,items]=prizes[n];
 const page=createPage(id,title,'<div class="scene-text">'+timeTag(start,end)+'<h2>'+title+'</h2><p class="lead">'+prompt+'</p><p class="copy">'+description+'</p><ul class="loot">'+items.map(([what,count])=>'<li><span>'+what+'</span><strong>× '+count+'</strong></li>').join('')+'</ul><div class="stage-btns">'+action(cta,mode)+'<button class="btn outline" data-results>获奖记录</button></div></div>'+stageArt(art),'award');
 page.style.setProperty('--hue',['#f94a57','#f99831','','#ee903a'][n]);
}
function showcase(talks){
 const id=talks?'speakers':'show',i=talks?2:4;
 const order=talks?['管理层 · 视频代表','管理层 · 音频代表','审核层 · 视频代表','审核层 · 音频代表','标注侧 · 视频代表','标注侧 · 音频代表']:['第一位表演者','第二位表演者','第三位表演者','第四位表演者'];
 const desc=talks?'每位同学有 3 分钟，分享这一年的感悟与新年祝福。':'请听到报幕的同学依次上麦。每人含串场不超过 5 分钟，整段共 18 分钟。';
 const page=createPage(id,program[i][1],'<div class="scene-text">'+timeTag(program[i][0],program[i+1][0])+'<h2>'+program[i][1]+'</h2><p class="lead current-act" aria-live="polite"></p><p class="copy">'+desc+'</p><div class="performers" role="group" aria-label="选择上麦顺序">'+order.map((label,n)=>'<button title="'+label+'" aria-label="'+label+'">'+(talks?label:'第 '+(n+1)+' 位')+'</button>').join('')+'</div></div>'+stageArt(i),'acts '+id);
 const people=[...page.querySelectorAll('.performers button')];
 function select(k){
  page.querySelector('.current-act').textContent=(talks?'有请':'掌声欢迎')+' '+order[k];
  people.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===k))});
 }
 people.forEach((b,k)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')select(k)});
 select(0);
}

existing('home','首页');
existing('program','晚会流程');
$('#timeline').innerHTML=program.map(([time,label,minutes],i)=>'<a class="stop" href="#'+itinerary[i]+'"><span class="asset a'+i+'"></span><span class="rail"></span><time>'+time+'</time><strong>'+label+'</strong><small>'+minutes+' 分钟</small></a>').join('');
$('#detail').outerHTML='<div class="run-actions">'+navTo('opening','开始晚会','primary')+navTo('prizes','查看全部好礼')+'</div>';
existing('prizes','新年好礼');
speech('opening','开场致辞','20:00','20:08',0,'回望这一年一起走过的路，感谢每一位同学的付出。让我们一起迎接 2027 年！');
award('draw-one',0,'20:08','20:16',1,'第一轮 · 40 份新年礼物','主持人喊停时揭晓名单，每种礼物抽取 10 人。','进入第一轮抽奖','first');
showcase(true);
award('draw-two',1,'20:34','20:46',3,'第二轮 · 110 份新年礼物','分四批抽取，已获奖的同学不再重复参与。','进入第二轮抽奖','second');
showcase(false);
existing('games','互动游戏');
$('#games .intro').textContent='21:04 – 21:24　·　四个游戏，另留 2 分钟串场。点击任一游戏进入。';
$('#gamesList').innerHTML=games.map(([name,min,size],i)=>'<a href="#'+gamePages[i]+'" class="game"><span class="gameart g'+i+'"></span><span class="caption"><strong>'+name+'</strong><span class="small">'+size+'<span>'+min+' 分钟</span></span></span></a>').join('');
const leaveGame=new Map();
games.forEach(([name,min,size,how,many],i)=>{
 const page=createPage(gamePages[i],name,
 '<div class="playcopy"><div class="duration">'+icon('time')+min+' 分钟　·　'+size+'</div><h2>'+name+'</h2><p class="copy">'+how+'</p><div class="game-prize">'+icon('gift')+'钥匙扣'+many+'</div><div class="stage-btns"><button class="btn outline" data-award="games">登记获奖者</button><a class="inset" href="#games">游戏目录</a></div></div>'+
 '<div class="playpanel"><div class="gameart g'+i+'"></div><div class="gamezone"></div></div>',
 'play-page play-'+i,'games');
 const z=page.querySelector('.gamezone');
 const onLeave=[punGame,memoryGame,reverseGame,relayGame][i](z);
 if(onLeave)leaveGame.set(page,onLeave);
});
speech('blessings','新年祝福','21:24','21:27',6,'把今晚的欢笑带进新年，也把祝福送给屏幕另一端的每一位同学。');
award('sunshine',3,'21:27','21:30',1,'最后一轮 · 90 份好礼','从未获奖的同学中抽取 90 人。游戏剩余的钥匙扣也会在此加抽。','进入收尾抽奖','final');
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
