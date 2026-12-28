'use strict';
const stock=stages.flatMap((stage,s)=>gifts.filter(g=>g[2+s]).map(g=>[stage,g[1],g[2+s],s]));
const limits=sum(totals);
const key='gala-xiyang-20261230-v2';
const blank=()=>({names:[],logs:[],tasks:[],entries:[],groups:[[],[],[]]});
let state=blank(),saveOK=true,spin=0,choice=0,tab=0,editMode=false,teamMode=-1;
try{state=JSON.parse(localStorage.getItem(key))||blank()}catch{saveOK=false}
const renderSlots=()=>refreshSlots.forEach(refresh=>refresh(state.entries));
renderSlots();
function save(){try{localStorage.setItem(key,JSON.stringify(state));saveOK=true}catch{saveOK=false;notice('浏览器未允许保存，请及时导出记录。')}}
function loglist(){return state.logs.flatMap(({id,winners})=>winners.map(n=>[id,n]))}
function unused(){const seen=new Set(loglist().map(([,n])=>n));return state.names.filter(n=>!seen.has(n))}
function left(id){return stock[id][2]-sum(state.logs.filter(l=>l.id===id).map(l=>l.winners.length))}
const parse=t=>[...new Set(t.split(/[\r\n]+/).map(v=>v.trim()).filter(Boolean))];
const pick=(from,n)=>shuffle(from).slice(0,n);
function halt(){clearInterval(spin);spin=0}
function hostOpen(){
 openModal('<h3 id="modalTitle">主持人工具</h3><div id="hosttabs">'+['现场登记','获奖记录','筹备清单','礼品分配','上麦名单'].map((v,i)=>'<button>'+v+'</button>').join('')+'</div><div id="pane"></div>',true);
 $$('#hosttabs button').forEach((b,i)=>b.onclick=()=>{halt();tab=i;panel()});
 cleanup=halt;panel();
}
$('#host').onclick=()=>{teamMode=-1;tab=0;editMode=false;hostOpen()};
function panel(){
 $$('#hosttabs button').forEach((b,i)=>b.classList.toggle('on',tab===i));
 [drawPane,logPane,checkPane,planPane,slotPane][tab]($('#pane'));
}
function enableGroup(){
 const pool=unused(),seen=new Set(state.groups.flat(2));
 return pool.filter(name=>!seen.has(name));
}
function teamPane(p){
 const i=teamMode,g=games[i],teams=state.groups[i],eligible=enableGroup();
 p.insertAdjacentHTML('beforeend','<div class="hostpanel"><label for="teamGame">游戏分组</label><select id="teamGame">'+games.map((x,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+x.name+' · '+x.rounds+' 组</option>').join('')+'</select><div class="small">从尚未中奖、未被抽到的 '+eligible.length+' 人中随机抽取。分组不计入获奖记录。</div>'+
  teams.map((group,k)=>'<p>第 '+(k+1)+' 组　<span class="nameset">'+group.map((n,j)=>(j+1)+'. '+esc(n)).join('　')+'</span></p>').join('')+
  '<div class="row">'+btn(teams.length===g.rounds?'分组已完成':'抽取第 '+(teams.length+1)+' 组 · '+g.people+' 人','pickTeam')+(teams.length?btn('撤销上一组','undoTeam','outline'):'')+btn('登记奖品','toEntry','outline')+'</div><p class="small">获胜组每人获得一次抽奖机会。实际奖品请按抽奖结果登记。</p></div>');
 $('#teamGame').onchange=e=>{teamMode=+e.target.value;panel()};
 $('#pickTeam').disabled=teams.length>=g.rounds||eligible.length<g.people;
 $('#pickTeam').onclick=()=>{teams.push(pick(eligible,g.people));save();panel()};
 if(teams.length)$('#undoTeam').onclick=()=>{teams.pop();save();panel()};
 $('#toEntry').onclick=()=>{teamMode=-1;choice=firstFor(2);panel()};
}
function firstFor(s){
 const match=stock.findIndex((item,id)=>item[3]===s&&left(id)>0);
 return match<0?stock.findIndex(item=>item[3]===s):match;
}
function drawPane(p){
 if(!state.names.length||editMode){
  p.innerHTML='<p>粘贴参会名单，每行一人。重名请加编号，完全相同的行会自动合并。</p><textarea id="names" aria-label="参会名单" placeholder="每行一个姓名或唯一昵称" rows="6"></textarea><div class="small" id="counts"></div><div class="row">'+btn('确认名单','confirmNames')+(state.names.length?btn('取消','cancelEdit','outline'):'')+'</div><p class="small">名单只保存在当前浏览器，清除浏览器数据会丢失记录。请在同一台设备的一个窗口内操作，结束后导出记录并清除名单。</p><div id="err" role="alert"></div>';
  const names=$('#names');names.value=state.names.join('\n');
  names.oninput=()=>{$('#counts').textContent='已识别 '+parse(names.value).length+' 位同学 · 计划 343 人'};names.oninput();
  if($('#cancelEdit'))$('#cancelEdit').onclick=()=>{editMode=false;panel()};
  $('#confirmNames').onclick=()=>{
    const a=parse(names.value);
    if(!a.length){$('#err').textContent='请先粘贴参会名单。';return}
    if(loglist().some(([,n])=>!a.includes(n))){$('#err').textContent='请保留已中奖人员，或先在获奖记录中撤销相应批次。';return}
    if(state.groups.flat(2).some(n=>!a.includes(n))){$('#err').textContent='请保留已有分组成员或先撤销相应分组。';return} state.names=a;editMode=false;save();panel();
  };return;
 }
 const pool=unused();
 p.innerHTML='<div class="small">参会 '+state.names.length+' 人　·　已获奖 '+loglist().length+' 人　·　未获奖 '+pool.length+' 人　 <button class="inset" id="edit">修改名单</button></div>';
 $('#edit').onclick=()=>{halt();editMode=true;panel()};
 if(teamMode>=0){teamPane(p);return}
 p.insertAdjacentHTML('beforeend','<div class="hostpanel"><label for="batch">登记环节及礼品</label><select id="batch">'+stock.map(([s,g],i)=>'<option value="'+i+'">'+s+' · '+g+'　剩 '+left(i)+' 份</option>').join('')+'</select><div id="controls"></div><div id="err" role="alert"></div></div><div class="row">'+btn('游戏分组','teams','outline')+btn('导出未中奖名单','remaining','outline')+'</div><p class="small">两轮抽奖在小程序中完成，请在此按奖品登记实际结果。名单和记录仅保存在当前浏览器。全员冰箱贴单独发放。</p>'+lastResult());
 $('#remaining').onclick=()=>download('未中奖名单.txt',pool.join('\r\n'),'text/plain;charset=utf-8');
 $('#teams').onclick=()=>{halt();teamMode=0;panel()};
 const sel=$('#batch');sel.value=String(choice);sel.onchange=()=>{halt();choice=Number(sel.value);controls()};controls();
 function controls(){
  const n=Math.min(pool.length,left(choice));
  $('#err').textContent='';
  $('#controls').innerHTML='<label for="manual">获奖名单，每行一人</label><textarea id="manual" placeholder="粘贴获奖人姓名或唯一昵称" rows="3"></textarea><div class="row">'+btn('登记获奖者','record')+'</div>'+
   ([0,3].includes(stock[choice][3])?'<details><summary>备用现场抽奖</summary><div class="center"><div class="roll" aria-live="off" id="rolling">'+(n?'本次抽取 '+n+' 人':'暂无可抽名额')+'</div>'+btn('开始滚动','go','outline')+'</div></details>':'');
  $('#record').disabled=!n;
  $('#record').onclick=()=>{
   const a=parse($('#manual').value),bad=a.filter(v=>!state.names.includes(v));
   if(bad.length){$('#err').textContent='以下人员不在名单中，请核对后重试：'+bad.join('、');return}
   const fresh=a.filter(v=>pool.includes(v));
   if(!fresh.length){$('#err').textContent='没有可登记的新获奖者，请检查姓名和已有记录。';return}
   if(fresh.length>n){$('#err').textContent='该奖品仅剩 '+n+' 个名额，请核对获奖人数。';return}
   record(choice,fresh);if(a.length>fresh.length)notice('已跳过 '+(a.length-fresh.length)+' 位已获奖者。');
  };
  const go=$('#go');if(!go)return;
  go.disabled=!n;
  go.onclick=()=>{
   if(!spin){
    const tick=()=>{$('#rolling').textContent=pick(pool,Math.min(n,6)).join('　')};tick();spin=setInterval(tick,100);go.textContent='停止并开奖';sel.disabled=true;$('#edit').disabled=true;$('#record').disabled=true;
   }else{halt();record(choice,pick(pool,n))}
  };
 }
}
function record(id,winners){
 const valid=new Set(unused());
 if(!winners.length||winners.length>left(id)||new Set(winners).size!==winners.length||!winners.every(n=>valid.has(n)))return false;
 state.logs.push({id,winners});save();if(!left(id))choice=firstFor(stock[id][3]);panel();
 $('#last')?.scrollIntoView({block:'nearest'});return true;
}
function lastResult(){
 const log=state.logs.at(-1);if(!log)return '';
 return '<div id="last" class="center hostpanel"><b class="gold">最近一批 · '+stock[log.id][0]+' · '+stock[log.id][1]+' × '+log.winners.length+'</b><div class="roll">'+log.winners.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div></div>';
}
function tabulate(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function logPane(p){
 const lines=loglist().map(([id,n])=>[n,stock[id][0],stock[id][1]]);
 p.innerHTML='<p>已登记 '+lines.length+' 人，剩余 '+(limits-lines.length)+' 件礼物。</p><div class="row">'+btn('导出获奖表','exportCSV')+btn('撤销上一批','undo','outline')+btn('清除名单与记录','clear','outline')+'</div><div id="verify"></div><br>'+(lines.length?tabulate(['获奖人','环节','奖品'],lines):'<p class="small">还没有获奖记录。请先在现场登记中确认参会名单。</p>');
 $('#exportCSV').disabled=$('#undo').disabled=!lines.length;
 $('#exportCSV').onclick=()=>{
  const quote=v=>'"'+(/^[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"';
  download('元旦晚会获奖登记.csv','\ufeff'+[['获奖人','环节','奖品'],...lines].map(a=>a.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8')
 };
 function verify(msg,run){
  $('#verify').innerHTML='<div class="hostpanel">'+msg+'<div class="row">'+btn('确认','yes')+btn('取消','no','outline')+'</div></div>';
  $('#no').onclick=()=>{$('#verify').innerHTML=''};$('#yes').onclick=()=>{run();save();panel()};
 }
 $('#undo').onclick=()=>verify('撤销最近一批 '+state.logs.at(-1).winners.length+' 人的记录并恢复对应奖品？',()=>{choice=state.logs.pop().id});
 $('#clear').onclick=()=>verify('清除当前浏览器中的参会名单、分组、上麦名单和所有获奖记录？请先导出需要保留的记录。',()=>{state.names=[];state.logs=[];state.groups=[[],[],[]];state.entries=[];renderSlots();teamMode=-1;choice=0;editMode=false});
}
function checkPane(p){
 const chores=[
 '核对 343 位参会同学的名单，重名请加编号。测试小程序和共享屏幕。',
 '确认 340 份活动礼品。新年快乐冰箱贴现有 340 份，还需补 3 份，补齐后 343 人每人一份。',
 '会前投票选出视频侧、音频侧各 3 位代表，按管理、审核、标注的顺序分享。每位不超过 3 分钟，留 2 分钟串场。',
 '确认 4 个节目及表演者，在「上麦名单」填写节目名称和人员。每人含切麦不超过 5 分钟，表演者各有一次抽奖机会。',
 '两轮小程序抽奖分别为 137 人和 129 人。第一轮全员参与，第二轮导出未中奖名单后再抽。先核对表演者是否已获奖，避免重复发放。',
 '每轮猜图和记忆各 1 分钟。记忆展示 10 秒包含在 1 分钟内。提前排好上麦顺序，每组只接受一次正式答案。',
 '接歌按 1 至 10 号轮流接唱。主持人起唱不计分，15 秒接不上可跳过，每组 5 分钟接对 6 首即胜。',
 '核对三场游戏实际获奖人数和未发奖品，按现场决定处理剩余额度。结束后导出获奖记录并安排发放。'
 ];
 p.innerHTML='<div class="gold" id="progress"></div>'+chores.map((t,i)=>'<label class="chore"><input type="checkbox" '+(state.tasks[i]?'checked':'')+'>'+t+'</label>').join('')+'<p class="small">勾选进度只保存在当前浏览器。</p>';
 function count(){$('#progress').textContent='已完成 '+state.tasks.filter(Boolean).length+' / '+chores.length}
 count();$$('.chore input').forEach((el,i)=>el.onchange=()=>{state.tasks[i]=el.checked;save();count()});
}
function planPane(p){
 const rows=gifts.map(([t,name,...ns])=>[tiers[t],name,sum(ns),...ns]);
 rows.push(['合计','活动礼品',limits,...totals]);
 p.innerHTML=tabulate(['奖项','奖品','数量','第一轮','才艺','游戏','第二轮'],rows)+'<p class="small">阳光普照奖另计。新年快乐冰箱贴每人 1 份，共需 343 份。'+(p.id==='pane'?'现有 340 份，需补 3 份。':'')+'</p>';
}
function slotPane(p){
 p.innerHTML='<p class="small">填写后将在本机的代表分享和才艺展示页显示。留空则保留原来的报幕文字。</p><div class="slotgrid">'+slots.map((s,i)=>'<label>'+s+'<input maxlength="48" value="'+esc(state.entries[i]||'')+'" placeholder="'+(i<6?'代表姓名':'节目名称 · 表演者')+'"></label>').join('')+'</div><div class="row">'+btn('保存上麦名单','saveSlots')+'</div>';
 $('#saveSlots').onclick=()=>{state.entries=$$('.slotgrid input').map(input=>input.value.trim());save();renderSlots();if(saveOK)notice('已保存至当前浏览器')};
}
$$('[data-award]').forEach(el=>el.onclick=()=>{teamMode=-1;choice=firstFor(+el.dataset.award);tab=0;editMode=false;hostOpen()});
$$('[data-results]').forEach(el=>el.onclick=()=>{tab=1;teamMode=-1;hostOpen()});
$$('[data-group]').forEach(el=>el.onclick=()=>{tab=0;teamMode=+el.dataset.group;editMode=false;hostOpen()});
$$('[data-plan]').forEach(el=>el.onclick=()=>{openModal('<h3 id="modalTitle">礼品分配表</h3><div id="distribution"></div>',true);planPane($('#distribution'))});
