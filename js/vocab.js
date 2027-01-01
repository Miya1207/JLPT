// 背单词：FSRS 间隔复习；先认读音，记牢后改成只听声音
function fsrsOf(){const left=Math.max(1,diffDays(day(),S.set.date));return FSRS.fsrs({request_retention:.9,maximum_interval:Math.max(1,Math.min(180,Math.ceil(left/2))),enable_fuzz:false,enable_short_term:false})}
function cardOf(k){const o=S.voc[k],now=parseDay(day());if(!o)return FSRS.createEmptyCard(now);return{due:parseDay(o.due),stability:o.s,difficulty:o.f||5,elapsed_days:0,scheduled_days:Math.max(0,diffDays(o.l,o.due)),reps:o.n||1,lapses:o.p||0,learning_steps:0,state:2,last_review:parseDay(o.l>day()?day():o.l)}}
const previewW=k=>{const r=fsrsOf().repeat(cardOf(k),parseDay(day()));return[1,2,3,4].map(g=>Math.max(1,diffDays(day(),day(r[g].card.due))))};
function gradeW(k,g){const c=fsrsOf().next(cardOf(k),parseDay(day()),g).card;let due=day(c.due);if(due<=day())due=addDays(day(),1);const b=S.voc[k]?.b||day();S.voc[k]={b,s:+c.stability.toFixed(2),f:+c.difficulty.toFixed(2),due,l:day(),n:c.reps,p:c.lapses}}
const stab=k=>S.voc[k]?.s||0;
const WL={};function wordsOf(lv){if(WL[lv])return WL[lv];return WL[lv]=window['W'+lv[1]].split('\n').map((l,i)=>{const[w,p,pos,r,c,f,x1,z1,x2,z2,rel]=l.split('\t');return{k:w+'/'+(/^[A-Za-z]/.test(r)?w:r),w,p,pos,r:/^[A-Za-z]/.test(r)?'':r,en:/^[A-Za-z]/.test(r)?r:'',c,f:+f||0,x:[[x1,z1],[x2,z2]].filter(a=>a[0]),rel,lv,i}})}
const myW=()=>S.mywords.map(m=>({k:'my/'+m.w,w:m.w,p:'',pos:'',r:m.r||'',en:'',c:m.c,f:0,x:[],lv:'我的'}));
// 目标级别的词全部学过以后，自动接着背下一级
const wScope=()=>{const s=scope();let n;while((n=LVS[s.length])&&wordsOf(s[s.length-1]).every(w=>S.voc[w.k]||S.known[w.k]))s.push(n);return s};
const allW=()=>[...wScope().flatMap(wordsOf),...myW()];
const FQ={1:'高频',2:'中频',3:'低频'};
const gp=w=>w.lv+(w.f?' '+FQ[w.f]:'');
function vocQueue(){const all=allW().filter(w=>!S.known[w.k]),t=day(),due=all.filter(w=>S.voc[w.k]&&S.voc[w.k].due<=t),nw=all.filter(w=>!S.voc[w.k]),left=Math.max(1,diffDays(t,S.set.date)-21);
  const td=S.log.some(l=>l.d===t&&l.act==='voc');let f=Math.max(8,Math.min(35,Math.ceil(nw.length/Math.max(1,left*.75)))),why=`按这个节奏，考前三周能把 ${S.set.lv} 要背的词过完。`;
  const need=Math.ceil(nw.length/left);if(need>35)why=`剩下 ${nw.length} 个新词，照现在的考试日期每天要 ${need} 个，很难背牢。每天最多给 35 个，高频词先背。`;
  if(!S.log.some(l=>l.act==='voc')){f=10;why='第一次背，先从 10 个开始。'}
  else if(due.length>90){f=0;why=`积压了 ${due.length} 个复习，今天不加新词，先还旧账。`}else if(due.length>50){f=Math.min(f,6);why='复习量偏大，新词减到 6 个。'}else if(minsSince(7)<100){f=Math.min(f,10);why='最近练得少，新词减量，先保证不忘。'}
  if(diffDays(t,S.set.date)<=14&&f>5){f=5;why='冲刺期以复习为主，每天最多 5 个新词。'}if(td)f=0;return{due,fresh:Math.min(f,nw.length),nw,why,td}}
// 音调：高读的拍上方画线，下降处画竖线
function pitch(r,p){if(!r)return'';const m=r.match(/.[ゃゅょャュョァィゥェォぁぃぅぇぉ]?/g)||[],c=String(p).match(/[⓪①②③④⑤⑥⑦⑧⑨]/),n=c&&!/\+/.test(p)?'⓪①②③④⑤⑥⑦⑧⑨'.indexOf(c[0]):-1;if(n<0)return`<span lang="ja">${r}</span>`;
  return`<span lang="ja" class="pt" title="音调 ${n}">${m.map((x,i)=>{const h=n===1?i===0:n===0?i>0:i>0&&i<n;return`<i class="${h?'h':''}${i===n-1?' d':''}">${x}</i>`}).join('')}</span>`}
const exH=(w,n=2)=>w.x.slice(0,n).map(([j,z])=>`<div class="ex"><p>${ja(j)} ${sayBtn(j)}</p><p class="mute">${esc(z)}</p></div>`).join('');
const back=w=>`<p class="rd1">${pitch(w.r,w.p)}${w.en?`<span class="mute">来自 ${esc(w.en)}</span>`:''}</p><p class="mean">${esc(w.c)}</p><p class="small mute">${esc(w.pos)}　${gp(w)}</p>${exH(w)}${w.rel?`<p class="small">${ja(w.rel)}</p>`:''}`;
PAGES.voc=el=>{const q=vocQueue(),all=allW(),G=[...new Set(all.map(gp))];
  el.innerHTML=`<h1>背单词</h1><p>${q.td&&!q.due.length?'今天的已经完成。':q.why}</p><div class="row"><button id="go" ${q.due.length+q.fresh?'':'disabled'}>开始：复习 ${q.due.length}，新词 ${q.fresh}</button><button class="alt" id="mo">再加 10 个新词</button></div>
  <h2>进度</h2><div class="bars">${G.map(g=>{const l=all.filter(w=>gp(w)===g),k=l.filter(w=>S.known[w.k]||stab(w.k)>=21).length,s=l.filter(w=>S.known[w.k]||S.voc[w.k]).length;return`<div class="bar w" style="--lc:${LC(g.slice(0,2))}"><span>${g}</span><div class="t"><i class="lt" style="width:${s/l.length*100}%"></i><i style="width:${k/l.length*100}%"></i></div><span class="small">${k} / ${l.length}</span></div>`}).join('')}</div><p class="small mute">浅色是学过，深色是掌握（预计三周后仍记得）。高频、中频、低频按历年考试出现次数划分。</p>
  <details><summary>复习是怎么安排的</summary><ul><li><b>新词五个一组</b>：先完整看一遍，再马上回想。</li><li><b>先看字认读音</b>：会中文的人一看汉字就懂意思，真正要记的是读音，所以请在心里把假名念出来再翻面。</li><li><b>记牢后改成只听</b>：稳定一周以上的词会隔次改成只播放声音，听力才跟得上。</li><li><b>快忘时再出现</b>：每个词单独计算间隔，算法是开源的 FSRS，按钮上会写下次几天后出现。</li></ul></details>
  <h2>查词</h2><input id="fd" placeholder="输入日语、假名或中文" autocomplete="off" aria-label="查词" style="width:100%;max-width:420px"><ul class="list" id="fr"></ul>
  <h2>加自己的生词</h2><p>每行一个：日语 空格 假名 空格 中文。</p><textarea id="my" rows="3" lang="ja" placeholder="推し おし 我推（喜欢的偶像）"></textarea><div class="row"><button id="add">加入</button></div>`;
  $('#go').onclick=()=>vocRun(el,q.due,q.nw.slice(0,q.fresh));$('#mo').onclick=()=>q.nw.length?vocRun(el,[],q.nw.slice(0,10)):toast('新词已经全部学过');
  $('#fd').oninput=e=>{const v=e.target.value.trim();const r=v?[...myW(),...LVS.flatMap(wordsOf)].filter(w=>w.w.includes(v)||w.r.startsWith(v)||w.c.includes(v)).sort((a,b)=>(b.w===v||b.r===v)-(a.w===v||a.r===v)||a.w.length-b.w.length).slice(0,20):[];$('#fr').innerHTML=r.map(w=>`<li><div><p><b class="wd" lang="ja">${esc(w.w)}</b>　${pitch(w.r,w.p)} ${sayBtn(w.w)}</p><p>${esc(w.c)}　<span class="mute small">${gp(w)}</span></p>${exH(w,1)}</div></li>`).join('')||(v?'<li>没有找到</li>':'')};
  $('#add').onclick=()=>{let n=0;$('#my').value.split('\n').forEach(l=>{const m=l.trim().split(/\s+/);if(m.length>=2){const w={w:m[0],r:m.length>2?m[1]:'',c:m.slice(m.length>2?2:1).join(' ')};if(!S.mywords.some(x=>x.w===w.w)){S.mywords.push(w);n++}}});save();toast(n?`加入 ${n} 个`:'没有识别到，检查格式');if(n)PAGES.voc(el)}};
function vocRun(el,due,fresh){const t0=Date.now(),Q=[];const old=shuffle([...due]);for(let i=0;i<fresh.length;i+=5){const g=fresh.slice(i,i+5);Q.push(...g.map(w=>({w,m:'intro'})),...shuffle([...g]).map(w=>({w,m:'new'})));Q.push(...old.splice(0,8).map(w=>({w,m:'rev'})))}Q.push(...old.map(w=>({w,m:'rev'})));
  let i=0,ok=0,n=0;const tot=Q.filter(q=>q.m!=='intro').length,bad=[];
  const fin=()=>{document.onkeydown=null;logIt('V',Math.min((Date.now()-t0)/6e4,tot*.8+5),'voc','背单词 '+tot+' 个',tot?Math.round(ok/tot*100):null);const tm=allW().filter(w=>S.voc[w.k]?.due===addDays(day(),1)).length;
    el.innerHTML=`<h1>完成 ${tot} 个</h1><p>一次答对 ${ok} 个。明天有 ${tm} 个要复习。</p>${bad.length?`<h2>今天没记住的</h2><ul class="list">${bad.slice(0,20).map(w=>`<li><span><b lang="ja">${esc(w.w)}</b>　${pitch(w.r,w.p)}　${esc(w.c)}</span>${sayBtn(w.w)}</li>`).join('')}</ul>`:''}<div class="row" style="margin-top:18px"><a class="btn" href="#today">回到今天</a><a class="btn alt" href="#voc">单词页</a></div>`};
  const show=()=>{const q=Q[i];if(!q)return fin();const{w,m}=q,ear=m==='rev'&&stab(w.k)>=7&&VOICES.length&&(S.voc[w.k].n||0)%2===0;
    el.innerHTML=`<div class="qh"><a href="#voc" class="mute">退出</a><div class="t"><i style="width:${n/Math.max(1,tot)*100}%"></i></div><span class="mute">${n} / ${tot}</span></div>
    <div class="vcard" style="--lc:${LC(w.lv)}"><p class="small mute">${m==='intro'?'新词，先看一遍':m==='again'?'再认一次':ear?'只听声音，说出意思':m==='new'?'刚学的，读音是什么？':'读音和意思是什么？'}</p>${ear?'<button class="big" id="pl">播放</button>':`<div class="wd" lang="ja">${esc(w.w)}</div>`}<div id="bk" ${m==='intro'?'':'hidden'}>${ear?`<div class="wd" lang="ja">${esc(w.w)}</div>`:''}${back(w)}</div></div><div id="ct" class="rate">${m==='intro'?'<button id="nx">记住了，下一个</button><button class="alt" id="kn">早就会了，不用再出现</button>':'<button id="sh">想好了，看答案</button>'}</div>`;furiApply();
    const next=()=>{i++;show();scrollTo(0,0)};if(m==='intro'||ear)say(w.w);if(ear)$('#pl').onclick=()=>say(w.w);
    if(m==='intro'){$('#nx').onclick=next;$('#kn').onclick=()=>{S.known[w.k]=1;save();for(let j=Q.length-1;j>i;j--)if(Q[j].w===w)Q.splice(j,1);next()}}
    else $('#sh').onclick=()=>{$('#bk').hidden=false;if(!ear)say(w.w);const p=m==='again'?null:previewW(w.k);$('#ct').innerHTML=['不认识','模糊','认识','很熟'].map((t,k)=>`<button class="${k===2?'':'alt'}" data-r="${k+1}">${t}${p?`<small>${p[k]} 天后</small>`:''}</button>`).join('');$('#ct').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const g=+b.dataset.r;if(m!=='again'){gradeW(w.k,g);n++;if(g>=3)ok++;else if(g===1)bad.push(w)}if(g===1)Q.push({w,m:'again'});save();next()}}};
  document.onkeydown=e=>{if(!el.isConnected)return document.onkeydown=null;if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key===' '||e.key==='Enter'){const b=$('#sh')||$('#nx');if(b){e.preventDefault();b.click()}}else if('1234'.includes(e.key))$(`#ct [data-r="${e.key}"]`)?.click()};show()}
