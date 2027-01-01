// 公共工具与本地存储
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='jlptz';
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parseDay=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(s,n)=>{const d=parseDay(s);d.setDate(d.getDate()+n);return day(d)};
const diffDays=(a,b)=>Math.round((parseDay(b)-parseDay(a))/864e5);
const firstSun=(y,m)=>{const d=new Date(y,m-1,1);d.setDate(1+(7-d.getDay())%7);return day(d)};
const EXAMS=(()=>{const o=[],y=new Date().getFullYear();for(let i=y;i<y+4;i++)o.push(firstSun(i,7),firstSun(i,12));return o.filter(d=>d>=day()).slice(0,8)})();
const blank=()=>({set:{lv:'N3',date:EXAMS.find(d=>diffDays(day(),d)>270)||EXAMS[1],mins:45,furi:true,ai:{kind:'openai',url:'',key:'',model:''}},log:[],res:[],steps:{},kana:{},voc:{},known:{},mywords:[],custom:[],sess:{},mt:{},del:{},today:null,start:day()});
let S=blank();
try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);S={...blank(),...o,set:{...blank().set,...o.set}}}}catch(e){}
// 会互相覆盖的内容记下修改时间，同步时较新的一份生效
const SNAP={};function stampAll(init){const m=S.mt=S.mt||{},n=Date.now(),f=(k,v)=>{const j=JSON.stringify(v)||'';if(SNAP[k]===j)return;const had=k in SNAP;SNAP[k]=j;if(init){if(had||m[k]||S._old)m[k]=m[k]||1}else m[k]=n};f('set',[S.set.lv,S.set.date]);f('ai',S.set.ai);f('today',S.today)}
function persistLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('浏览器没能保存，请到“我的”导出备份')}}
function save(){stampAll();persistLocal();window.syLater&&syLater()}
S._old=!!localStorage.getItem(KEY);stampAll(true);delete S._old;
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
const SK={K:'假名',V:'单词',G:'语法',R:'阅读',L:'听力',M:'模考'};
const LVS=['N5','N4','N3','N2','N1'];
const scope=()=>LVS.slice(0,LVS.indexOf(S.set.lv)+1);
// 记录一次练习；act 用来和今天的任务对上
function logIt(sk,min,act,name,score){min=Math.max(1,Math.round(min));S.log.push({d:day(),ts:Date.now(),sk,min,act,name,score});
  if(S.today&&S.today.d===day()){const t=S.today.tasks.find(t=>!t.done&&(t.act===act||(t.any&&act.startsWith(t.any))));if(t&&!(t.n&&S.log.filter(l=>l.d===day()&&l.act.startsWith(t.any)).length<t.n))t.done=true}save()}
const fmt=s=>{s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuffle([...a]).slice(0,n);
// 日文：{漢字|かな} 显示成注音
const ruby=t=>String(t??'').replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');
const plain=t=>String(t??'').replace(/\{([^|{}]+)\|[^{}]+\}/g,'$1').replace(/<\/?b>/g,'');
const yomi=t=>String(t??'').replace(/\{[^|{}]+\|([^{}]+)\}/g,'$1').replace(/<\/?b>/g,'');
const ja=(t,c='')=>`<span lang="ja" class="ja ${c}">${ruby(t).replace(/【(.+?)】/g,'<u class="tg">$1</u>').replace(/★/g,'<b class="star">★</b>')}</span>`;
function furiBtn(){return `<button class="alt sm" data-furi aria-pressed="${S.set.furi}">注音：${S.set.furi?'开':'关'}</button>`}
const furiApply=()=>{document.body.classList.toggle('nf',!S.set.furi);$$('[data-furi]').forEach(b=>{b.textContent='注音：'+(S.set.furi?'开':'关');b.setAttribute('aria-pressed',S.set.furi)})};
document.addEventListener('click',e=>{if(e.target.closest('[data-furi]')){S.set.furi=!S.set.furi;persistLocal();furiApply()}const s=e.target.closest('[data-say]');if(s)say(s.dataset.say)});
const sayBtn=(t,l='听')=>`<button class="alt sm" data-say="${esc(plain(t))}" aria-label="朗读">${l}</button>`;
// 朗读：用设备自带的日语语音
let VOICES=[];const loadV=()=>{VOICES=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^ja/i.test(v.lang)):[];const g=v=>/natural|online|premium|enhanced/i.test(v.name)?0:1;VOICES.sort((a,b)=>g(a)-g(b))};
if(window.speechSynthesis){loadV();speechSynthesis.addEventListener?.('voiceschanged',loadV)}
const MALE=/keita|otoya|hattori|ichiro|daichi|naoki|takumi/i;
function jaVoice(who){const m=VOICES.filter(v=>MALE.test(v.name)),f=VOICES.filter(v=>!MALE.test(v.name));return who==='M'?m[0]||VOICES[1]||VOICES[0]:f[0]||VOICES[0]}
let noV=0;
function say(text,{rate=.95,who='F'}={}){return new Promise(r=>{if(!window.speechSynthesis)return r(false);speechSynthesis.cancel();const v=jaVoice(who);if(!v&&!noV){noV=1;toast('这台设备没有日语语音。电脑用 Edge 打开，或在系统设置里添加日语语音')}
  const u=new SpeechSynthesisUtterance(text);if(v)u.voice=v;u.lang='ja-JP';u.rate=rate;u.onend=()=>r(true);u.onerror=()=>r(false);speechSynthesis.speak(u);setTimeout(()=>r(true),2500+text.length*260)})}
// 录音拼盘：五十音、辨音
const SPR={};function playSprite(name,key){const s=SND[name][key];if(!s)return say(key);const a=SPR[name]=SPR[name]||new Audio('audio/'+name+'.mp3');clearTimeout(a._t);const go=()=>{a.currentTime=s[0];a.play().catch(()=>{});a._t=setTimeout(()=>a.pause(),(s[1]-s[0])*1000+120)};a.readyState>=1?go():(a.addEventListener('loadedmetadata',go,{once:true}),a.load())}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('已复制')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast('已复制')}}
const LC=l=>`var(--${String(l).toLowerCase()})`;
// 中文讲解：「」里的日文带注音
const mx=t=>esc(t).replace(/「([^「」]*)」/g,(m,a)=>`<span lang="ja">「${ruby(a)}」</span>`);
// 语法详细讲解按级别载入
const DL={};const loadD=lv=>DL[lv]=DL[lv]||new Promise((r,j)=>{const s=document.createElement('script');s.src='content/d'+lv[1]+'.js';s.onload=()=>r(window['D'+lv[1]]);s.onerror=()=>{DL[lv]=null;s.remove();j(Error('没有载入'))};document.head.append(s)});
// 播放一段录音里的某一句；没有录音就用设备语音
function clip(src,s,e,text,rate=1){if(!+e)return say(text,{rate:.95*rate});const a=SPR._c=SPR._c||new Audio(),u=`audio/g/${src}.mp3`;clearInterval(a._t);window.speechSynthesis&&speechSynthesis.cancel();a.onerror=()=>say(text,{rate:.95*rate});
  const go=()=>{a.playbackRate=rate;a.currentTime=+s;a.play().catch(()=>{});a._t=setInterval(()=>{if(a.currentTime>=+e+.08||a.ended||a.paused&&a.currentTime>+s+.3){a.pause();clearInterval(a._t)}},40)};if(a._s!==u||a.error){a._s=u;a.src=u;a.addEventListener('loadedmetadata',go,{once:true});a.load()}else a.readyState>=1?go():a.addEventListener('loadedmetadata',go,{once:true})}
const clipBtn=(id,t,text)=>'<span class="nw">'+[['听',1],['慢',.72]].map(([l,r])=>`<button class="alt sm" data-clip="${id}" data-s="${t?t[0]:0}" data-e="${t?t[1]:0}" data-t="${esc(plain(text))}" data-r="${r}" aria-label="${r<1?'慢速朗读':'朗读'}">${l}</button>`).join(' ')+'</span>';
document.addEventListener('click',e=>{const d=e.target.closest('[data-clip]')?.dataset;if(d)clip(d.clip,d.s,d.e,d.t,+d.r)});
const PAGES={};
// AI 讲解：有接口就直接显示，没有就复制指令
function aiAsk(box,prompt){if(!aiOn()){copy(prompt);box.innerHTML='<p class="note">指令已复制，粘贴到 Claude 或其他 AI 对话里发送。连接 API 后可以直接显示在这里，在“我的”页设置。</p>';return}
  box.innerHTML='<p class="mute">正在讲解，约半分钟</p>';askAI(prompt).then(t=>box.innerHTML=`<div class="note pre">${esc(t)}</div>`).catch(e=>box.innerHTML=`<p class="bad">没有成功：${esc(e.message)}</p>`)}
