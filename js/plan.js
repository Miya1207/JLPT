// 自适应计划：根据实际练习量、到期复习、薄弱项和距考试的天数，每天重新安排
const minsSince=(n,k,off=0)=>{const a=addDays(day(),-n-off+1),b=addDays(day(),-off);return S.log.filter(l=>l.d>=a&&l.d<=b&&(!k||l.sk===k)).reduce((x,l)=>x+l.min,0)};
const lvDone=l=>GR.filter(g=>g.lv===l).every(g=>S.steps[g.id]);
// 目标级别的课上完后，自动接着上下一级，一直到 N1
const lScope=()=>{const s=scope();let n;while((n=LVS[s.length])&&lvDone(s[s.length-1]))s.push(n);return s};
const ptDone=(g,k)=>!!S.steps[`p:${g.id}:${k}`],ptLeft=g=>g.p.map((_,k)=>k).filter(k=>!ptDone(g,k));
const lessons=()=>GR.filter(g=>lScope().includes(g.lv)),lessonLeft=()=>lessons().filter(g=>!S.steps[g.id]);
const kanaDone=()=>S.steps.kana||kanaPct()>=.9;
const nextLesson=()=>lessonLeft()[0];
const curLv=()=>nextLesson()?.lv||S.set.lv;
const daysLeft=()=>Math.max(0,diffDays(day(),S.set.date));
// 最近各科正确率：试卷和听力、阅读练习都算
function acc(sk){const a=S.log.filter(l=>l.sk===sk&&l.score!=null).slice(-8).map(l=>l.score);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
function volume(){const w=minsSince(7),p=minsSince(7,null,7),last=S.log.length?S.log[S.log.length-1].d:null,gap=last?diffDays(last,day()):0;let mode='normal',why='练习量稳定，按正常强度安排。';
  if(!S.log.length){mode='start';why='第一天先做短任务，熟悉一下每种练习长什么样。'}
  else if(gap>=3){mode='back';why=`隔了 ${gap} 天没练。今天先清复习，再做一个短任务，之前没做的不用补。`}
  else if(w<100&&diffDays(S.log[0].d,day())>=7){mode='light';why=`最近 7 天练了 ${w} 分钟，偏少。今天换成小块任务，先保住单词和错题。`}
  else if(w>=600){mode='high';why=`最近 7 天练了 ${w} 分钟，量很足。今天多加一课，再加一组听力。`}
  else if(p>=120&&w<p*.6){mode='light';why=`这周比上周少了 ${Math.round((1-w/p)*100)}%，先降难度稳住节奏。`}
  return{w,p,gap,mode,why}}
const typical=()=>{const a=new Set(S.log.filter(l=>l.d>addDays(day(),-14)).map(l=>l.d)).size;return a?Math.round(minsSince(14)/a/5)*5:null};
// 候选听力、阅读：从当前级别往上，没做过的优先；模拟一留给整套模考
const RESERVE=()=>daysLeft()>50?[{N3:'n3a',N2:'n2a',N1:'n1a'}[S.set.lv]]:[];
const didL=new Set();const lisDone=(s,i)=>S.log.some(l=>l.act===`lis:${s}:${i}`);
function lisNext(n=4){const lv=LVS.indexOf(curLv()),ok=['n5','n4','n3b','n3a','n2a','n1a'].filter(s=>LVS.indexOf(EX[s].lv)<=lv&&!RESERVE().includes(s));const all=ok.flatMap(s=>EX[s].L.map(q=>[s,q.i])),nw=all.filter(([s,i])=>!lisDone(s,i));return(nw.length?nw:shuffle(all)).slice(0,n)}
const PS=()=>Object.values(EX).flatMap(E=>E.secs.flatMap(s=>s.ps.map((p,i)=>({s:E.id,lv:E.lv,sec:s,i,q:s.q.filter(q=>q.p===i),t:s.q.find(q=>q.p===i).t}))));
function readNext(){const lv=LVS.indexOf(curLv()),l=PS().filter(p=>LVS.indexOf(p.lv)<=lv&&!RESERVE().includes(p.s));return l.find(p=>!S.log.some(x=>x.act===`read:${p.s}:${p.i}`))}
// 一课拆成几天学：按今天的时间决定学几个句型，学完再做过关测试
function lessonTask(g,mins,small){const left=ptLeft(g),sh=GR.filter(x=>S.steps[x.id]).length<3?.72:.5,per=g.lv==='N5'||g.lv==='N4'?8:9,nm=`${g.lv} 第 ${g.no} 课：${g.t}`;
  if(!left.length)return{sk:'G',min:6,act:g.id,go:'lesson/'+g.id,name:nm+'，过关测试',why:'五个句型都练过了，做 5 题，对 4 题以上就过关。'};
  const n=Math.max(1,Math.min(left.length,Math.floor((small?16:Math.max(16,mins*sh))/per))),go=`lesson/${g.id}/${left[0]}`;
  if(n===left.length)return{sk:'G',min:n*per+6,act:g.id,go,name:nm,why:`${n===5?'五':'剩下 '+n} 个句型，每个先看讲解再当场练，最后做 5 道过关题。`};
  return{sk:'G',min:n*per,act:`gp:${g.id}`,any:`gp:${g.id}:`,n,go,name:nm+`，学 ${n} 个句型`,why:`从“${g.p[left[0]].n}”开始。每个句型先看讲解和例句，再当场练，这一课可以分几天上完。`}}
function makePlan(mins){const v=volume(),T=[],q=vocQueue(),er=errDue().length,small=v.mode==='light'||v.mode==='back'||v.mode==='start',L=nextLesson(),n=S.log.length;
  const add=(pri,t)=>T.push({pri,...t});
  const kd=kanaDone();
  if(!kd){add(1,{sk:'K',min:15,act:'kana',any:'kana',go:'kana',name:`五十音：记住 ${Math.round(kanaPct()*100)}%`,why:'先看字选读音，再听音选字。平假名和片假名都到九成，就开始第一课。'});
    if(mins>=40)add(3,{sk:'K',min:10,act:'kana2',any:'kana',go:'kana/k',name:'片假名一组',why:'片假名出现在外来语里，考试必考，别拖到最后。'});
    add(4,{sk:'L',min:6,act:'pairs',go:'pairs',name:'辨音：长音和促音',why:'趁早把耳朵练准，后面背单词才不会记错长短。'})}
  const vm=Math.max(4,Math.round(q.due.length*.16+q.fresh*.8));
  if(q.due.length+q.fresh&&(kd||kanaPct()>.45))add(2,{sk:'V',min:Math.min(vm,Math.max(12,mins*.5|0)),act:'voc',go:'voc',name:`背单词：复习 ${q.due.length}，新词 ${q.fresh}`,why:q.why});
  if(er)add(2.5,{sk:'G',min:Math.min(12,3+er*.6|0),act:'errs',go:'errs',name:`错题重做：${Math.min(20,er)} 道`,why:'这些题你错过，今天正好到了快忘的时候。'});
  if(kd&&L){const gi=GR.indexOf(L);add(3,lessonTask(L,mins,small));
    const nx=lessonLeft()[1];if(nx&&(v.mode==='high'||mins>=(gi<3?85:110))&&!small)add(6,{...lessonTask(nx,mins,false),why:'时间充足，接着往下学。'});
    if(gi>=5&&gi<19)add(5,{sk:'G',min:6,act:'conj',go:'conj',name:'动词变形 15 题',why:'变形不熟，后面的句型都会卡住。每天几分钟，练到不用想。'})}
  if(kd&&L&&GR.indexOf(L)<3&&!small)add(6.5,{sk:'L',min:6,act:'pairs',go:'pairs',name:'辨音：长音和促音',why:'趁早把耳朵练准，后面背单词才不会记错长短。'});
  const past=kd&&GR.filter(g=>S.steps[g.id]).length,la=acc('L'),ra=acc('R');
  if(past>=3){const l=lisNext(small?2:4);add(la!=null&&la<65?3.5:4.5,{sk:'L',min:small?6:12,act:'lisset',any:'lis:',n:l.length,go:'lis/'+l[0].join('/'),name:`听力 ${l.length} 题：${EX[l[0][0]].lv}`,why:la!=null&&la<65?`最近听力正确率 ${Math.round(la)}%，是现在的短板，往前排。`:'做完一题就点“精听”，一句一句跟读。'});
    const r=readNext();if(r&&past>=8)add(ra!=null&&ra<65?3.6:5.5,{sk:'R',min:r.sec.q.length&&/長文|主張/.test(r.t)?15:8,act:`read:${r.s}:${r.i}`,go:`read/${r.s}/${r.i}`,name:`阅读一篇：${r.lv} ${r.t}`,why:ra!=null&&ra<65?`最近阅读正确率 ${Math.round(ra)}%，先补这一科。`:'先读问题再读文章，留意转折词后面。'});
    const dk=['yomi','ear','sent','cloze','pairs','fix','kanji'][n%7],DN={yomi:['漢字読み 15 题','专门分清长短音和清浊音。'],ear:['听音选意思 15 题','不给汉字，逼自己用耳朵认词。'],cloze:['例句填空 15 题','在句子里用一遍背过的词。'],sent:['听句子选意思 12 题','学过的句型，只靠耳朵再认一遍。'],fix:['挑自然的说法 12 题','专挑中国学习者容易说错的地方。'],pairs:['辨音训练','长音、促音、清浊音混合。'],kanji:['同形异义 12 题','写法和中文一样、意思却不同的词。']};
    add(7,{sk:/ear|pairs|sent/.test(dk)?'L':dk==='fix'?'G':'V',min:6,act:dk==='pairs'||dk==='kanji'?dk:'drill:'+dk,go:dk==='pairs'?'pairs':dk==='kanji'?'kanji/yi':'drill/'+dk,name:DN[dk][0],why:DN[dk][1]})}
  // 阶段测试和模考
  const took=s=>S.res.some(r=>r.set===s);
  for(const[l,s]of[['N5','n5'],['N4','n4']])if(lvDone(l)&&!took(s))add(2.2,{sk:'M',min:35,act:'mock:'+s,go:'mock/'+s,name:EX[s].name,why:`${l} 的课都上完了，测一次，看看哪里没学牢。`});
  const ms={N3:['n3b','n3a'],N2:['n3b','n3a','n2a'],N1:['n3b','n3a','n2a','n1a']}[S.set.lv];const dl=daysLeft(),want=ms.find(s=>!took(s));
  if(want&&mins>=100&&!small&&((dl<=75&&EX[want].lv===S.set.lv)||(dl<=50)||(EX[want].lv!==S.set.lv&&lvDone(EX[want].lv))))add(1.5,{sk:'M',min:mockMin(EX[want]),act:'mock:'+want,go:'mock/'+want,name:EX[want].name+'：整套',why:'按真实时间不间断做完，做完当天把错题看一遍。'});
  if(kd&&!L)add(3,{sk:'G',min:10,act:'drill:gram',go:'drill/gram/'+S.set.lv,name:'语法混合 15 题',why:'课程已经上完，现在靠混合练习保持。'});
  T.sort((a,b)=>a.pri-b.pri);
  const out=[];let t=0;const cap=small?Math.min(mins,40):mins;for(const x of T){if(out.length&&t+x.min>cap+6)continue;out.push({...x,done:false});t+=x.min;if(out.length>=(small?3:7))break}
  return out.map(({pri,...x})=>x)}
function today(force){if(force||!S.today||S.today.d!==day()){S.today={d:day(),mins:S.set.mins,tasks:makePlan(S.set.mins),lv:S.set.lv};save()}return S.today}
// 进度预测：按最近 14 天的速度推算上完课、背完词的日期
function forecast(lv){const sc=LVS.slice(0,LVS.indexOf(lv)+1),L=GR.filter(g=>sc.includes(g.lv)&&!S.steps[g.id]).length,W=sc.flatMap(wordsOf).filter(w=>!S.voc[w.k]&&!S.known[w.k]).length;
  const from=addDays(day(),-14),span=Math.max(3,Math.min(14,diffDays(S.log[0]?.d||day(),day())+1)),l14=Object.entries(S.steps).filter(([k,d])=>/^n/.test(k)&&d>from).length/span,w14=Object.keys(S.voc).filter(k=>!k.startsWith('q:')&&S.voc[k].b>from).length/span;
  const d=Math.max(l14?L/l14:1e9,w14?W/w14:1e9);return{L,W,l14,w14,end:d<2000?addDays(day(),Math.ceil(d)):null}}
const HOURS={N3:[700,1100],N2:[1150,1800],N1:[1700,2600]};
const nextExam=d=>{for(let y=+d.slice(0,4);;y++)for(const m of[7,12]){const e=firstSun(y,m);if(e>=d)return e}};
function needHTML(){const h=S.log.reduce((a,l)=>a+l.min,0)/60,mid=l=>(HOURS[l][0]+HOURS[l][1])/2,R=[1,2,3,4],ym=s=>`${+s.slice(0,4)} 年 ${+s.slice(5,7)} 月`;
  return`<p>按上面时间的中间值估算${h>=1?`，并减去本站已记录的 ${Math.round(h)} 小时`:''}，从今天开始，每天学这么久，最早能赶上哪一场：</p><div class="scroll"><table><tr><th>每天</th>${Object.keys(HOURS).map(l=>`<th>${l}</th>`).join('')}</tr>${R.map(r=>`<tr><td>${r} 小时</td>${Object.keys(HOURS).map(l=>`<td>${ym(nextExam(addDays(day(),Math.ceil(Math.max(0,mid(l)-h)/r))))}</td>`).join('')}</tr>`).join('')}</table></div><p class="small mute">这里的时间包括上课、背词、听日语、读日语在内的全部学习，不只是本站。每个人差别很大，只用来判断先报哪一级。</p>`}
const dateCN=s=>{const d=parseDay(s);return`${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日`};
PAGES.today=el=>{const T=today(),v=volume(),kd=kanaDone(),L=nextLesson(),i=L?GR.indexOf(L):GR.length,P=!kd?'起点':i===0?'五十音':GR[i-1].t,N=!kd?GR[0].t:L?(GR[i+1]?GR[i+1].t:'N1 考试'):'考试',lv=!kd?'kana':L?L.lv:'N1';
  const dn=T.tasks.filter(t=>t.done).reduce((a,t)=>a+t.min,0),all=T.tasks.reduce((a,t)=>a+t.min,0),td=S.log.filter(l=>l.d===day()).reduce((a,l)=>a+l.min,0);
  el.innerHTML=`<div class="top2"><section class="sign" style="--lc:${LC(lv)}"><p class="si" lang="ja">${!kd?'はじめ':L?`${L.lv}　第${L.no}課`:S.set.lv+'　しあげ'}</p><h1>${!kd?'五十音':L?esc(L.t):'冲刺复习'}</h1><div class="band"><i></i></div><div class="pn"><span>${esc(P)}</span><span>${esc(N)}</span></div><a class="cover" href="#${!kd?'kana':L?'lesson/'+L.id+(ptLeft(L).length?'/'+ptLeft(L)[0]:''):'mock'}"><span>${!kd?'去练五十音':L?(ptLeft(L).length===5?'开始这一课':ptLeft(L).length?'接着学这一课':'做过关测试'):'去模考'}</span></a></section>
  <section class="cd"><p>离 ${S.set.lv} 考试</p><p class="dn">${daysLeft()}<small>天</small></p><p class="small"><a href="#me">${dateCN(S.set.date)}，可修改</a></p></section></div>
  <h2>今天的计划</h2><p>${v.why}</p><div class="row sb"><div class="row"><span class="mute">今天有多少时间</span><div class="seg">${[20,45,90,150].map(m=>`<button data-m="${m}" class="${T.mins===m?'on':''}">${m} 分</button>`).join('')}</div></div><span class="mute small">${td?`今天已练 ${td} 分钟`:''}</span></div>
  <ul class="tasks">${T.tasks.map(t=>`<li class="${t.done?'done':''}"><b class="m">${t.done?'完成':t.min}<small>${t.done?'':'分钟'}</small></b><div><h3>${esc(t.name)}</h3><p>${esc(t.why)}</p></div><a class="btn ${t.done?'alt':''}" href="#${t.go}">${t.done?'再练':'开始'}</a></li>`).join('')}</ul>
  ${T.tasks.length&&T.tasks.every(t=>t.done)?'<div class="note g"><p><b>今天的都完成了。</b>还有精力的话，可以再加一项。</p></div>':''}<div class="row"><button class="alt" id="more">再加一项</button><button class="alt" id="re">重新安排</button></div>`;
  el.onclick=e=>{const m=+e.target.dataset.m;if(m){S.set.mins=m;const done=T.tasks.filter(t=>t.done);S.today=null;today(true);S.today.tasks=[...done,...S.today.tasks.filter(t=>!done.some(d=>d.act===t.act))];save();PAGES.today(el)}};
  $('#re').onclick=()=>{today(true);PAGES.today(el);toast('已按现在的情况重新安排')};
  $('#more').onclick=()=>{const c=makePlan(400).filter(t=>!T.tasks.some(x=>x.act===t.act));const x=c[0]||{sk:'G',min:8,act:'drill:gram',go:'drill/gram/'+curLv(),name:'语法混合 15 题',why:'从学过的课里随机抽题。'};if(T.tasks.some(t=>t.act===x.act))return toast('今天的练习已经很全了，可以在“练习”里自由选');T.tasks.push({...x,done:false});save();PAGES.today(el)}};
