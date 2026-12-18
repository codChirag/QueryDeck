'use strict';
const $=s=>document.querySelector(s), main=$('#main'), modal=$('#modal');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const levels={E:'Easy',M:'Medium',H:'Hard'}, ids=Object.keys(topics);
const lookup=id=>bank.find(q=>q.id===id);
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const shuffled=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const guest=new URLSearchParams(location.search).has('guest');
const key='querydeck.v1', empty=()=>({ratings:{},saved:[],notes:{},days:{},solved:[],drafts:{},history:[],dark:false,quiz:[],daily:{},session:null});
let state=empty(), storageOK=true;
try{if(!guest)Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}
let route='home', selected=[], expanded=false, current, reveal=false, filters={}, timer, focusBefore, worker, timeout, task=tasks[0], result='', quiz, noticeTimer;
function notify(msg){
 const el=$('#notice');el.textContent=msg;el.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),3000)
}
function save(){
 if(guest){$('#storage').textContent='Guest practice · Back to saved progress';$('#storage').href='./';return}
 try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}
 catch{if(storageOK)notify('Browser storage is full or blocked. Export your progress.');storageOK=false}
 $('#storage').textContent=storageOK?'Progress saved on this browser':'Temporary session · Export progress';
}
function done(q){return state.ratings[q.id]?.score===2}
function due(q){let r=state.ratings[q.id];return r&&r.next<=day()}
function streak(){let n=0,start=state.days[day()]?0:1;while(state.days[day(-n-start)]&&n<5000)n++;return n}
function record(id){
 let d=state.days[day()]??=[]; if(!d.includes(id))d.push(id);save();header()
}
function grade(q,score){
 const prev=state.ratings[q.id],interval=score===2?(prev?.score===2?Math.min(60,prev.interval*2):7):score===1?2:1;
 state.ratings[q.id]={score,interval,next:day(interval),last:day(),attempts:(prev?.attempts||0)+1};record(q.id);
}
function button(action,label,cls='secondary',data='',title=''){
 return '<button type="button" class="'+cls+'" data-act="'+action+'" data-id="'+esc(data)+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+label+'</button>'
}
const ib=(a,k,title,data='',on=false)=>button(a,icon(k,20,on),'ib'+(on?' on':''),data,title);
const bookmark=q=>ib('save','bookmark',state.saved.includes(q.id)?'Remove bookmark':'Bookmark question',q.id,state.saved.includes(q.id));
const bar=p=>'<div class="bar"><i style="width:'+p+'%"></i></div>';
const pct=(n,d)=>Math.round(100*n/(d||1));
const diff=d=>'<span class="level '+d+'">'+levels[d]+'</span>';
const tag=t=>'<span class="tag">'+logo(t,19)+esc(topics[t])+'</span>';
const select=(name,choices,value,aria)=>'<select aria-label="'+aria+'" id="'+name+'">'+Object.entries(choices).map(([v,s])=>'<option value="'+v+'" '+(String(value)===v?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>';
const optTopics={'':'All topics',...topics};
const byTopic=t=>bank.filter(q=>q.t===t);
const title=(h,p,actions='')=>'<div class="pageTitle"><div><h1>'+h+'</h1><p>'+p+'</p></div><div class="actions">'+actions+'</div></div>';
const emptyBox=(h,p,b='')=>'<section class="panel empty"><h2>'+h+'</h2><p>'+p+'</p>'+b+'</section>';
function header(){
 document.documentElement.classList.toggle('dark',state.dark);
 $('#header').innerHTML='<div class="top"><a class="brand" href="#home"><img src="logo.svg" alt="" width="35" height="35">QueryDeck</a><nav aria-label="Main">'+
 [['home','Dashboard'],['bank','Question bank'],['code','Code lab'],['mock','Mock interview'],['trend','Progress']].map(([k,s])=>'<a href="#'+k+'" '+(route===k?'aria-current="page"':'')+'>'+icon(k,18)+s+'</a>').join('')+
 '</nav><div class="tools"><a class="streak" href="#trend" title="Daily streak">'+fire+streak()+'<span> day streak</span></a><a class="ib '+(route==='saved'?'on':'')+'" aria-label="Bookmarks" title="Bookmarks" href="#saved">'+icon('bookmark',20,route==='saved')+(state.saved.length?'<i></i>':'')+'</a>'+ib('theme',state.dark?'sun':'moon',state.dark?'Light mode':'Dark mode')+'</div></div>';
}
function daily(){
 if(state.daily.date!==day()){
  const days=(Date.parse(day())-Date.UTC(2026,11,18))/86400000;
  const candidates=bank.filter(q=>q.d!=='E');
  state.daily={date:day(),id:candidates[(days*53+candidates.findIndex(q=>q.id==='spark1')+10000*candidates.length)%candidates.length].id};save();
 }
 return lookup(state.daily.id)||lookup('spark1')
}
function hero(){
 const q=daily(),finished=state.ratings[q.id]?.last===day();
 return '<section class="hero"><img src="stack.svg" alt="" class="art"><div class="heroText"><div class="eyebrow">'+icon(finished?'tick':'target',19)+(finished?'Daily challenge complete':'Daily challenge')+'</div><h1>'+esc(q.title)+'</h1><div class="meta">'+tag(q.t)+'<b></b>'+diff(q.d)+'<b></b><span>'+icon('clock',16)+({E:2,M:4,H:6}[q.d])+' min</span></div><div class="actions">'+button('open',icon(finished?'repeat':'play',16,!finished)+(finished?'Review answer':'Start challenge'),'primary',q.id)+button('shuffle',icon('shuffle',18)+'Shuffle','ghost')+'</div></div></section>';
}
function card(t){
 const rows=byTopic(t), n=rows.filter(done).length,p=pct(n,rows.length);
 return '<a class="topic panel" href="#bank/'+t+'"><div class="topicHeading">'+logo(t)+'<div><h3>'+topics[t]+'</h3><span>'+rows.length+' questions</span></div></div><div class="completion" title="'+n+' mastered">'+bar(p)+'<span>'+p+'%</span></div></a>'
}
function row(q){
 const r=state.ratings[q.id];
 return '<div class="row"><button class="questionLink" data-act="open" data-id="'+q.id+'"><span class="mark '+(r?'r'+r.score:'')+'" title="'+(r?['Revisit','Learning','Mastered'][r.score]:'Unseen')+'">'+(r?icon(r.score===2?'tick':'repeat',19):'')+'</span><span>'+esc(q.title)+'</span></button>'+tag(q.t)+diff(q.d)+bookmark(q)+'</div>';
}
function dashboard(){
 let review=bank.filter(due), picks=['sql1','spark6','python4','aws4','design1','model5','etl3','air2','stream5','behavior1'].map(lookup).filter(q=>!done(q));
 selected=review.length?review:picks.length?picks:bank.filter(q=>!done(q)).slice(0,6);
 if(!selected.length)selected=bank.slice(0,6);
 const resume=state.session?'<div class="resume panel">'+icon('clock')+'Your timed mock is in progress.<a href="#mock">Resume interview</a></div>':'';
 main.innerHTML=resume+hero()+'<section><div class="sectionHead"><h2>Practice by topic</h2>'+button('topics',expanded?'Show less '+icon('up',16):'View all '+ids.length+' '+icon('down',16),'plain')+'</div><div class="topics">'+ids.slice(0,expanded?ids.length:8).map(card).join('')+'</div></section>'+
 '<div class="sectionHead"><h2>'+(review.length?'Due for review':'Recommended questions')+'</h2><a class="plain" href="#bank'+(review.length?'/due':'')+'">View all</a></div><section class="panel rows">'+selected.slice(0,5).map(row).join('')+'</section>'+
 '<div class="sectionHead"><h2>More practice</h2></div><div class="split">'+[['quiz','Quick quiz','Check your understanding with five multiple-choice questions.'],['mock','Timed interview','Rehearse a full round and compare your responses with model answers.']].map(([k,h,p])=>'<a href="#'+k+'" class="panel feature">'+icon(k,25)+'<div><h3>'+h+'</h3><p>'+p+'</p></div></a>').join('')+'</div>';
}
function questionBank(){
 const saved=route==='saved';
 main.innerHTML=title(saved?'Bookmarks':'Question bank',saved?'Questions you saved for another round.':bank.length+' questions across '+ids.length+' data engineering topics.','<a href="#quiz" class="secondary">'+icon('flash')+'Quick quiz</a>'+button('random',icon('shuffle',17)+'Random question','primary'))+
 '<div class="filters"><label class="search">'+icon('search')+'<input aria-label="Search questions" type="search" placeholder="Search questions and answers" id="search" value="'+esc(filters.text)+'"></label>'+
 select('topic',optTopics,filters.topic,'Topic')+select('level',{'':'All levels',...levels},filters.level,'Difficulty')+select('status',{'':'All statuses',unseen:'Unseen',due:'Due for review',learn:'Learning',mastered:'Mastered',notes:'With notes'},filters.status,'Status')+'</div><div id="results"></div>';
 matches()
}
function matches(){
 const f=filters;
 selected=bank.filter(q=>(route!=='saved'||state.saved.includes(q.id))&&(!f.topic||f.topic===q.t)&&(!f.level||f.level===q.d)&&
  (!f.status||({unseen:!state.ratings[q.id],due:due(q),learn:state.ratings[q.id]&&!done(q),mastered:done(q),notes:state.notes[q.id]?.trim()})[f.status])&&
  (!f.text||[topics[q.t],q.title,q.a,q.example,q.code].join(' ').toLowerCase().includes(f.text.trim().toLowerCase())));
 const list=selected.slice(0,f.limit);
 $('#results').innerHTML='<div class="resultHead"><span>'+selected.length+' question'+(selected.length===1?'':'s')+'</span>'+button('clear','Clear filters','plain')+'</div>'+
 (list.length?'<div class="panel rows">'+list.map(row).join('')+'</div>':emptyBox(route==='saved'&&!state.saved.length?'No bookmarks yet':'No matches',route==='saved'&&!state.saved.length?'Use the bookmark icon on any question to save it here.':'Clear a filter or try a different search term.','<a class="secondary" href="#bank">Browse all questions</a>'))+
 (selected.length>list.length?'<div class="center">'+button('more','Load more questions')+'</div>':'');
 $('[data-act=random]').disabled=!selected.length;
}
const flows={
 etl2:[['Bronze','Raw JSON with source and arrival time.'],['Silver','One validated row per order.'],['Gold','Paid revenue by day and city.']],
 etl3:[['Claim','Reserve the batch ID atomically.'],['Write','Merge on stable business keys.'],['Verify','Reconcile totals before marking the batch complete.']],
 spark1:[['Inspect','Compare maximum and median shuffle bytes.'],['Distribute','Split the hot key or broadcast a small dimension.'],['Verify','Check row counts, totals and slowest task time.']],
 spark2:[['Driver','Creates a plan and schedules tasks.'],['Cluster manager','Allocates CPU and memory for executors.'],['Executors','Process partitions and report results.']],
 design1:[['Orders','Capture inserts, changes and refunds.'],['Stream','Partition by order and persist raw events.'],['Serve','Merge latest versions and rebuild affected totals.']],
 model5:[['Jan 1','Customer 7 lives in Pune. Version 1 starts.'],['Mar 1','Close version 1. Version 2 starts in Mumbai.'],['Result','A February sale still joins to Pune.']],
 aws16:[['Start query','Record the operation and execution ID.'],['Wait','Poll until the query reaches a terminal state.'],['Check','Verify data quality before publication.']],
 sql1:[['ROW_NUMBER','Scores 90, 90, 80 receive positions 1, 2, 3.'],['RANK','Scores 90, 90, 80 receive ranks 1, 1, 3.'],['DENSE_RANK','Scores 90, 90, 80 receive ranks 1, 1, 2.']],
 python5:[['Original','a = [[1]]. The inner list is mutable.'],['Shallow copy','b shares a’s inner list. Appending 2 changes both.'],['Deep copy','c has an independent list and stays [[1]].']],
 behavior2:[['Source','Name the business question and record grain.'],['Transform','Explain your trigger, deduplication and checks.'],['Consumer','Name the reader and how you verified delivery.']]
};
function visual(q){
 const steps=flows[q.id];if(!steps)return '';
 return '<div class="walkthrough"><div class="actions">'+steps.map(([label],i)=>button('step',esc(label),'secondary '+(!i?'chosen':''),q.id+':'+i)).join('')+'</div><p aria-live="polite">'+esc(steps[0][1])+'</p></div>'
}
function answer(q){
 return '<div class="answer"><h3>Model answer</h3><p>'+esc(q.a)+'</p>'+visual(q)+(q.code?'<pre><code>'+esc(q.code)+'</code></pre>':'')+'<div class="example"><strong>In practice</strong><p>'+esc(q.example)+'</p></div></div>'
}
function rating(q,action,score=state.ratings[q.id]?.score){
 return '<div class="rating"><h3>How did you do?</h3><div class="actions">'+['Revisit','Learning','Mastered'].map((x,i)=>button(action,x,'secondary '+(score===i?'chosen':''),q.id+':'+i)).join('')+'</div></div>'
}
function openQ(id,show=false){
 current=lookup(id);if(!current)return;
 if(!selected.some(q=>q.id===id))selected=[current,...bank.filter(q=>q!==current)];
 reveal=show;
 if(!modal.open){focusBefore=document.activeElement;modal.showModal()}
 drawQuestion();modal.scrollTop=0;
}
function drawQuestion(){
 const q=current,i=selected.indexOf(q);
 modal.setAttribute('aria-labelledby','questionTitle');
 modal.innerHTML='<div class="modalHead">'+tag(q.t)+diff(q.d)+'<span class="push"></span>'+bookmark(q)+ib('close','close','Close question')+'</div><h2 id="questionTitle">'+esc(q.title)+'</h2>'+
 '<label for="notes">Your answer or notes</label><textarea id="notes" maxlength="4000" placeholder="Explain it out loud or type your answer here…" rows="4">'+esc(state.notes[q.id])+'</textarea>'+
 (reveal?answer(q)+rating(q,'rate'):button('reveal',icon('bank')+'Reveal answer','primary'))+
 '<div class="modalFoot"><button class="secondary" data-act="prev" '+(i<=0?'disabled':'')+'>Previous</button><span>'+(i+1)+' of '+selected.length+'</span><button class="secondary" data-act="'+(i+1<selected.length?'next':'close')+'">'+(i+1<selected.length?'Next':'Finish')+'</button></div>';
}
modal.addEventListener('close',()=>{
 current=null;refresh();if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true})
});
function refresh(){
 if((route==='bank'||route==='saved')&&$('#results'))matches();
 else if(route==='home')dashboard();
 else if(route==='trend')progress()
}

function table(columns,values){
 return '<div class="scroll"><table><thead><tr>'+columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+values.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x===null?'NULL':x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function literal(v){return JSON.stringify(v).replace(/null/g,'None')}
function lab(){
 let sql=task.lang==='SQL', options=Object.fromEntries(tasks.filter(t=>t.lang===task.lang).map(t=>[t.id,(state.solved.includes(t.id)?'✓ ':'')+t.title]));
 const sample=sql?'<details open><summary>orders</summary>'+table(['id','customer_id','day','amount','status'],[[10,1,'2026-01-01',50,'paid'],[11,2,'2026-01-01',80,'paid'],[12,1,'2026-01-03',80,'paid'],[13,3,'2026-01-03',90,'cancelled'],[14,2,'2026-01-04',20,'paid'],[15,1,'2026-01-03',40,'paid']])+'</details><details><summary>customers</summary>'+table(['id','name','city'],[[1,'Ana','Pune'],[2,'Raj','Mumbai'],[3,'Lea','Pune'],[4,'Dev','Delhi']])+'</details>':'<h3>Example input</h3><pre>'+esc(literal(task.tests[0][0]))+'</pre><h3>Expected output</h3><pre>'+esc(literal(task.tests[0][1]))+'</pre>';
 main.innerHTML=title('Code lab',state.solved.length+' of '+tasks.length+' exercises passed · Code runs in your browser.')+
 '<div class="labControls">'+select('lang',{SQL:'SQL · SQLite',Python:'Python'},task.lang,'Language')+select('exercise',options,task.id,'Exercise')+button('nextTask','Next exercise')+'</div>'+
 '<div class="split lab"><section class="panel pad"><div class="meta">'+diff(task.d)+(state.solved.includes(task.id)?'<span>'+icon('tick')+' Passed</span>':'')+'</div><h2>'+task.title+'</h2><p>'+esc(task.ask)+'</p>'+sample+
 '<details><summary>Show solution</summary><pre>'+esc(task.solution)+'</pre><p>'+esc(task.ex)+'</p></details></section>'+
 '<section class="panel pad"><div class="line"><h3>'+task.lang+' editor</h3>'+button('resetCode','Reset editor','plain')+'</div><textarea maxlength="8000" spellcheck="false" aria-label="Code editor" id="editor">'+esc(state.drafts[task.id]??task.start)+'</textarea><div class="line">'+button('run',icon('play',15,true)+'Run tests','primary')+'<span class="muted">Ctrl + Enter</span></div><p class="hint">'+(sql?'Use one SQLite query. Column order and row order matter. Aliases are ignored.':'Return the result from solve(data). Printed output is ignored.')+' The first run loads the engine online. Run only code you trust.</p><div id="output" aria-live="polite">'+result+'</div></section></div>';
}
function stopWorker(){
 clearTimeout(timeout);if(worker)worker.terminate();worker=null
}
function run(){
 if(worker){stopWorker();result='';lab();return}
 const code=$('#editor').value;
 if(!code.trim()){notify('Enter a solution first.');return}
 const finish=html=>{stopWorker();result=html;lab()};
 const deadline=ms=>{clearTimeout(timeout);timeout=setTimeout(()=>finish('<p class="bad">Run timed out. Check your connection or reduce the work and retry.</p>'),ms)};
 try{
 worker=new Worker('./runner.js');$('#editor').readOnly=true;
 $('[data-act=run]').textContent='Stop run';$('#output').innerHTML='<p>Loading '+task.lang+' runtime…</p>';deadline(90000);
 worker.onerror=e=>finish('<p class="bad">'+esc(e.message||'Could not start the worker. Try refreshing this page.')+'</p>');
 worker.onmessage=({data})=>{
  if(data.started){deadline(7000);$('#output').textContent='Running tests…';return}
  if(data.error){finish('<pre class="bad">'+esc(data.error)+'</pre>');return}
  const rs=data.results,n=rs.filter(r=>r.ok).length,pass=n===rs.length;
  if(pass){if(!state.solved.includes(task.id))state.solved.push(task.id);record(task.id)}
  const show=x=>task.lang==='SQL'?table(x.columns,x.values):'<pre>'+esc(literal(x))+'</pre>';
  finish('<h3 class="'+(pass?'good':'bad')+'">'+n+' / '+rs.length+' tests passed</h3>'+rs.map((r,i)=>'<details '+(!r.ok||!i?'open':'')+'><summary>Case '+(i+1)+' · '+(r.ok?'Passed':'Failed')+'</summary>'+(r.input?'<p>Input</p><pre>'+esc(literal(r.input))+'</pre>':i?'<p>Alternate dataset</p><pre>'+esc(sets[i])+'</pre>':'')+'<p>Your result</p>'+show(r.actual)+(r.ok?'':'<p>Expected</p>'+show(r.want))+'</details>').join(''))
 };
 worker.postMessage({task,code,sets,schema});
 }catch(e){finish('<p class="bad">'+esc(e.message)+'</p>')}
}
function mockSetup(){
 if(state.session){mockRound();return}
 main.innerHTML=title('Mock interview','Practice under time pressure, then compare each response with a model answer.')+
 '<div class="split"><section class="panel pad"><h2>Set up a round</h2><div class="form">'+
 '<label>Topic'+select('mockTopic',{'':'Mixed topics',...topics},'','Interview topic')+'</label>'+
 '<label>Difficulty'+select('mockLevel',{'':'All levels',...levels},'','Interview difficulty')+'</label>'+
 '<label>Questions'+select('howMany',{3:'3 questions',5:'5 questions',8:'8 questions',10:'10 questions'},5,'Question count')+'</label>'+
 '<label>Time limit'+select('mins',{5:'5 minutes',10:'10 minutes',15:'15 minutes',30:'30 minutes',45:'45 minutes',60:'60 minutes'},15,'Time limit')+'</label></div><p id="available" class="hint"></p>'+button('startMock',icon('play',16,true)+'Start interview','primary')+'</section>'+
 '<section class="panel pad"><h2>How to practice</h2><ol><li>Explain your reasoning out loud, then type the main points. Only written responses are saved.</li><li>State assumptions, give an example and explain how you would verify it.</li><li>The timer keeps running if you switch pages. Answers stay hidden until submission.</li><li>Review your responses and rate them honestly. Ratings drive your review schedule.</li></ol></section></div>'+historyHTML();
 pool()
}
function pool(){
 const opts=bank.filter(q=>(!$('#mockTopic').value||q.t===$('#mockTopic').value)&&(!$('#mockLevel').value||q.d===$('#mockLevel').value));
 const count=Math.min(Number($('#howMany').value),opts.length);
 $('#available').textContent=count?'This round will include '+count+' of '+opts.length+' matching questions.':'No questions match. Choose another difficulty.';
 $('[data-act=startMock]').disabled=!count;return shuffled(opts).slice(0,count)
}
function clock(){
 const s=state.session;if(!s)return;
 const secs=Math.max(0,Math.ceil((s.end-Date.now())/1000));
 if(!secs){complete(true);return}
 if($('#time'))$('#time').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
}
function mockRound(){
 const s=state.session, q=lookup(s.ids[s.i]);
 main.innerHTML='<section class="panel pad narrow"><div class="line"><strong>Question '+(s.i+1)+' of '+s.ids.length+'</strong><span class="tag">'+icon('clock')+'<span id="time"></span></span></div>'+bar(pct(s.i+1,s.ids.length))+
 '<div class="meta">'+tag(q.t)+diff(q.d)+'</div><h2>'+esc(q.title)+'</h2><label for="response">Your response</label><textarea id="response" maxlength="4000" rows="8" placeholder="Write your reasoning and an example…">'+esc(s.answers[q.id])+'</textarea><div class="line">'+
 '<button class="secondary" data-act="backMock" '+(s.i?'':'disabled')+'>Previous</button>'+button('submitMock',s.i===s.ids.length-1?'Finish interview':'Next question','primary')+'</div><p class="hint">'+(guest?'Guest mode is temporary. Stay on this tab.':'Saved automatically. The clock continues if you leave this page.')+'</p><div class="actions">'+s.ids.map((id,i)=>button('jump',String(i+1),'ib '+(i===s.i?'chosen':s.answers[id]?.trim()?'good':''),i,'Question '+(i+1))).join('')+'</div></section>';
 clock()
}
function complete(expired){
 const s=state.session;if(!s)return;
 state.session=null;s.date=day();s.expired=expired;s.grades={};state.history.unshift(s);state.history=state.history.slice(0,15);
 if(Object.values(s.answers).some(a=>a.trim()))record('mock'+s.end);else save();
 if(route==='mock'){if(location.hash==='#mock/0')mockReview(0);else location.hash='mock/0'}else notify('Time is up. Review your round in Mock interview.')
}
function historyHTML(){
 return !state.history.length?'':'<div class="sectionHead"><h2>Recent interviews</h2></div><section class="panel">'+state.history.map((s,i)=>'<a class="history line" href="#mock/'+i+'"><strong>'+esc(s.date)+' · '+s.ids.length+' questions</strong><span>'+Object.values(s.grades).length+' reviewed · View round</span></a>').join('')+'</section>'
}
function mockReview(i){
 const s=state.history[i];if(!s){mockSetup();return}
 const n=Object.values(s.answers).filter(a=>a.trim()).length;
 main.innerHTML=title('Interview review',(s.expired?'Time expired. ':'')+n+' of '+s.ids.length+' answered · '+Object.values(s.grades).filter(x=>x===2).length+' rated mastered.','<a class="primary" href="#mock">New interview</a>')+
 s.ids.map(id=>{
  const q=lookup(id);return '<section class="panel pad review">'+tag(q.t)+'<h2>'+esc(q.title)+'</h2><h3>Your response</h3><p class="written">'+esc(s.answers[id]?.trim()||'No written response.')+'</p>'+answer(q)+rating(q,'mockGrade',s.grades[q.id]??-1)+'</section>'
 }).join('')
}
function progress(){
 const n=bank.filter(done).length,seen=Object.keys(state.ratings).length,dueCount=bank.filter(due).length;
 selected=bank.filter(due);
 main.innerHTML=title('Your progress','Mastery reflects your own ratings. Code tests and quiz results are scored separately.',button('export','Export progress')+button('import','Import')+(guest?'':'<a href="?guest" class="secondary">Guest practice</a>')+'<input id="file" type="file" accept=".json" hidden>')+
 '<div class="topics stats">'+[[n+' / '+bank.length,'Mastered'],[seen,'Questions rated'],[state.solved.length+' / '+tasks.length,'Exercises passed'],[streak(),'Day streak']].map(([v,l])=>'<div class="panel pad"><h2>'+v+'</h2><p>'+l+'</p></div>').join('')+'</div>'+
 '<div class="split progress"><section class="panel pad"><h2>Last 7 days</h2><div class="week">'+Array.from({length:7},(_,k)=>{const date=day(k-6),num=state.days[date]?.length||0;return '<div title="'+date+'"><strong>'+num+'</strong><i style="height:'+Math.min(80,3+num*6)+'px"></i>'+new Date(date+'T12:00').toLocaleDateString('en',{weekday:'short'})+'</div>'}).join('')+'</div><p class="hint">Distinct questions rated, exercises passed and rounds attempted per day.</p></section>'+
 '<section class="panel pad"><h2>'+dueCount+' due for review</h2><p>Revisit questions tomorrow, learning questions in two days and mastered questions in a week. Repeated mastery doubles the interval up to 60 days.</p><div class="actions"><a class="primary" href="#bank/'+(dueCount?'due':'')+'">'+(dueCount?'Review now':'Browse questions')+'</a><a class="secondary" href="#saved">'+state.saved.length+' bookmarks</a></div></section></div>'+
 '<div class="sectionHead"><h2>Topic mastery</h2></div><div class="topics">'+ids.map(card).join('')+'</div>'+historyHTML()+
 '<div class="sectionHead"><h2>Quick quizzes</h2><a class="plain" href="#quiz">Start quiz</a></div><section class="panel pad">'+(state.quiz.length?state.quiz.slice(0,5).map(s=>'<div class="line"><span>'+esc(s.date)+'</span><strong>'+s.score+' / 5 correct</strong></div>').join(''):'Complete a quiz to see your scores here.')+'</section><p class="hint">'+(guest?'Guest practice stays in memory until you reload or exit.':'Your ratings, notes and recent interviews stay in this browser. Export a backup to move between browsers. Keep the backup private.')+'</p>';
}

const quizItems=[
 ['gcp2','Which BigQuery layout suits date filters followed by selective customer lookups?','Partition by date and cluster by customer','Partition by a random value','Sort only after returning the query result'],
 ['snow6','Which action advances a Snowflake stream offset in normal use?','A committed DML statement consuming the stream','A plain SELECT','Resizing the warehouse'],
 ['dbt2','Which dbt function creates a dependency on another transformation model?','ref','source','var'],
 ['nosql3','Which mechanism divides distinct keys across servers?','Sharding','Read replication alone','Backing up the database'],
 ['ops5','Three nested layers each allow three total attempts. What is the maximum number of downstream calls?','27','9','6'],
 ['sql1','What does DENSE_RANK assign to scores 9, 9, 6 in descending order?','1, 1, 2','1, 1, 3','1, 2, 3'],
 ['sql2','Keep buyers with no paid orders. Where does the paid filter go in a LEFT JOIN?','In ON','In WHERE after the join','In ORDER BY'],
 ['sql5','What is COUNT(DISTINCT id) for 4, NULL, 4, 7?','2','3','4'],
 ['sql10','Which window frame gives row-by-row totals with a unique ordering?','ROWS from unbounded preceding through current row','ROWS between current row and unbounded following','The entire partition'],
 ['python5','Which change leaks through a shallow list copy?','Mutating a shared inner list','Replacing the copied outer list','Appending a scalar to the outer copy'],
 ['python8','Which construct streams records while retaining local state?','A generator using yield','A list comprehension','A tuple built from all the records'],
 ['python13','When is a Python default argument normally evaluated?','When the function is defined','When a call omits it','After every return'],
 ['spark1','Two join tasks read 40 times the median shuffle bytes. What should you inspect first?','Key frequency and partition skew','The number of output columns alone','The driver log retention policy'],
 ['spark3','What usually separates Spark stages within a job?','A shuffle boundary','Every filter call','Every input record'],
 ['spark9','Which operation can rebalance a DataFrame into more partitions?','repartition','coalesce without a shuffle','cache'],
 ['aws4','What happens to existing sink files when a Glue bookmark is rewound?','They remain unless managed separately','They are rolled back automatically','They become catalog partitions automatically'],
 ['aws12','Which Redshift style duplicates a full table on each node?','ALL','KEY','EVEN'],
 ['model8','Which metric is typically semi-additive?','End-of-day account balance','Units sold','Conversion rate'],
 ['etl4','When should an incremental watermark advance?','After verified durable publication','As soon as the source is queried','At the start of every scheduled run'],
 ['design4','At 1,000 events per second and 500 bytes each, what is the raw daily volume in decimal units?','43.2 GB','500 MB','4.32 TB'],
 ['air2','What is the best XCom payload for a large export?','A manifest URI','The entire exported table','An open file handle'],
 ['delta7','Which operation removes eligible unreferenced Delta files?','VACUUM','OPTIMIZE','MERGE'],
 ['stream2','How many consumers can actively read six Kafka partitions in one standard group of eight?','6','8','48'],
 ['stream4','Which timestamp should usually determine the sales day of a delayed purchase?','Event time in the business zone','Warehouse load time','The retry time'],
 ['pandas2','What does iloc[1:3] return on a five-row table?','Positions 1 and 2','Labels 1 through 3','Positions 1, 2 and 3'],
 ['azure4','What can connect ADF to a source on a private office network?','A reachable self-hosted integration runtime','A new file format','A separate schedule trigger'],
 ['quality3','One store sends a recent row. Nine stores send nothing. Which metric can look healthy?','The maximum event timestamp across stores','The fraction of stores reporting','The expected file count check'],
 ['git2','Which command downloads remote changes without integrating them into your branch?','git fetch','git merge','git pull --rebase'],
 ['git5','Which approach preserves shared history when undoing a published commit?','git revert','Reset and force push','Delete the remote main branch'],
 ['behavior4','What is the most defensible way to discuss an unknown production volume?','Name the missing measurement and where to verify it','Choose a plausible round number','Treat compressed file size as row count']
];
function newQuiz(){
 quiz={list:shuffled(quizItems).slice(0,5).map(([id,title,right,...others])=>({q:lookup(id),title,right,options:shuffled([right,...others])})),i:0,score:0};quizPage()
}
function quizPage(){
 if(!quiz){newQuiz();return}
 if(quiz.i>=5){main.innerHTML=emptyBox(quiz.score+' / 5 correct','Quiz complete. Results are saved in Progress.',button('newQuiz','Another round','primary')+' <a href="#trend" class="secondary">View progress</a>');return}
 const item=quiz.list[quiz.i],chosen=item.pick!==undefined;
 main.innerHTML='<section class="panel pad narrow"><div class="line"><h3>Quick quiz · '+(quiz.i+1)+' / 5</h3>'+tag(item.q.t)+'</div>'+bar(20*(quiz.i+1))+'<h2>'+esc(item.title)+'</h2>'+
 item.options.map((s,i)=>'<button class="option '+(chosen?(s===item.right?'right':i===item.pick?'wrong':''):'')+'" data-act="pick" data-id="'+i+'" '+(chosen?'disabled':'')+'>'+esc(s)+'</button>').join('')+
 (chosen?'<h3 class="'+(item.options[item.pick]===item.right?'good':'bad')+'">'+(item.options[item.pick]===item.right?'Correct':'Correct answer · '+esc(item.right))+'</h3><p>'+esc(item.q.a)+'</p>'+button('nextQuiz',quiz.i===4?'See results':'Next question','primary'):'')+'</section>'
}
function download(){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,...state,session:null})],{type:'application/json'}));link.download='querydeck-'+day()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
async function restore(file){
 if(!file)return;
 try{
  if(file.size>10000000)throw Error();
  const x=JSON.parse(await file.text());
  const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s);
  const vals=o=>{if(!o||Object.getPrototypeOf(o)!==Object.prototype||Object.hasOwn(o,'__proto__'))throw Error();return Object.values(o)};
  const ratingOK=s=>[0,1,2].includes(s);
  if(x.version!==1||![x.solved,x.history,x.saved,x.quiz].every(Array.isArray)||!x.saved.every(lookup)||!x.solved.every(id=>tasks.some(t=>t.id===id))||
    !vals(x.ratings).every(r=>ratingOK(r.score)&&validDate(r.next)&&Number.isInteger(r.interval))||!Object.keys(x.ratings).every(lookup)||
    ![...vals(x.notes),...vals(x.drafts)].every(v=>typeof v==='string')||
    !vals(x.days).every(Array.isArray)||!Object.keys(x.days).every(validDate)||
    !x.quiz.every(q=>validDate(q.date)&&Number.isInteger(q.score))||
    !x.history.every(s=>validDate(s.date)&&Array.isArray(s.ids)&&s.ids.every(lookup)&&vals(s.answers).every(v=>typeof v==='string')&&vals(s.grades).every(ratingOK)))throw Error();
  if(!confirm('Replace local progress and notes with this backup? Only import backups you created.'))return;
  const updated=empty();for(const k of ['solved','history','saved','quiz','ratings','days','drafts','notes'])updated[k]=x[k];
  updated.dark=state.dark;updated.session=state.session;state=updated;save();render();notify('Progress imported.')
 }catch{notify('This file is not a valid QueryDeck backup.')}
}
function render(){
 stopWorker();result='';
 if(modal.open)modal.close();
 let [r,sub]=location.hash.slice(1).split('/');
 route=['bank','code','mock','trend','saved','quiz'].includes(r)?r:'home';header();
 filters={topic:ids.includes(sub)?sub:'',level:'',status:sub==='due'?'due':'',text:'',limit:20};
 if(route==='home')dashboard();
 if(route==='bank'||route==='saved')questionBank();
 if(route==='trend')progress();
 if(route==='code'){task=tasks.find(t=>t.id===sub)||tasks[0];lab()}
 if(route==='mock'){if(/^\d+$/.test(sub))mockReview(+sub);else mockSetup()}
 if(route==='quiz')newQuiz();
 if(guest)main.insertAdjacentHTML('afterbegin','<div class="resume panel">Guest mode · Reloading clears this session.<a href="./">Exit guest mode</a></div>');
 window.scrollTo(0,0);main.focus({preventScroll:true})
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='search'){filters.text=el.value;filters.limit=20;matches()}
 if(el.id==='notes'&&current){state.notes[current.id]=el.value;save()}
 if(el.id==='response'&&state.session){state.session.answers[state.session.ids[state.session.i]]=el.value;save()}
 if(el.id==='editor'){state.drafts[task.id]=el.value;save();result='';$('#output').textContent=''}
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(['topic','level','status'].includes(id)){filters[id]=value;filters.limit=20;matches()}
 if(id==='exercise')location.hash='code/'+value;
 if(id==='lang')location.hash='code/'+tasks.find(t=>t.lang===value).id;
 if(['mockTopic','mockLevel','howMany'].includes(id))pool();
 if(id==='file')restore(e.target.files[0])
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='editor'){
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();if(!worker)run()}
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const el=e.target;el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}))}
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b){
  const href=e.target.closest('a')?.getAttribute('href');
  if(href==='#main'){e.preventDefault();main.focus();return}
  if(href===location.hash&&['#saved','#bank','#home','#mock'].includes(href)){e.preventDefault();render()}
  return;
 }
 const {act,id}=b.dataset,q=lookup(id),s=state.session;
 switch(act){
 case 'step':{
   const [qid,step]=id.split(':'),box=b.closest('.walkthrough');
   box.querySelectorAll('button').forEach(x=>x.classList.toggle('chosen',x===b));
   box.querySelector('p').textContent=flows[qid][step][1];break;
 }
 case 'theme':state.dark=!state.dark;save();header();break;
 case 'topics':expanded=!expanded;dashboard();break;
 case 'shuffle':state.daily.id=shuffled(bank.filter(q=>q.id!==state.daily.id))[0].id;save();dashboard();break;
 case 'open':if(b.closest('.hero'))selected=[q,...shuffled(bank.filter(x=>x!==q))];openQ(id,b.textContent.includes('Review answer'));break;
 case 'random':if(selected.length)openQ(shuffled(selected)[0].id);break;
 case 'reveal':reveal=true;drawQuestion();$('.answer').scrollIntoView({block:'nearest'});break;
 case 'rate':case 'mockGrade':{
   const [qid,v]=id.split(':'),score=Number(v);
   grade(lookup(qid),score);
   if(act==='rate'){drawQuestion();$('.rating').insertAdjacentHTML('beforeend','<p class="hint good" role="status">Next review · '+state.ratings[qid].next+'</p>');$('.rating').scrollIntoView({block:'nearest'})}
   else{const idx=Number(location.hash.split('/')[1]);state.history[idx].grades[qid]=score;save();mockReview(idx)}
   break
 }
 case 'save':{
  const saved=state.saved.includes(id);
  state.saved=saved?state.saved.filter(k=>k!==id):[...state.saved,id];save();header();
  if(modal.open)b.outerHTML=bookmark(q);else refresh();
  notify(saved?'Bookmark removed':'Question bookmarked');break
 }
 case 'next':case 'prev':openQ(selected[selected.indexOf(current)+(act==='next'?1:-1)].id);break;
 case 'close':modal.close();break;
 case 'more':filters.limit+=20;matches();break;
 case 'clear':filters={topic:'',level:'',status:'',text:'',limit:20};history.replaceState(null,'','#'+route);questionBank();break;
 case 'startMock':{
  const list=pool();if(!list.length)return;
  state.session={ids:list.map(q=>q.id),answers:{},i:0,end:Date.now()+Number($('#mins').value)*60000};save();mockRound();break
 }
 case 'jump':case 'backMock':case 'submitMock':
  if(!s)break;
  if(act==='submitMock'&&s.i===s.ids.length-1){complete(false);break}
  s.i=act==='jump'?Number(id):s.i+(act==='backMock'?-1:1);save();mockRound();window.scrollTo(0,0);break;
 case 'nextTask':location.hash='code/'+tasks[(tasks.indexOf(task)+1)%tasks.length].id;break;
 case 'run':run();break;
 case 'resetCode':stopWorker();delete state.drafts[task.id];save();result='';lab();break;
 case 'pick':{const item=quiz.list[quiz.i];item.pick=Number(id);if(item.options[item.pick]===item.right)quiz.score++;quizPage();break}
 case 'nextQuiz':quiz.i++;if(quiz.i===5){state.quiz.unshift({date:day(),score:quiz.score});state.quiz=state.quiz.slice(0,50);record('quiz'+Date.now())}quizPage();break;
 case 'newQuiz':newQuiz();break;
 case 'export':download();break;
 case 'import':$('#file').click();break;
 }
});
window.addEventListener('hashchange',render);
window.addEventListener('focus',clock);timer=setInterval(clock,1000);render();save();clock();
