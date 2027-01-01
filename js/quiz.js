// 通用做题：一次一题，立刻讲解，错题进错题本
// 题目 id：g:课:序号（语法）、m:卷:题号（试卷）、l:卷:题号（听力）
function itemOf(id){const[k,a,b]=id.split(':');
  if(k==='g'){const g=GR.find(x=>x.id===a),p=g?.p[b];return p&&{id,tag:g.lv+' 语法',s:ja(p.s),o:p.o.map(x=>ja(x)),a:p.a,e:`<b lang="ja">${esc(p.n)}</b>　${esc(p.m)}<br>${mx(p.e)}<br><a href="#lesson/${a}/${b}">回看这个句型的讲解</a>`,sk:'G'}}
  if(k==='m'){const E=EX[a],sec=E?.secs.find(s=>s.q.some(q=>q.i==b)),q=sec?.q.find(q=>q.i==b);return q&&{id,tag:E.lv+' '+q.t,pre:q.p!=null?passHTML(sec.ps[q.p]):'',s:ja(q.s),o:q.o.map(x=>ja(x)),a:q.a,e:(q.od?`正确顺序：${ja(q.od.join('　'))}<br>`:'')+esc(q.e),sk:q.p!=null&&q.t!=='文章の文法'?'R':'G',hint:HINT[q.t]}}
  if(k==='l'){const q=EX[a]?.L.find(q=>q.i==b);return q&&{id,tag:EX[a].lv+' '+q.t,au:'audio/'+q.f+'.mp3',s:q.sp?ja('{録音|ろくおん}を{聞|き}いて、{選|えら}んでください。'):ja(q.q),o:q.sp?q.o.map((_,i)=>String(i+1)):q.o.map(x=>ja(x)),a:q.a,e:esc(q.e)+`<br><a href="#lis/${a}/${b}">看原文并精听</a>`,sk:'L'}}
  if(k==='c'){const c=S.custom.find(c=>c.id===a),q=c?.q[b];return q&&{id,tag:c.lv+' 新题',pre:c.kind==='R'?`<div class="pass" lang="ja">${c.text.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:'',script:c.kind==='L'?c.script:null,s:`<span lang="ja">${esc(q.s)}</span>`,o:q.o.map(x=>`<span lang="ja">${esc(x)}</span>`),a:q.a,e:esc(q.e),sk:c.kind}}}
const HINT={'漢字読み':'选出划线词的读音','表記':'选出划线词的汉字写法','語形成':'选出能构成正确词语的部分','文脈規定':'选出最合适的词','言い換え類義':'选出和划线部分意思最接近的一项','用法':'选出正确使用这个词的句子','文法形式':'选出最合适的一项','組み立て':'四块拼成一句，选出 ★ 位置的那一块'};
function passHTML(ps){if(!ps)return'';let h='',tb=[];const fl=()=>{if(tb.length){h+=`<div class="scroll"><table>${tb.map((r,i)=>`<tr>${r.map(c=>i?`<td>${ruby(c)}</td>`:`<th>${ruby(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;tb=[]}};
  for(const p of ps){if(Array.isArray(p)){tb.push(p);continue}fl();h+=`<p>${ruby(p)}</p>`}fl();return`<div class="pass" lang="ja">${h}</div>`}
const addErr=id=>{if(!/^[gmlc]:/.test(id))return;const k='q:'+id;if(!S.voc[k])S.voc[k]={s:.4,f:6,due:addDays(day(),1),l:day(),n:1,p:1}};
const errAll=()=>Object.keys(S.voc).filter(k=>k.startsWith('q:')&&itemOf(k.slice(2))),errDue=()=>errAll().filter(k=>S.voc[k].due<=day());
function runQuiz(el,{title,items,sk,act,name,done,back='#today',intro='',review}){const t0=Date.now(),R=[];let i=0;items=items.filter(Boolean);
  if(!items.length){el.innerHTML=`<h1>${esc(title)}</h1><p>这里还没有题目。</p><a class="btn" href="${back}">返回</a>`;return}
  const au=new Audio();
  const show=()=>{const q=items[i];if(!q)return fin();let ans=null;
    el.innerHTML=`<div class="qh"><a href="${back}" class="mute">退出</a><div class="t"><i style="width:${i/items.length*100}%"></i></div><span class="mute">${i+1} / ${items.length}</span></div>
    <div class="${q.pre?'rd':''}">${q.pre||''}<div><div class="row sb"><span class="mute small">${esc(q.tag||title)}</span>${/ruby|lang="ja"/.test(q.s+q.pre)?furiBtn():''}</div>${q.hint?`<p class="small mute" style="margin:0">${q.hint}</p>`:''}${q.au?`<audio controls src="${q.au}" preload="auto" style="width:100%;margin:10px 0"></audio>`:''}${q.script?'<button class="alt" id="sc">播放对话</button>':''}${q.play?`<button class="big" id="pl" aria-label="播放">播放</button>`:''}
    <p class="stem">${q.s}</p><div class="opts">${q.o.map((o,k)=>`<button class="opt" data-k="${k}"><b>${k+1}</b><span>${o}</span></button>`).join('')}</div><div id="ex"></div></div></div>`;
    furiApply();if(q.play){$('#pl').onclick=q.play;q.play()}if(q.script)$('#sc').onclick=()=>readScript(q.script);
    const choose=k=>{if(ans!=null)return;ans=k;const ok=k===q.a;R.push(ok);if(review)gradeW('q:'+q.id,ok?3:1);else if(!ok&&q.id)addErr(q.id);q.cb&&q.cb(ok);save();
      $$('.opt',el).forEach((b,j)=>{b.classList.toggle('ok',j===q.a);b.classList.toggle('no',j===k&&!ok);b.disabled=true});
      $('#ex').innerHTML=`<div class="note ${ok?'g':'r'}"><p><b>${ok?'正确':'不对，答案是 '+(q.a+1)}</b></p><p>${q.e||''}</p></div><div class="row"><button id="nx">${i+1<items.length?'下一题':'看结果'}</button>${q.id&&q.sk!=='L'?'<button class="alt" id="ai">让 AI 讲透这题</button>':''}</div><div id="ab"></div>`;
      $('#nx').onclick=()=>{i++;show();scrollTo(0,0)};$('#nx').focus({preventScroll:true});if($('#ai'))$('#ai').onclick=()=>aiAsk($('#ab'),`我是零基础开始学日语的中国学生，正在准备 JLPT。请用中文讲解下面这道题：逐词解释句子，说明正确选项为什么对、另外几个为什么错，最后给两个类似的例句。\n\n${q.pre?txt(q.pre)+'\n\n':''}${txt(q.s)}\n${q.o.map((o,j)=>(j+1)+'. '+txt(o)).join('\n')}\n正确答案：${q.a+1}`)};
    $$('.opt',el).forEach(b=>b.onclick=()=>choose(+b.dataset.k));
    document.onkeydown=e=>{if(!el.isConnected)return document.onkeydown=null;if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const n=+e.key;if(n>=1&&n<=q.o.length)choose(n-1);if(e.key===' '&&q.play&&e.target.tagName!=='BUTTON'){e.preventDefault();q.play()}}};
  const fin=()=>{document.onkeydown=null;const ok=R.filter(Boolean).length,min=(Date.now()-t0)/6e4;if(sk)logIt(sk,Math.min(min,items.length*3+3),act,name||title,Math.round(ok/items.length*100));const h=done?done(ok,items.length,R):'';
    el.innerHTML=`<h1>${ok} / ${items.length}</h1><p>${ok===items.length?'全对。':ok/items.length>=.8?'掌握得不错。':ok/items.length>=.6?'还有几处要回看。':'先回去看一遍讲解，再来做。'}${!review&&ok<items.length&&items.some(q=>q.id)?' 做错的已经放进错题本，明天会再出现。':''}</p>${h||''}<div class="row" style="margin-top:18px"><a class="btn" href="#today">回到今天</a><a class="btn alt" href="${back}">返回</a></div>`};
  if(intro){el.innerHTML=`<h1>${esc(title)}</h1>${intro}<button id="go">开始</button>`;$('#go').onclick=show}else show()}
const txt=h=>{const d=document.createElement('div');d.innerHTML=h;$$('rt',d).forEach(r=>r.remove());return d.textContent};
async function readScript(sc){const h=location.hash;for(const[w,t]of sc){if(location.hash!==h)return;await say(t,{who:/M|男|A/.test(w)?'M':'F'})}}
PAGES.errs=el=>{const a=errAll(),d=errDue(),by={};a.forEach(k=>{const t=itemOf(k.slice(2)).tag;by[t]=(by[t]||0)+1});
  el.innerHTML=`<h1>错题本</h1><p>${a.length?`共 ${a.length} 道，今天该重做 ${d.length} 道。`:'还没有错题。做语法课、试卷和听力时，答错的会自动放进来。'}答对后间隔会越拉越长，答错就从头再来。</p>${a.length?`<div class="row"><button id="go" ${d.length?'':'disabled'}>重做今天的 ${d.length} 道</button><button class="alt" id="al">随机重做 10 道</button></div><h2>错在哪里</h2><div class="bars">${Object.entries(by).sort((x,y)=>y[1]-x[1]).map(([t,n])=>`<div class="bar w"><span>${esc(t)}</span><div class="t"><i style="width:${n/Math.max(...Object.values(by))*100}%"></i></div><span>${n}</span></div>`).join('')}</div>`:'<a class="btn" href="#course">去上课</a>'}`;
  const run=l=>runQuiz(el,{title:'错题重做',items:l.map(k=>itemOf(k.slice(2))),sk:'G',act:'errs',name:'错题重做',back:'#errs',review:true});if($('#go'))$('#go').onclick=()=>run(pick(d,20));if($('#al'))$('#al').onclick=()=>run(pick(a,10))};
