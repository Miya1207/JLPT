// 五十音：认、听、辨、写
const KA=KANA.split('\n').map(l=>{const[h,r,a,b,t]=l.split('|');return{h,r,a,b,t}});
const H2K=s=>[...s].map(c=>c>='ぁ'&&c<='ゖ'?String.fromCharCode(c.charCodeAt(0)+96):c).join('');
const KALL=[...KA.map(k=>[k.h,k.r]),...KDAKU.flatMap(([,c,r])=>[...c].map((x,i)=>[x,r.split(' ')[i]])),...KYOON.flatMap(l=>{const[a,b]=l.split('|');return a.split(' ').map((x,i)=>[x,b.split(' ')[i]])})].map(([h,r])=>({h,r}));
const KBASIC=new Set(KA.map(k=>k.h)),kOK=c=>(S.kana[c]?.s||0)>=3; // 连续答对三次算记住
const kanaPct=()=>{const l=KA.filter(k=>k.h!=='を').flatMap(k=>[k.h,H2K(k.h)]);return l.filter(kOK).length/l.length};
const kHit=(c,ok)=>{const o=S.kana[c]||{s:0};S.kana[c]={s:ok?Math.min(9,o.s+1):0,t:Date.now()}};
PAGES.kana=(el,a)=>{let kt=a[0]==='k',show=KA[0];
  const draw=()=>{const f=c=>kt?H2K(c):c,n=l=>l.filter(c=>kOK(f(c))).length,cell=(h,r)=>h.trim()?`<button data-c="${h}" class="kc ${kOK(f(h))?'ok':''}" aria-label="${f(h)} ${r}"><span lang="ja">${f(h)}</span><small>${r}</small></button>`:'<i></i>',rom=h=>KALL.find(x=>x.h===h)?.r||'';
    el.innerHTML=`<h1>五十音</h1><p>点一个假名就能听发音、看它从哪个汉字变来。连续答对三次算记住，格子会变色。平假名和片假名各记住九成，就可以开始第一课。</p>
    <div class="row"><div class="seg"><button class="${kt?'':'on'}" data-t="0">平假名</button><button class="${kt?'on':''}" data-t="1">片假名</button></div></div>
    <div class="row" style="margin:14px 0 20px"><button id="q1">看字选读音</button><button class="alt" id="q2">听音选字</button><button class="alt" id="q3">平假名配片假名</button><button class="alt" id="q4">易混字</button><button class="alt" id="q5">手写</button></div>
    <div class="kw"><div><div class="kg">${KROWS.map(([,c])=>c==='ん'?cell('ん','n')+'<i></i><i></i><i></i><i></i>':[...c.replace('わ　　　を','わ　　　を')].map(h=>cell(h,rom(h))).join('')).join('')}</div>
    <details><summary>浊音和半浊音：右上角加两点变浊，加小圈只用于 は行</summary><div class="kg">${KDAKU.map(([,c])=>[...c].map(h=>cell(h,rom(h))).join('')).join('')}</div></details>
    <details><summary>拗音：い段假名加小号 ゃゅょ，合起来读一拍</summary><div class="kg k3">${KYOON.map(l=>l.split('|')[0].split(' ').map(h=>cell(h,rom(h))).join('')).join('')}</div></details>
    <details><summary>长音、促音和拨音：日语的节拍</summary><p>日语每个假名占一拍，长度基本相等。下面三样也各占一拍，少读一拍就成了另一个词。</p><ul><li><b>长音</b>：元音拉长一拍。平假名里 お段后面加う、え段后面加い（せんせい、とうきょう），片假名用「ー」（ビール）。</li><li><b>促音 っ</b>：停顿一拍再发下一个音。${ja('きって')}（邮票）和 ${ja('きて')}（来）只差这一拍。</li><li><b>拨音 ん</b>：鼻音，独占一拍。</li></ul><a class="btn alt" href="#pairs">去练辨音</a></details></div>
    <aside class="kd" id="kd"></aside></div>`;
    const info=h=>{const k=KA.find(x=>x.h===h),c=f(h);$('#kd').innerHTML=`<div class="kb" lang="ja">${c}</div><p><b>${rom(h)}</b>　${kt?'平假名 ':'片假名 '}<span lang="ja">${kt?h:H2K(h)}</span></p>${k?`<p>来自汉字「${kt?k.b:k.a}」</p><p class="mute">${esc(k.t)}</p>`:''}<button class="alt" id="ks">再听一次</button>`;$('#ks').onclick=()=>playSprite('kana',h);$$('.kc',el).forEach(b=>b.classList.toggle('on',b.dataset.c===h))};info(show.h||'あ');
    el.onclick=e=>{const b=e.target.closest('.kc');if(b){show={h:b.dataset.c};info(show.h);playSprite('kana',show.h);if(innerWidth<761)$('#kd').scrollIntoView({block:'nearest'})}const t=e.target.dataset.t;if(t){kt=t==='1';draw()}};
    const pool=()=>{const l=KALL.filter(k=>KBASIC.has(k.h)?k.h!=='を':KA.filter(x=>kOK(f(x.h))).length>38),w=l.filter(k=>!kOK(f(k.h)));const old=pick(l.filter(k=>kOK(f(k.h))),4);return w.length>=8?[...pick(w.slice(0,15),15-old.length),...old]:pick(l,15)};
    const opts=(k,g,src=KALL)=>{const o=[k,...pick(src.filter(x=>x.r!==k.r&&KBASIC.has(x.h)===KBASIC.has(k.h)),3)];shuffle(o);return{o:o.map(g),a:o.indexOf(k)}};
    const go=(t,mk)=>runQuiz(el,{title:t,items:shuffle(pool()).map(mk),sk:'K',act:'kana',name:'五十音：'+t,back:'#kana'+(kt?'/k':'')});
    const big=c=>`<span lang="ja" class="kbig">${c}</span>`;
    $('#q1').onclick=()=>go('看字选读音',k=>({...opts(k,x=>x.r),s:big(f(k.h)),e:exp(k),cb:ok=>{kHit(f(k.h),ok);playSprite('kana',k.h)}}));
    $('#q2').onclick=()=>go('听音选字',k=>({...opts(k,x=>big(f(x.h))),s:'听到的是哪一个？',play:()=>playSprite('kana',k.h),e:exp(k),cb:ok=>kHit(f(k.h),ok)}));
    $('#q3').onclick=()=>go('平假名配片假名',k=>({...opts(k,x=>big(kt?x.h:H2K(x.h))),s:big(f(k.h)),e:exp(k),cb:ok=>{kHit(kt?k.h:H2K(k.h),ok);playSprite('kana',k.h)}}));
    const exp=k=>{const x=KA.find(y=>y.h===k.h);return`<span lang="ja">${k.h} ${H2K(k.h)}</span>　${k.r}${x?'　'+esc(x.t):''}`};
    $('#q4').onclick=()=>runQuiz(el,{title:'易混字',items:shuffle(KCONF.flatMap(([a,b,t])=>[[a,b,t],[b,a,t]])).map(([a,b,t])=>{const h=a<='ゖ'?a:[...a].map(c=>String.fromCharCode(c.charCodeAt(0)-96)).join(''),r=rom(h),o=shuffle([a,b]);return{s:`哪个读 ${r}？`,o:o.map(big),a:o.indexOf(a),e:esc(t),cb:ok=>{kHit(a,ok);playSprite('kana',h)}}}),sk:'K',act:'kana',name:'易混假名',back:'#kana'+(kt?'/k':'')});
    $('#q5').onclick=()=>writeKana(el,kt)};draw()};
function writeKana(el,kt){const l=pick(KA,10),t0=Date.now();let i=0;const show=()=>{const k=l[i];if(!k){logIt('K',(Date.now()-t0)/6e4,'kana','手写假名');return el.innerHTML='<h1>写完 10 个</h1><p>手写能帮你分清形状相近的假名。</p><div class="row"><a class="btn" href="#kana">返回五十音</a><a class="btn alt" href="#today">回到今天</a></div>'}
    const c=kt?H2K(k.h):k.h;el.innerHTML=`<h1>写出 ${k.r} 的${kt?'片':'平'}假名</h1><p class="mute">${i+1} / 10　先自己写，再显示参考字对照。</p><div class="wr"><span lang="ja" id="gh" hidden>${c}</span><canvas id="cv" width="600" height="600" aria-label="手写区"></canvas></div><div class="row"><button id="sh">显示参考</button><button class="alt" id="cl">重写</button><button class="alt" id="nx">下一个</button></div>`;
    playSprite('kana',k.h);const cv=$('#cv'),x=cv.getContext('2d');x.lineWidth=26;x.lineCap=x.lineJoin='round';x.strokeStyle=getComputedStyle(document.body).color;let d=false;const p=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.height]};
    cv.onpointerdown=e=>{d=true;cv.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...p(e))};cv.onpointermove=e=>{if(d){x.lineTo(...p(e));x.stroke()}};cv.onpointerup=cv.onpointercancel=()=>d=false;$('#sh').onclick=()=>$('#gh').hidden=!$('#gh').hidden;$('#cl').onclick=()=>x.clearRect(0,0,600,600);$('#nx').onclick=()=>{i++;show()}};show()}
// 辨音：长短音、促音、清浊音、拗音
PAGES.pairs=el=>{const T={'ー':['长音','先听最后那个元音有没有拉长一拍。'],'っ':['促音','听中间有没有停顿一拍。'],'゛':['清音和浊音','中文母语者容易把词中的清音听成浊音，重点听声带有没有振动。'],'ゃ':['拗音和大假名','や、ゆ、よ 写成大字时独占一拍，写成小字时和前面合成一拍。']};const last=S.log.filter(l=>l.act==='pairs').slice(-5);
  el.innerHTML=`<h1>辨音</h1><p>中文没有用长短来区分词义的元音，这是听力里最隐蔽的丢分点。听一个词，马上判断是哪一个。</p><div class="row">${Object.entries(T).map(([k,[t]])=>`<button class="alt" data-k="${k}">${t}</button>`).join('')}<button data-k="*">混合 16 题</button></div>${last.length?`<p class="small mute" style="margin-top:16px">最近几次正确率：${last.map(l=>l.score+'%').join('、')}。稳定在 90% 以上就可以少练。</p>`:''}<h2>词对</h2><div class="scroll"><table>${PAIRS.map(([a,b,x,y],i)=>`<tr><td><button class="alt sm" data-p="${a}" lang="ja">${a}</button> ${esc(x)}</td><td><button class="alt sm" data-p="${b}" lang="ja">${b}</button> ${esc(y)}</td></tr>`).join('')}</table></div>`;
  el.onclick=e=>{const p=e.target.dataset.p,k=e.target.dataset.k;if(p)playSprite('pairs',p);if(k){const l=PAIRS.filter(p=>k==='*'||p[4]===k),n=k==='*'?16:Math.min(12,l.length*2);let q=[];while(q.length<n)q.push(...shuffle([...l]));q=q.slice(0,n);
    runQuiz(el,{title:'辨音',items:q.map(([a,b,x,y,t])=>{const w=Math.random()<.5?0:1,s=Math.random()<.5?'pairs':'pairs2';return{s:'听到的是哪一个？',o:[a+'　'+x,b+'　'+y].map(z=>`<span lang="ja">${esc(z)}</span>`),a:w,play:()=>playSprite(s,[a,b][w]),e:T[t][1]}}),sk:'L',act:'pairs',name:'辨音训练',back:'#pairs'})}}};
