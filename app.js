const $=id=>document.getElementById(id),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),pad=n=>String(n).padStart(2,'0'),date=(d=new Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),shift=(s,n)=>{let d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return date(d)},week='日一二三四五六',dow=s=>new Date(s+'T12:00').getDay(),fmt=s=>s>=3600?Math.floor(s/3600)+' 小時 '+Math.floor(s%3600/60)+' 分':s>=60?Math.floor(s/60)+' 分 '+s%60+' 秒':s+' 秒'
let db=JSON.parse(localStorage.studyflow1||'null')||{tasks:[],logs:[],notes:[],minutes:25},day=date(),page=0,mode=db.timer?.mode||0,selected=db.timer?.id||'',box=$('box')
const save=()=>localStorage.studyflow1=JSON.stringify(db),task=id=>db.tasks.find(t=>t.id==id),sum=d=>db.logs.reduce((a,l)=>a+(l.day==d?l.sec:0),0),go=i=>{page=i;render()},dlg=(title,body)=>{box.innerHTML='<div class="row"><h2>'+title+'</h2><button class="flat" onclick="box.close()">✕</button></div>'+body;box.showModal()}
const art=`<svg viewBox="0 0 640 340" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0.35" y2="1"><stop stop-color="#302e78"/><stop offset=".52" stop-color="#7776df"/><stop offset=".83" stop-color="#ffc0b2"/></linearGradient><linearGradient id="shade"><stop stop-color="#252454"/><stop offset="1" stop-color="#362b73" stop-opacity="0"/></linearGradient><g id="tree"><path d="M0 0l-7 17h4l-8 13h6l-9 15h28L5 30h6L3 17h4Z"/></g></defs><rect width="640" height="340" fill="url(#sky)"/>${Array.from({length:47},(_,i)=>'<circle fill="white" opacity=".65" cx="'+(i*137%640)+'" cy="'+(i*i*17%137)+'" r="'+(i%3*.5+.5)+'"/>').join('')}<circle cx="495" cy="151" r="57" fill="#fff1cf" opacity=".16"/><circle cx="495" cy="151" r="44" fill="#fff3d4"/><path fill="#a48edb" d="M0 240L324 147 390 196 426 176 498 213 589 146 640 188V340H0"/><path fill="#6a65ba" d="M0 180L290 137 400 211 463 229 555 190 640 137V340H0"/><path fill="#48489c" d="M0 182L300 211 445 265 575 219 640 178V340H0"/><path fill="#282c69" d="M0 240Q400 335 640 215V340H0"/><g fill="#282c69">${Array.from({length:35},(_,i)=>'<use href="#tree" transform="translate('+(375+i*8)+' '+(277-i*i*.052)+') scale('+(i%5*.21+.3)+') translate(0 -42)"/>').join('')}</g><rect width="600" height="340" fill="url(#shade)"/></svg>`
function hero(){let t=db.timer;return `<section class="hero">${art}<div>${['番茄鐘','正計時','休息'].map((n,i)=>`<button class="${mode==i?'active':''}" onclick="mode=${i};render()" ${t?'disabled':''}>${n}</button>`).join(' ')} <button onclick="settings()" ${t?'disabled':''}>設定</button><div id="clock" class="time"></div>${mode==2?'<p>休息時間不列入統計</p><br>':`<select aria-label="選擇任務" onchange="selected=this.value" ${t?'disabled':''}><option value="">自由學習</option>${db.tasks.map(a=>`<option value="${a.id}" ${selected==a.id?'selected':''}>${esc(a.sub+' · '+a.name)}</option>`).join('')}</select>`}<div><button class="start" onclick="toggle()">${t?.start?'Ⅱ　暫停':t?'▶　繼續':mode==2?'▶　開始休息':'▶　開始專注'}</button> ${t?'<button onclick="finish()">結束</button>':''}</div></div></section>`}
function settings(){dlg('番茄鐘設定','<form onsubmit="event.preventDefault();db.minutes=+this.m.value;save();box.close();render()">專注分鐘數（休息固定 5 分鐘）<input name="m" required type="number" min="1" max="180" value="'+db.minutes+'"><button class="primary">儲存</button></form>')}
function elapsed(t){return t.ms+(t.start?Date.now()-t.start:0)}
function toggle(){let t=db.timer;if(!t){let a=task(selected);db.timer={mode,id:selected,sub:a?.sub||'自由學習',name:a?.name||'自主閱讀',ms:0,start:Date.now(),parts:[]}}else if(t.start){pause(t)}else t.start=Date.now();save();render()}
function pause(t){let end=Date.now();if(mode!=1)end=Math.min(end,t.start+limit()-t.ms);t.parts.push([t.start,end]);t.ms+=end-t.start;t.start=0}
function limit(){return (mode==2?5:db.minutes)*60000}
function finish(){let t=db.timer;if(!t)return;if(t.start)pause(t);let sec=Math.floor(t.ms/1000),carry=0,firstLog=db.logs.length;if(mode!=2)for(let [a,b] of t.parts)while(a<b){let d=date(new Date(a)),e=Math.min(b,+new Date(shift(d,1)+'T00:00')),ms=e-a+carry;carry=ms%1000;if(db.logs.length>firstLog&&db.logs.at(-1).day===d)db.logs.at(-1).sec+=Math.floor(ms/1000);else if(ms>=1000)db.logs.push({day:d,sec:Math.floor(ms/1000),sub:t.sub,name:t.name,id:t.id});a=e}
let rest=mode==2;delete db.timer;mode=0;save();render();dlg(rest?'休息結束':'本次專注 '+fmt(sec),rest?'準備好就開始下一輪吧。':(sec?'已加入學習統計。':'未滿一秒，未記錄。')+'<p><button onclick="box.close();mode=2;go(0)">休息 5 分鐘</button></p>')}
function tick(){let t=db.timer,n=t?elapsed(t):0;if(t&&mode!=1&&n>=limit())return finish();let s=mode==1?Math.floor(n/1000):Math.ceil((limit()-n)/1000),v=pad(Math.floor(s/60))+':'+pad(s%60);if($('clock'))$('clock').textContent=v;document.title=t?v+' · StudyFlow':'StudyFlow'}
setInterval(tick,300)
function edit(id){let a=task(id)||{day,at:'19:00',sub:'',name:'',mins:50};dlg(id?'編輯任務':'新增任務',`<form id="editor"><label>科目<input required name="sub" placeholder="電子學" value="${esc(a.sub)}"></label><label>學習內容<input required name="topic" placeholder="判斷 MOSFET 操作區域" value="${esc(a.name)}"></label>日期<input required name="d" type="date" value="${a.day}">開始時間<input required type="time" name="at" value="${a.at}">預計分鐘數<input required name="mins" type="number" min="1" max="1440" value="${a.mins}"><p id="warn"></p><div class="row"><button class="primary">儲存任務</button>${id?'<button type="button" onclick="removeTask('+id+')">刪除</button>':''}</div></form>`);$('editor').onsubmit=e=>{e.preventDefault();let f=e.target,b={id:id||Date.now(),day:f.d.value,at:f.at.value,mins:+f.mins.value,sub:f.sub.value.trim(),name:f.topic.value.trim(),done:!!a.done},start=x=>+new Date(x.day+'T'+x.at);if(!b.sub||!b.name)return $('warn').textContent='請填寫科目和內容';if(db.tasks.some(x=>x.id!=id&&start(x)<start(b)+b.mins*60000&&start(b)<start(x)+x.mins*60000))return $('warn').textContent='與其他任務重疊，請調整時間。';if(id)Object.assign(a,b);else db.tasks.push(b);day=b.day;save();box.close();go(1)}}
function removeTask(id){if(db.timer?.id==id)return $('warn').textContent='請先結束計時';if(confirm('刪除此任務？已記錄的時間會保留。')){db.tasks=db.tasks.filter(a=>a.id!=id);save();box.close();render()}}
function calendar(){let list=db.tasks.filter(a=>a.day==day).sort((a,b)=>a.at.localeCompare(b.at));return `<section><div class="row"><h2>學習行事曆</h2><input aria-label="日期" style="width:auto" type="date" value="${day}" onchange="if(this.value){day=this.value;render()}"></div><div class="days">${Array.from({length:7},(_,i)=>{let d=shift(day,i-3);return `<button onclick="day='${d}';render()" class="${d==day?'primary':''}"><span>${week[dow(d)]}</span><b>${+d.slice(-2)}</b>${db.tasks.some(a=>a.day==d)?'•':' '}</button>`}).join('')}</div><div class="row"><small>${day==date()?'今天':day}　已完成 ${list.filter(a=>a.done).length} / ${list.length}</small><button class="flat" onclick="edit()">＋ 新增</button></div>${list.map(a=>`<article><input type="checkbox" ${a.done?'checked':''} onchange="task(${a.id}).done=this.checked;save();render()"><div><b style="${a.done?'text-decoration:line-through':''}">${esc(a.name)}</b><br><small>${a.at} · ${esc(a.sub)} · ${a.mins} 分</small></div><button onclick="edit(${a.id})">編輯</button><button class="active" onclick="begin(${a.id})">▶</button></article>`).join('')||'<div class="empty">這天還沒有安排，先排一個學習任務吧。</div>'}</section>`}
function begin(id){if(db.timer)return dlg('已有計時進行中','請回首頁結束目前的計時。');selected=id;mode=0;go(0);toggle();scrollTo(0,0)}
function stats(){let ds=Array.from({length:7},(_,i)=>shift(date(),i-6)),n=ds.map(sum),mx=Math.max(1,...n),groups=new Map;for(let l of db.logs)if(ds.includes(l.day))groups.set(l.sub,(groups.get(l.sub)||0)+l.sec);return `<section><div class="row"><h2>今日專注</h2><button class="flat" onclick="go(3)">學習統計 ↗</button></div><strong style="font-size:32px">${fmt(sum(date()))}</strong><div class="chart">${ds.map((d,i)=>`<div title="${d} · ${fmt(n[i])}"><div class="bar" style="height:${5+n[i]*92/mx}px;background:${i==6?'#6357e7':n[i]?'#bbb6fa':'#ececf5'}"></div><small>${i==6?'今':week[dow(d)]}</small></div>`).join('')}</div><br><div class="row"><small>近七天累計</small><b class="badge">${fmt(n.reduce((a,b)=>a+b))}</b></div>${page==3?'<h3>近七天科目分布</h3>'+([...groups].map(([k,v])=>esc(k)+'　'+fmt(v)+'<progress value="'+v+'" max="'+n.reduce((a,b)=>a+b)+'"></progress>').join('')||'尚無紀錄')+'<h3>全部紀錄（依專注時段）</h3>'+db.logs.slice().reverse().map(l=>`<article><div>${esc(l.sub+' · '+l.name)}<br><small>${l.day}</small></div>${fmt(l.sec)}</article>`).join(''):''}</section>`}
function choices(){return `<select id="kind" onchange="draft()"><option>提示｜一次只問一個引導問題，不給答案</option><option>批改｜找出第一個錯誤並解釋原因</option><option>驗收｜出一道類題，等我作答後再批改</option><option>排程｜依可用時段與考期排讀書計畫，避開已有任務，列出日期、時間、科目、分鐘數</option><option>分析｜根據近七天紀錄提供兩項調整建議，區分事實與推測，不能以時間推斷學會程度</option><option>解說｜回答問題，逐步推導，依學生的追問調整詳略</option></select>`}
function review(i){edit();$('editor').topic.value='複習 '+db.notes[i].q.slice(0,50)}
function draft(){db.q=$('q').value;db.kind=$('kind').selectedIndex;save()}
async function copyP(b){$('pr').select();try{await navigator.clipboard.writeText($('pr').value);b.textContent='已複製'}catch{b.textContent='請按 Ctrl+C'}}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='StudyFlow-'+date()+'.json';a.click()}
function render(){let names=['首頁','行事曆','AI 教練','學習統計'];$('nav').innerHTML=names.map((n,i)=>`<button class="${page==i?'active':''}" onclick="go(${i})">${n}</button>`).join('');$('app').innerHTML='<div class="row"><h1>'+(page?names[page]:'今天，從專注開始')+'</h1><small>'+date()+'　星期'+week[dow(date())]+'</small></div><div class="'+(page?'':'grid')+'" style="margin-top:20px">'+[hero()+stats()+calendar()+tutor(),calendar(),tutor(),stats()][page]+'</div>';if($('kind'))$('kind').selectedIndex=db.kind??5;if($('thread'))$('thread').scrollTop=$('thread').scrollHeight;tick()}
let key='',generated='',sent=''
const model='gemini-3.1-flash-lite'
function promptView(){
 draft()
 if(!db.q.trim()){ $('q').placeholder='請先輸入題目或排程需求';return $('q').focus() }
 generated=sent=''
 const p=buildPrompt()
 showPrompt(p)
}
function buildPrompt(){
 const context=[
 '先確認學生的推理，只提供一個可執行的下一步，不要透露最後的判斷。',
 '先重述學生的判斷，標明第一處錯誤，提供理由及一個讓學生自行修正的問題。',
 '保持相同觀念但改數值，題目必須可解。不要提供解答。',
 '只回傳 JSON 陣列，每項格式為 {"day":"YYYY-MM-DD","at":"HH:mm","mins":25,"sub":"科目","name":"任務"}。使用當地時間，限未來時段，避免重疊，不跨午夜，最多30項。不可行就回傳空陣列。已占用時段 '+JSON.stringify(db.tasks.map(a=>[a.day,a.at,a.mins])),
 '近七天已完成專注紀錄（科目、日期、秒）'+JSON.stringify(db.logs.filter(l=>l.day>=shift(date(),-6)).map(l=>[l.sub,l.day,l.sec]))
 ][db.kind]||'直接回答，搭配具體例子。'
 return ['你是大學生的學習教練，使用繁體中文。除 JSON 任務外，公式用 $...$ 或 $$...$$ 包住，標題簡短，段落清楚。',$('kind').value,context,'當地時間 '+date()+' '+new Date().toTimeString().slice(0,5),db.kind<3?'學習任務 '+(task(selected)?.name||'自由學習'):'','學生輸入 '+db.q].join('\n')
}
function showPrompt(p){
 dlg('教練工作台',`<small>Gemini 3.1 Flash-Lite · 送出前請確認內容</small><textarea id="pr">${esc(p)}</textarea>
 <details ${key?'':'open'}><summary>API 金鑰 · ${key?'本頁已設定':'尚未設定'}</summary>
 <input type="password" autocomplete="off" id="api" placeholder="貼上自己的免費專案金鑰">
 <small>直接送往 Google，僅在這個頁面暫存。請勿輸入個資，確認專案未開啟付費。<a target="_blank" rel="noreferrer" href="https://aistudio.google.com/apikey">取得金鑰</a></small></details>
 <div class="row"><button class="primary" onclick="ask(this)">送出給 Gemini</button><button onclick="key='';$('api').value='';$('status').textContent='金鑰已清除'">清除金鑰</button></div>
 <p id="status" role="status"></p>
 <div id="pretty"></div><details id="raw" open><summary>檢視或編輯原文</summary><textarea id="reply" oninput="$('pretty').innerHTML=formatted(this.value)" style="min-height:155px" placeholder="模型回覆會顯示在這裡，也可以手動貼入外部模型的結果。"></textarea></details>
 <div class="row"><button onclick="copyP(this)">複製 Prompt</button><a href="https://chatgpt.com/" target="_blank" rel="noreferrer">外部提問 ↗</a><button class="primary" onclick="note()">儲存筆記</button></div>
 ${db.kind==3?'<button class="active" onclick="previewPlan()">檢查時段並預覽排程</button><div id="plan"></div>':'<button class="active" onclick="follow()">帶著回覆繼續追問</button>'}`)
}
async function ask(btn,direct){
 const status=direct?{}:$('status'),out=direct?{}:$('reply'),prompt=direct?.p||$('pr').value.trim()
 if(!direct)key=$('api').value.trim()||key;if(!direct)$('api').value=''
 if(!key)return status.textContent='請展開 API 金鑰設定，或使用外部提問。'
 if(!prompt)return status.textContent='請填寫 Prompt。'
 btn.disabled=true;status.textContent='正在等待 Gemini 回覆…'
 try{
 const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
 method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
 body:JSON.stringify({contents:[...(direct?.history||[]),{role:'user',parts:[{text:prompt}]}],generationConfig:db.kind===3?{responseMimeType:'application/json'}:{}}),signal:AbortSignal.timeout(60000)})
 if(!res.ok){status.textContent=({400:'請確認金鑰與提示格式',403:'請檢查專案權限及免費資格',429:'已達額度或頻率上限，請稍後再試',404:'模型暫不可用'})[res.status]||'服務暫時無法使用';return}
 const data=await res.json(),answer=data.candidates?.[0]?.content?.parts?.filter(a=>!a.thought).map(a=>a.text).join('')
 if(!answer)return status.textContent='沒有文字回覆，請調整題目。'
 if(direct)return {answer};if(!out.isConnected)return
 sent=prompt;generated=out.value=answer;$('pretty').innerHTML=formatted(answer);$('raw').open=false;status.textContent='Gemini 已回覆，請核對內容並保留截圖。'
 }catch{status.textContent='連線失敗或逾時，可複製 Prompt 改用外部提問。'}finally{btn.disabled=false;if(direct&&status.textContent!=='正在等待 Gemini 回覆…')direct.error=status.textContent}
}
function capture(){
 const r=$('reply').value.trim(),p=$('pr').value.trim()
 if(!r){$('status').textContent='請先取得回覆';return false}
 db.notes.push({q:db.q,p,r,source:r===generated.trim()&&p===sent?model:'外部或編輯後回覆'})
 db.q='';return true
}
function note(){if(capture()){save();box.close();go(2)}}
function follow(){if(capture()){let a=db.notes.at(-1);db.q=a.q+'\n教練：'+a.r+'\n我的回答：';if(db.kind==2)db.kind=1;save();box.close();go(2);$('q').focus()}}
function validatePlan(raw,tasks,now=Date.now()){
 let list
 try{list=JSON.parse(raw.trim().replace(/^```(?:json)?/i,'').replace(/```$/,''))}catch{throw Error('請貼上完整 JSON 陣列。')}
 if(!Array.isArray(list)||!list.length||list.length>30)throw Error('需要 1 至 30 個任務，請調整可用時間。')
 let result=[],start=a=>+new Date(a.day+'T'+a.at)
 for(let x of list){
 if(!x||typeof x.day!='string'||!/^\d{4}-\d\d-\d\d$/.test(x.day)||typeof x.at!='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.at)||date(new Date(start(x)))!==x.day||!Number.isInteger(x.mins)||x.mins<1||x.mins>1440||![x.sub,x.name].every(v=>typeof v=='string'&&v.trim()))throw Error('格式不符，請檢查日期、時間、整數分鐘、科目及名稱。')
 let a=start(x),b=a+x.mins*60000
 if(a<now||date(new Date(b-1))!=x.day)throw Error('含過去或跨日任務，請調整。')
 if([...tasks,...result].some(y=>start(y)<b&&a<start(y)+y.mins*60000))throw Error(x.day+' '+x.at+' 時間重疊，尚未加入任何任務。')
 result.push({day:x.day,at:x.at,mins:x.mins,sub:x.sub,name:x.name,id:now+result.length,done:false})
 }
 return result.sort((a,b)=>start(a)-start(b))
}
function previewPlan(){
 let raw=$('reply').value,area=$('plan');area.innerHTML=''
 try{
 let list=validatePlan(raw,db.tasks)
 area.innerHTML=list.map(x=>'<article>'+esc(x.day+' '+x.at+' · '+x.sub+' · '+x.name+' · '+x.mins+' 分')+'</article>').join('')+'<button class="primary" id="commitPlan">確認加入行事曆並存筆記</button>'
 $('commitPlan').onclick=()=>{
 if(raw!==$('reply').value)return previewPlan()
 try{list=validatePlan(raw,db.tasks)}catch{return previewPlan()}
 if(capture()){db.tasks.push(...list);day=list[0].day;save();box.close();go(1)}
 }
 }catch(e){area.textContent=e.message}
 area.scrollIntoView({block:'nearest'})
}
let pending=null,notice=''
db.chat??=[]
function tutor(){
const items=db.chat.map((m,i)=>`<div class="msg mine">${esc(m.q)}</div><div class="msg"><small>✧ Gemini · ${esc(m.mode)}</small>${formatted(m.r)}<div class="row"><button onclick="pin(${i})">${m.saved?'已存筆記':'存為筆記'}</button>${m.kind===3?`<button class="active" onclick="openPlan(${i})">檢查並加入行事曆</button>`:''}<details><summary>查看 Prompt</summary><pre>${esc(m.p)}</pre></details></div></div>`).join('')
return `<section class="coach"><div class="row"><h2>✧ AI 解題教練</h2><div><button onclick="configure()">${key?'已設定金鑰':'設定金鑰'}</button> <button onclick="fresh()" ${pending?'disabled':''}>新對話</button></div></div>
<small>Gemini 3.1 Flash-Lite · 傳送最近 6 輪對話，紀錄保存在此瀏覽器</small>
<div id="thread" role="log">${items}${pending?`<div class="msg mine">${esc(pending.q)}</div><p>教練正在回覆…</p>`:items?'':'<div class="empty">想先弄懂哪個觀念？<br><button onclick="example()">試問 MOSFET 操作區域</button></div>'}</div>
<p role="status" style="color:#a03824">${esc(notice)}</p>
${choices()}<textarea id="q" oninput="draft()" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&event.keyCode!==229){event.preventDefault();sendChat()}" style="min-height:74px" placeholder="輸入問題或接著追問，Shift + Enter 換行">${esc(db.q||'')}</textarea>
<div class="row"><button onclick="promptView()" ${pending?'disabled':''}>進階預覽／手動貼回</button><button class="primary" onclick="sendChat()" ${pending?'disabled':''}>傳送 ↑</button></div>
${page===2?'<h3>學習筆記</h3>'+db.notes.slice().reverse().map((a,i)=>`<details><summary>${esc(a.q)}</summary><small>${esc(a.source||'外部回覆')}</small><details><summary>查看 Prompt</summary><pre>${esc(a.p)}</pre></details>${formatted(a.r)}<button onclick="review(${db.notes.length-i-1})">排入複習</button></details>`).join(''):''}</section>`
}
function example(){$('q').value='NMOS 的 VGS=3 V、Vth=1 V、VDS=1 V，怎麼判斷操作區域？';draft();$('q').focus()}
function configure(send=false){
 dlg('連接 Gemini',`<p>金鑰只暫存於目前頁面，重整後需重新輸入。問題與最近六輪問答會傳給 Google。排程會附上已占用時段，分析會附上近七天紀錄。</p><a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">取得 API 金鑰 ↗</a><form id="connect"><input required type="password" autocomplete="off" id="secret" placeholder="貼上免費專案的 API 金鑰"><button class="primary">${send?'設定並傳送':'完成設定'}</button></form><button onclick="key='';box.close();render()">清除金鑰</button>`)
 $('connect').onsubmit=e=>{e.preventDefault();key=$('secret').value.trim();$('secret').value='';box.close();render();if(send&&key)sendChat()}
}
function fresh(){if(db.chat.length&&!confirm('清除目前對話？已存筆記會保留。'))return;db.chat=[];db.q='';notice='';save();render()}
function pin(i){let m=db.chat[i];if(!m.saved){db.notes.push({q:m.q,p:m.p,r:m.r,source:model});m.saved=true;save();render()}}
function openPlan(i){let m=db.chat[i];db.q=m.q;db.kind=3;showPrompt(m.p);$('reply').value=generated=m.r;sent=m.p;previewPlan()}
async function sendChat(){
 if(pending)return
 draft()
 if(!db.q.trim())return $('q').focus()
 if(!key)return configure(true)
 let m={q:db.q,p:buildPrompt(),kind:db.kind,mode:$('kind').value.split('｜')[0]}
 let history=db.chat.slice(-6).flatMap(x=>[{role:'user',parts:[{text:x.q}]},{role:'model',parts:[{text:x.r}]}])
 pending=m;notice='';db.q='';render()
 let result=await ask({}, {get p(){return m.p},history,set error(v){notice=v}})
 if(result){m.r=result.answer;db.chat.push(m);if(m.kind===2&&db.kind===2)db.kind=1}
 else db.q=m.q+(db.q?'\n'+db.q:'')
 pending=null;save();render();$('q')?.focus()
}
render()
