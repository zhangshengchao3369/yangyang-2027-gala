'use strict';
const stock=[
 ...prizes[0][2].map(([name,n])=>['第一轮',name,n]),
 ...prizes[1][2].map(([name,n])=>['第二轮',name,n]),
 ['游戏',...prizes[2][2][0],true],
 ...prizes[3][2].map(([name,n])=>['阳光普照',name,n]),['收尾加抽','剩余钥匙扣',100]
];
const limits=stock.slice(0,11).reduce((n,x)=>n+x[2],0);
const key='gala-xiyang-20261230-v1',blank=()=>({names:[],logs:[],tasks:[]});
let state=blank(),saveOK=true,spin=0,choice=0,tab=0,editMode=false;
try{state=JSON.parse(localStorage.getItem(key))||blank()}catch{saveOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state));saveOK=true}catch{saveOK=false;notice('浏览器未允许保存，请及时导出记录。')}}
function loglist(){return state.logs.flatMap(({id,winners})=>winners.map(n=>[id,n]))}
function unused(){const seen=new Set(loglist().map(([id,name])=>name));return state.names.filter(n=>!seen.has(n))}
function group(id){return id===11?8:id}
function left(id){return stock[id][2]-state.logs.filter(l=>group(l.id)===group(id)).reduce((n,l)=>n+l.winners.length,0)}
const parse=t=>[...new Set(t.split(/[\r\n]+/).map(v=>v.trim()).filter(Boolean))];
const pick=(from,n)=>shuffle(from).slice(0,n);
function halt(){clearInterval(spin);spin=0}
function hostOpen(){
 openModal('<h3 id="modalTitle">主持人工具</h3><div id="hosttabs">'+['现场抽奖','获奖记录','筹备清单','备选奖表'].map((v,i)=>'<button>'+v+'</button>').join('')+'</div><div id="pane"></div>',true);
 $$('#hosttabs button').forEach((b,i)=>b.onclick=()=>{halt();tab=i;panel()});
 cleanup=halt;panel();
}
$('#host').onclick=hostOpen;
function panel(){
 $$('#hosttabs button').forEach((b,i)=>b.classList.toggle('on',tab===i));
 [drawPane,logPane,checkPane,planPane][tab]($('#pane'));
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
    state.names=a;editMode=false;save();panel();
  };return;
 }
 const pool=unused();
 p.innerHTML='<div class="small">参会 '+state.names.length+' 人　·　已获奖 '+loglist().length+' 人　·　未获奖 '+pool.length+' 人　 <button class="inset" id="edit">修改名单</button></div><div class="hostpanel"><label for="batch">选择奖品</label><select id="batch">'+stock.map(([s,g],i)=>'<option value="'+i+'">'+s+' · '+g+'　剩 '+left(i)+' 份</option>').join('')+'</select><div id="controls"></div><div id="err" role="alert"></div></div><p class="small">所有环节共享同一份获奖记录。游戏获奖者按名单登记，收尾加抽与游戏共用 100 个钥匙扣。'+(saveOK?'记录仅保存在本机浏览器。':'当前无法保存，请及时导出。')+'</p>'+lastResult();
 $('#edit').onclick=()=>{halt();editMode=true;panel()};
 const sel=$('#batch');sel.value=String(choice);sel.onchange=()=>{halt();choice=Number(sel.value);controls()};controls();
 function controls(){
  const manual=stock[choice][3],n=Math.min(pool.length,left(choice));
  $('#err').textContent='';
  $('#controls').innerHTML=manual?'<label for="manual">按顺序输入获奖者，每行一个名单内的昵称</label><textarea id="manual" rows="4"></textarea><div class="row">'+btn('登记获奖者','record')+'</div>':
    '<div class="center"><div class="roll" aria-live="off" id="rolling">'+(n?'本次抽取 '+n+' 人':'暂无可抽名额')+'</div>'+btn('开始滚动','go')+'</div>';
  const go=manual?$('#record'):$('#go');go.disabled=n===0;
  go.onclick=()=>{
   if(manual){
    const a=parse($('#manual').value),bad=a.filter(v=>!state.names.includes(v));
    if(bad.length){$('#err').textContent='以下人员不在名单中，请核对后重试：'+bad.join('、');return}
    const fresh=a.filter(v=>pool.includes(v));
    if(!fresh.length){$('#err').textContent='没有可登记的新获奖者，请检查姓名和已有记录。';return}
    if(fresh.length>n){$('#err').textContent='仅剩 '+n+' 个名额，请按获奖顺序保留前 '+n+' 人。';return}
    record(choice,fresh);if(a.length>fresh.length)notice('已跳过 '+(a.length-fresh.length)+' 位已获奖者。');return;
   }
   if(!spin){
    const tick=()=>{$('#rolling').textContent=pick(pool,Math.min(n,6)).join('　')};tick();spin=setInterval(tick,100);go.textContent='停止并开奖';sel.disabled=true;$('#edit').disabled=true;
   }else{halt();record(choice,pick(pool,n))}
  };
 }
}
function record(id,winners){
 if(!winners.length||winners.length>left(id)||new Set(winners).size!==winners.length||!winners.every(n=>unused().includes(n)))return;
 state.logs.push({id,winners});save();if(!left(id))choice=Math.min(11,id+1);panel();
 $('#last')?.scrollIntoView({block:'nearest'});
}
function lastResult(){
 const log=state.logs.at(-1);if(!log)return '';
 return '<div id="last" class="center hostpanel"><b class="gold">最近一批 · '+stock[log.id][1]+' × '+log.winners.length+'</b><div class="roll">'+log.winners.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div></div>';
}
function tabulate(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function logPane(p){
 const lines=loglist().map(([id,n])=>[n,stock[id][0],stock[id][1]]);
 p.innerHTML='<p>已登记 '+lines.length+' 人，剩余 '+(limits-lines.length)+' 件礼物。</p><div class="row">'+btn('导出获奖表','exportCSV')+btn('撤销上一批','undo','outline')+btn('清除名单与记录','clear','outline')+'</div><div id="verify"></div><br>'+(lines.length?tabulate(['获奖人','环节','奖品'],lines):'<p class="small">还没有获奖记录。请先在现场抽奖中确认参会名单。</p>');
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
 $('#clear').onclick=()=>verify('清除当前浏览器中的参会名单和所有获奖记录？请先导出需要保留的记录。',()=>{state.names=[];state.logs=[];choice=0;editMode=false});
}
function checkPane(p){
 const chores=[
 '核对 343 人名单，给重名同学加编号，确认礼品共 340 份。',
 '确定管理层、审核层和标注侧的视频及音频代表，每组各 1 位，共 6 位。公布投票结果和发言顺序。',
 '确认 3 至 4 位表演者，排好报幕和切麦顺序，提前试音。',
 '备好至少 10 张谐音梗图片、2 至 3 张记忆力图片，核对答案。',
 '准备 3 至 4 段已获授权的音乐，测试倒放、系统音频共享和音量。',
 '测试滚动抽奖和截图功能，正式开始前清除测试名单和获奖记录。',
 '指定工作人员按游戏结果登记，核对未获奖名单和剩余奖品。',
 '统一确认发放方式，活动结束后导出获奖表，安排邮寄或工位派发。'
 ];
 p.innerHTML='<div class="gold" id="progress"></div>'+chores.map((t,i)=>'<label class="chore"><input type="checkbox" '+(state.tasks[i]?'checked':'')+'>'+t+'</label>').join('')+'<p class="small">勾选进度只保存在当前浏览器。</p>';
 function count(){$('#progress').textContent='已完成 '+state.tasks.filter(Boolean).length+' / '+chores.length}
 count();$$('.chore input').forEach((el,i)=>el.onchange=()=>{state.tasks[i]=el.checked;save();count()});
}
function planPane(p){
 const rows=[
 ['小羊玩偶',10,4,4,2,0],['办公座椅靠垫',10,4,5,1,0],['护颈枕',10,4,5,1,0],['眼罩',50,15,15,0,20],['解压 26 按键小礼物',20,0,0,0,20],['手套',20,0,0,0,20],['2027 羊年台历',10,0,0,0,10],['普通 2027 年台历',40,20,20,0,0],['羊年新年窗户贴纸',20,10,10,0,0],['羊年冰箱贴',50,25,25,0,0],['钥匙扣',100,50,50,0,0],['合计',340,132,134,4,70]
 ];
 p.innerHTML='<p>备选分配方案 · 仅供筹备核对</p><p class="small">现场抽奖使用节目单的分配方案。下表单列才艺奖，未计入本场抽奖库存。</p>'+tabulate(['礼物','数量','第一轮','第二轮','才艺','游戏'],rows)+'<p class="small">备选方案另列新年快乐冰箱贴 340 件。若要覆盖全场 343 人，还需 3 件。</p>';
}

const stagePicks={first:[0,1,2,3],second:[4,5,6,7],games:[8],final:[9,10,11]};
$$('[data-award]').forEach(el=>el.onclick=()=>{
 const choices=stagePicks[el.dataset.award];
 const available=choices.find(id=>left(id)>0);
 tab=available===undefined?1:0;choice=available??choices[0];editMode=false;hostOpen();
});
$$('[data-results]').forEach(el=>el.onclick=()=>{tab=1;hostOpen()});
