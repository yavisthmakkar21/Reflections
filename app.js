
const M='January February March April May June July August September October November December'.split(' '),W='Mon Tue Wed Thu Fri Sat Sun'.split(' ');
const CATS='Work,College,Study,Meeting,Exercise,Travel,Personal,Event,Deadline,Other';
const T={Career:'Internship or work,Application,Interview,Networking,Publication or research,Legal development,Skill or certification,Career milestone',
Academics:'College commitment,Class,Assignment,Examination,Research paper,Moot court,Academic deadline,Graduation milestone',
Growth:'Book,Film or documentary,Place,New experience,Skill acquired,Achievement,Something learned',
People:'Person I met,Conversation,Birthday or occasion,Happy moment,Unplanned moment,Place',Bucket:'Bucket list',Letters:'Letter to future self'};
const $=s=>document.querySelector(s),A=$('#app'),D=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,date=s=>new Date(s+'T12:00');
const today=()=>iso(new Date()),clamp=s=>s<'2027-01-01'?'2027-01-01':s>'2027-12-31'?'2027-12-31':s;
const add=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return iso(d)},monday=s=>add(s,-((date(s).getDay()+6)%7));
const nice=(s,o={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>date(s).toLocaleDateString('en-IN',o);
const tc=t=>String(t).split(' ').map((w,i)=>i&&/^(and|or|to|a|an|the|of|for|on|in)$/.test(w)&&!(w==='to'&&0)?w:w.replace(/^[a-z]/,c=>c.toUpperCase())).join(' ').replace('To-do','To-Do').replace('10k','10K').replace('To do','To Do');
const HOL=Object.fromEntries('01-26 Republic Day|03-10 Id-ul-Fitr|03-23 Holi|03-26 Good Friday|04-15 Ram Navami|04-19 Mahavir Jayanti|05-17 Id-ul-Zuha (Bakrid)|05-20 Buddha Purnima|06-16 Muharram|08-15 Independence Day and Id-e-Milad|08-25 Janmashtami|10-02 Gandhi Jayanti|10-09 Dussehra|10-29 Diwali|11-14 Guru Nanak Jayanti|12-25 Christmas'.split('|').map(x=>['2027-'+x.slice(0,5),x.slice(6)]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const blank=()=>({v:1,name:'Yavisth',theme:'',days:{},weeks:{},months:{},entries:[]});
let S=blank(),db,view='month',sel=clamp(today()),tab='Career',q='',fm='',fc='',timer,ready=false,dirty=false;
const bc=window.BroadcastChannel?new BroadcastChannel('chapters27'):null;
function toast(t){$('#msg').textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#msg').textContent='',4000)}
const req=r=>new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const store=m=>db.transaction('kv',m).objectStore('kv');
async function load(){const d=await req(store('readonly').get('data'));if(d)S=d}
function write(){clearTimeout(timer);if(!ready||!dirty)return;dirty=false;try{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(S,'data');t.oncomplete=()=>bc&&bc.postMessage(1);t.onerror=t.onabort=()=>{dirty=true;toast('Not saved. Storage may be full. Export a backup now.')}}catch(e){dirty=true;toast('Not saved. Export a backup now.')}}
function save(){dirty=true;clearTimeout(timer);timer=setTimeout(write,300)}
addEventListener('pagehide',write);document.addEventListener('visibilitychange',write);
if(bc)bc.onmessage=async()=>{if(!dirty){await load();if(!/INPUT|TEXTAREA/.test(document.activeElement.tagName))render()}};
const get=(p,d='')=>p.split('.').reduce((o,k)=>o?.[k],S)??d;
function set(p,v){const k=p.split('.'),l=k.pop();k.reduce((o,x)=>o[x]??={},S)[l]=v;save()}
const area=(t,p,h)=>`<h3 style="margin-top:14px">${tc(t)}</h3><textarea aria-label="${t}" data-p="${p}" placeholder="${h||''}">${esc(get(p))}</textarea>`;
function list(t,p,h){const a=get(p,[]);return `<h3 style="margin-top:16px">${tc(t)}</h3>`+a.map((x,i)=>`<div class="item"><input type="checkbox" data-p="${p}.${i}.done" ${x.done?'checked':''} aria-label="Done"><span class="grow ${x.done?'done':''}">${esc(x.t)}</span><button data-a="rm" data-v="${p}.${i}" aria-label="Delete">×</button></div>`).join('')+`<form class="row" data-l="${p}"><input class="grow" placeholder="${h||'Add one'}" aria-label="${t}"><button class="go">Add</button></form>`}
const btn=(a,v,t,c='')=>`<button data-a="${a}" data-v="${v}" class="${c}">${tc(t)}</button>`;
const hasDay=s=>{const d=S.days[s]||{};return{p:(d.blocks||[]).length,l:!!(d.did||d.journal||d.notes||d.piece||Object.values(d.h||{}).some(Boolean)),g:[...(d.todo||[]),...(d.pri||[])].some(x=>x.done)||S.entries.some(e=>e.date===s)}};
const blocks=s=>[...get(`days.${s}.blocks`,[])].sort((a,b)=>a.start.localeCompare(b.start));
const blockRow=(b,s,edit)=>`<div class="item"><span class="mute">${b.start}–${b.end}</span><span class="grow"><b>${esc(b.title)}</b> <span class="mute">${b.cat}</span>${b.desc?`<br>${esc(b.desc)}`:''}</span>${edit?btn('block',b.id,'Edit'):btn('day',s,'Open')}</div>`;
function cal(m,big){let h=`<div class="cal ${big?'big':''}">`+W.map(d=>`<small>${big?d:d[0]}</small>`).join('')+'<span></span>'.repeat((new Date(2027,m,1).getDay()+6)%7);
for(let i=1,n=new Date(2027,m+1,0).getDate();i<=n;i++){const s=`2027-${pad(m+1)}-${pad(i)}`,x=hasDay(s);h+=`<button data-a="day" data-v="${s}" class="${s===today()?'now':''} ${HOL[s]?'hol':''}" aria-label="${nice(s)} ${HOL[s]||''}" title="${HOL[s]||''}"><span>${i}</span>${big&&HOL[s]?`<span class="tag h">${HOL[s]}</span>`:''}${big?blocks(s).slice(0,2).map(b=>`<span class="tag">${esc(b.title)}</span>`).join(''):''}<span>${x.p?'<i class="dot"></i>':''}${x.l?'<i class="dot s"></i>':''}${x.g?'<i class="dot g"></i>':''}</span></button>`}return h+'</div>'}
const passed=()=>{const t=new Date(),a=new Date(2027,0,1),b=new Date(2028,0,1);return Math.min(100,Math.max(0,(t-a)/(b-a)*100))};
const entry=e=>`<div class="item">${e.type==='Bucket list'?`<input type="checkbox" data-a="tick" data-v="${e.id}" ${e.done?'checked':''} aria-label="Done">`:''}<span class="grow"><b>${esc(e.title)}</b> <span class="mute">${tc(e.type)}, ${nice(e.date,{day:'numeric',month:'short'})}${e.type==='Class'?(e.done?', attended':', not marked attended'):''}</span>${e.type==='Letter to future self'&&e.date>today()?'<br><i>Sealed until its opening date</i>':`${e.text?`<div style="white-space:pre-wrap">${esc(e.text)}</div>`:''}${e.img?.startsWith('data:image/')?`<img src="${esc(e.img)}" alt="">`:''}`}</span>${e.star?'★':''}${btn('entry',e.id,'Edit')}</div>`;
function records(){const r=[];for(const[s,d]of Object.entries(S.days)){for(const[k,t]of[['journal','Journal'],['did','What happened'],['notes','Notes'],['piece','Weekend writing']])if(d[k])r.push({date:s,cat:t,text:d[k]});for(const b of d.blocks||[])r.push({date:s,cat:'Events',text:`${b.title} ${b.desc||''}`});for(const x of[...(d.pri||[]),...(d.todo||[])])r.push({date:s,cat:'Tasks',text:x.t+(x.done?' (done)':'')})}
for(const e of S.entries)if(!(e.type==='Letter to future self'&&e.date>today()))r.push({date:e.date,cat:e.type,text:`${e.title}. ${e.text||''}`,star:e.star});
for(const[kind,o]of[['Week',S.weeks],['Month',S.months]])for(const[k,v]of Object.entries(o)){const t=Object.values(v).map(x=>Array.isArray(x)?x.map(i=>i.t+(i.done?' (done)':'')).join(', '):x).filter(Boolean).join(' / ');if(t)r.push({date:kind==='Week'?clamp(k):`2027-${pad(+k+1)}-01`,cat:kind+' reflection',text:t})}
return r.sort((a,b)=>b.date.localeCompare(a.date))}
const rec=x=>`<div class="item"><span class="grow"><span class="mute">${nice(x.date,{day:'numeric',month:'short'})}, ${x.cat}</span><br>${esc(x.text.slice(0,400))}</span>${btn('day',x.date,'Open day')}</div>`;
const none=t=>`<p class="mute">${t}</p>`;
function stats(m){const p=m==null?'2027-':`2027-${pad(m+1)}-`,d=Object.entries(S.days).filter(([k])=>k.startsWith(p)).map(x=>x[1]),e=S.entries.filter(x=>x.date.startsWith(p));
return [['days planned',d.filter(x=>x.blocks?.length).length],['journal entries',d.filter(x=>x.journal).length],['tasks and priorities done',d.flatMap(x=>[...(x.todo||[]),...(x.pri||[])]).filter(x=>x.done).length],['places recorded',e.filter(x=>x.type==='Place').length],['books recorded',e.filter(x=>x.type==='Book').length],['gym days',d.filter(x=>x.h?.gym).length],['no-sugar days',d.filter(x=>x.h?.sugar).length],['10k-step days',d.filter(x=>x.h?.steps).length],['weekend writing',d.filter(x=>x.h?.write).length],['sport days',d.filter(x=>x.h?.sport).length],['reading days',d.filter(x=>x.h?.read).length]].map(([k,v])=>`<div><h1>${v}</h1><span class="mute">${tc(k)}</span></div>`).join('')}
const grid=h=>`<div class="row" style="gap:26px">${h}</div>`;
const HB=[['gym','Gym'],['sugar','No sugar'],['steps','10k steps'],['journal','Journal'],['content','Create content'],['read','Read 30 min'],['outreach','Cold outreach']],WE=[['write','Writing time'],['out','Friends or family'],['plan','Me time and planning'],['sport','Sport 1.5 hr']],open={};
const isWE=d=>date(d).getDay()%6===0;
const hello=()=>{const[t,a]=quoteFor(today());return `<div class="hello"><p class="mute">Hi ${esc(S.name)}</p><h3>${a==="Reflections"?t:"“"+t+"”"}</h3><p class="mute">${a}</p></div>`};
const COL={Work:'#655bb5',College:'#3f6fb0',Study:'#7a5aa8',Meeting:'#a9721c',Exercise:'#557d68',Travel:'#2f7f8a',Personal:'#a8566f',Event:'#b06a3c',Deadline:'#b4443f',Other:'#6c708a'};
document.addEventListener('toggle',e=>{const k=e.target.dataset.k;if(k)open[k]=e.target.open},true);
const fold=(k,t,h)=>`<details data-k="${k}" ${open[k]?'open':''}><summary>${tc(t)}</summary>${h}</details>`;
const tick=(d,k,l,t)=>`<label class="${t?'':'pill'}"><input type="checkbox" data-p="days.${d}.h.${k}" ${get(`days.${d}.h.${k}`)?'checked':''} aria-label="${l}, ${nice(d)}"> ${t?'':tc(l)}</label>`;
const choice=(d,k,l,o)=>`<span class="pill">${l} ${o.map(([v,t])=>{const on=get(`days.${d}.h.${k}`)===v;return `<button data-a="pick" data-d="${d}" data-k="${k}" data-v="${v}" aria-pressed="${on}" class="${on?'go':''}">${t}</button>`}).join('')}</span>`;
const reads=d=>choice(d,'read','Read',[['15','15 min'],['30','30 min']]);
const sport=d=>choice(d,'sport','Sport',[['1','1 hr'],['2','2 hr']]);
function timeline(d){const a=blocks(d),min=t=>+t.slice(0,2)*60+ +t.slice(3),from=Math.min(6,...a.map(b=>+b.start.slice(0,2))),px=.8;
let h='',ends=[],group=[],last=0;const lanes=()=>{group.forEach(x=>x.n=ends.length);group=[];ends=[]};
const laid=a.map(b=>{const s=min(b.start),e=Math.max(min(b.end),s+30);if(s>=last)lanes();let i=ends.findIndex(x=>x<=s);if(i<0)i=ends.length;ends[i]=e;last=Math.max(last,e);const x={b,s,e,i};group.push(x);return x});lanes();
for(let i=from;i<24;i++)h+=`<button class="slot" data-a="block" data-v="" data-h="${i}" aria-label="Add block at ${pad(i)}:00"><span>${pad(i)}:00</span></button>`;
return `<div class="tl">${h}<div class="evs">${laid.map(x=>`<button class="ev" data-a="block" data-v="${x.b.id}" style="top:${(x.s-from*60)*px}px;height:${(x.e-x.s)*px-2}px;left:${x.i/x.n*100}%;width:${100/x.n-1}%;--c:${COL[x.b.cat]}"><b>${esc(x.b.title)}</b> ${x.b.start}–${x.b.end}</button>`).join('')}</div></div>`}
const V={
year(){return M.map((n,i)=>`<section class="mo">${i?'':hello()}<h2>${btn('month',i,n+' 2027')}</h2>${cal(i)}</section>`).join('')},
month(){const m=+sel.slice(5,7)-1;return hello()+head(M[m]+' 2027')+cal(m,1)+Object.keys(HOL).filter(d=>+d.slice(5,7)===m+1).map(d=>`<p class="hn">${nice(d,{weekday:'short',day:'numeric',month:'short'})}: ${HOL[d]}</p>`).join('')+btn('plan',m,'Month goals and reflection')},
day(){const p=`days.${sel}`;return head(nice(sel,{weekday:'long',day:'numeric',month:'long'}))+`${HOL[sel]?`<p class="hn">Public Holiday: ${HOL[sel]}</p>`:''}<h3>Daily</h3><div class="row">${HB.map(([k,l])=>tick(sel,k,l)).join('')}</div>${isWE(sel)?`<h3 style="margin-top:14px">Weekend</h3><div class="row">${WE.map(([k,l])=>tick(sel,k,l)).join('')}</div><p>${btn('go','week','Plan the week')}${btn('plan','','Plan the month')}</p>${fold('piece','Write something to publish',area('Draft',p+'.piece','An idea, an argument or a story worth sharing'))}`:''}${timeline(sel)}<p>${btn('block','','Add time block','go')}</p>${fold('todo','Priorities and to-do',list('Priorities',p+'.pri')+list('To do',p+'.todo'))}${fold('journal','Journal and notes',area('What I actually did',p+'.did')+area('Daily journal',p+'.journal')+area('Notes and thoughts',p+'.notes'))}`},
week(){const w=monday(sel),p='weeks.'+w,ds=[0,1,2,3,4,5,6].map(i=>add(w,i)).filter(d=>d===clamp(d));
const row=(l,f)=>`<tr><th>${tc(l)}</th>${ds.map(d=>`<td>${f(d)}</td>`).join('')}</tr>`;
return head('Week of '+nice(w,{day:'numeric',month:'long'}))+`<div class="scroll"><table>${row('',d=>btn('day',d,nice(d,{weekday:'short'})+'<br>'+ +d.slice(8),HOL[d]?'hn':''))}${HB.map(([k,l])=>row(l,d=>tick(d,k,l,1))).join('')}${WE.map(([k,l])=>row(l,d=>isWE(d)?tick(d,k,l,1):'')).join('')}</table></div>${ds.filter(d=>HOL[d]).map(d=>`<p class="hn">${nice(d,{weekday:'short'})}: ${HOL[d]}</p>`).join('')}${list('This week’s goals',p+'.goal')}${fold('wk','Weekly reflection and other goals',['pri','Professional','Academic','Personal','Fitness'].map(k=>list(k==='pri'?'Priorities':k+' goals',p+'.'+k)).join('')+[['reflect','Reflection'],['best','Best thing that happened'],['better','What I could have done better'],['learned','What I learned'],['intent','Intention for next week']].map(([k,l])=>area(l,p+'.'+k)).join(''))}`},
plan(){const m=+sel.slice(5,7)-1,p='months.'+m,done=records().filter(x=>+x.date.slice(5,7)===m+1&&(x.cat==='What happened'||x.text.includes('(done)')||x.cat==='Achievement'));
return head(M[m]+' goals')+area('Theme or intention',p+'.theme')+list('Major goals',p+'.goals')+fold('mg','More goals and dates',[['work','Academic and professional milestones'],['personal','Personal goals'],['fit','Fitness and lifestyle goals'],['dates','Important dates and deadlines'],['explore','Books, films, music, places to explore']].map(([k,l])=>list(l,p+'.'+k)).join(''))+fold('mr','Month reflection',[['wins','Achievements'],['reflect','Reflection'],['lesson','Biggest lesson'],['leave','Something to leave behind'],['carry','Something to carry forward']].map(([k,l])=>area(l,p+'.'+k)).join(''))+fold('md','What actually happened',grid(stats(m))+(done.map(rec).join('')||none('Nothing recorded yet.')))},
track(){const types=T[tab].split(','),a=S.entries.filter(e=>types.includes(e.type)).sort((a,b)=>b.date.localeCompare(a.date)),c=a.filter(e=>e.type==='Class');
return `<h1>Life</h1><div class="row">${Object.keys(T).map(k=>btn('tab',k,k,k===tab?'on':'')).join('')}</div><p>${btn('entry','','Add entry','go')}</p>${c.length?`<p>Attendance: ${c.filter(x=>x.done).length} of ${c.length} recorded classes</p>`:''}${a.map(entry).join('')||none('Nothing here yet.')}${fold('set','Backup and settings',`<p class="mute">Your writing is stored only in this browser.</p><div class="row">${btn('backup','','Download backup','go')}${btn('journal','','Export journal')}${btn('theme','','Light or dark')}</div><p><label>Restore a Backup <input type="file" id="imp" accept=".json,application/json"></label></p>`)}`}};
function head(t){return `<h1>${tc(t)}</h1><div class="row" style="margin:8px 0">${btn('step',-1,'Previous')}${btn('today','','Today')}${btn('step',1,'Next')}</div>`}
function render(anim){if(S.theme)document.documentElement.dataset.theme=S.theme;const y=scrollY,ys=A.scrollTop;document.body.classList.toggle('yr',view==='year');A.className='';A.innerHTML=V[view]();if(anim){void A.offsetWidth;A.className='in'}scrollTo(0,anim?0:y);A.scrollTop=anim?0:ys;paint();
$('#nav').innerHTML=[['year','Year'],['month','Month'],['week','Week'],['day','Day'],['track','Life']].map(([v,t])=>btn('go',v,t,v===view?'on':'')).join('')}
const go=v=>{view=v;render(1)};
function modal(h,ok,del){D.innerHTML=`<form>${h}<p class="row between">${del?'<button type="button" id="del">Delete</button>':'<span></span>'}<span><button type="button" id="no">Cancel</button><button class="go">Save</button></span></p></form>`;D.showModal();
$('#no').onclick=()=>D.close();D.firstChild.onsubmit=async e=>{e.preventDefault();if(await ok(e.target.elements)!==false){save();D.close();render()}};
if(del)$('#del').onclick=e=>{if(e.target.dataset.sure){del();save();D.close();render()}else{e.target.dataset.sure=1;e.target.textContent='Press again to delete'}}}
const field=(l,h)=>`<label>${tc(l)}${h}</label>`,opts=(a,v)=>a.split(',').map(c=>`<option value="${c}" ${c===v?'selected':''}>${tc(c)}</option>`).join('');
function blockForm(id,h){const p=`days.${sel}.blocks`,a=get(p,[]),b=a.find(x=>x.id===id)||{start:pad(+(h??9))+':00',end:+h===23?'23:59':pad(+(h??9)+1)+':00',title:'',cat:'Work',desc:''},day=sel;
modal('<h3>Time Block</h3>'+field('Title',`<input name="title" required value="${esc(b.title)}">`)+field('Category',`<select name="cat">${opts(CATS,b.cat)}</select>`)+field('Starts',`<input name="start" type="time" required value="${b.start}">`)+field('Ends',`<input name="end" type="time" required value="${b.end}">`)+field('Description',`<textarea name="desc">${esc(b.desc)}</textarea>`),f=>{if(f.end.value<=f.start.value){toast('End time must be after start time.');return false}const n={id:id||uid()};for(const k of['title','cat','start','end','desc'])n[k]=f[k].value;set(`days.${day}.blocks`,[...a.filter(x=>x.id!==id),n])},id&&(()=>set(p,a.filter(x=>x.id!==id))))}
const shrink=f=>new Promise((y,n)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);y(c.toDataURL('image/jpeg',.75))};i.onerror=n;i.src=u});
function entryForm(id){const old=S.entries.find(e=>e.id===id),types=view==='track'?T[tab]:T.People+','+T.Growth,e=old||{date:sel,type:types.split(',')[0],title:'',text:''};
modal('<h3>Entry</h3>'+field('Kind',`<select name="type">${opts(old?Object.values(T).join():types,e.type)}</select>`)+field('Title',`<input name="title" required value="${esc(e.title)}">`)+field('Date (for a letter, the day it opens)',`<input name="date" type="date" required min="2027-01-01" max="2027-12-31" value="${e.date}">`)+field('Details',`<textarea name="text">${esc(e.text)}</textarea>`)+field('Photo',`<input name="img" type="file" accept="image/*">`)+`<p> <input type="checkbox" name="done" ${e.done?'checked':''}> Done or Attended</p>`,async f=>{let img=e.img;try{if(f.img.files[0])img=await shrink(f.img.files[0])}catch{toast('That photo could not be read. Try a JPEG or PNG.');return false}const n={id:id||uid(),img,star:e.star,done:f.done.checked};for(const k of['type','title','date','text'])n[k]=f[k].value;S.entries=[...S.entries.filter(x=>x.id!==n.id),n]},old&&(()=>S.entries=S.entries.filter(x=>x.id!==id)))}
// iPhone: the share sheet ("Save to Files") is more reliable than a download link
async function download(name,data){const type=name.endsWith('.json')?'application/json':'text/plain';
const file=new File([data],name,{type});
if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
const valid=d=>obj(d)&&d.v===1&&obj(d.days)&&obj(d.weeks)&&obj(d.months)&&Array.isArray(d.entries)&&Object.values(d.days).every(x=>obj(x)&&(x.blocks||[]).every(b=>/^\d\d:\d\d$/.test(b.start)&&/^\d\d:\d\d$/.test(b.end)&&CATS.split(',').includes(b.cat)&&/^\w+$/.test(b.id)))&&d.entries.every(e=>/^\w+$/.test(e.id)&&/^2027-\d\d-\d\d$/.test(e.date)&&Object.values(T).join().split(',').includes(e.type));
// merge keeps what is already here and only fills gaps
function merge(a,b){if(Array.isArray(a)){const key=x=>x.id||x.t;return[...a,...(b||[]).filter(y=>!a.some(x=>key(x)===key(y)))]}if(obj(a)){const o={...a};for(const k in b)o[k]=k in a?merge(a[k],b[k]):b[k];return o}return a===''||a==null?b:a}
async function restore(file){let d;try{d=JSON.parse(await file.text());if(!valid(d))throw 0}catch{return toast('That file is not a valid backup. Nothing changed.')}
D.innerHTML=`<h3>Restore Backup</h3><p>Merge adds what is missing and keeps your current writing where the two differ. Replace removes what is here now, so download a backup first.</p><div class="row">${btn('backup','','Back up current data')}<button id="mg" class="go">Merge</button><button id="rp">Replace Everything</button><button id="no">Cancel</button></div>`;D.showModal();
const done=x=>{S=x;save();D.close();render();toast('Backup restored.')};$('#no').onclick=()=>D.close();$('#mg').onclick=()=>done(merge(S,d));$('#rp').onclick=()=>done(d)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!ready)return;const{a,v}=b.dataset;
if(a==='go')go(v);if(a==='day'){sel=v;go('day')}if(a==='month'){sel=`2027-${pad(+v+1)}-01`;go('month')}if(a==='plan')go('plan');if(a==='tab'){tab=v;render()}
if(a==='today'){sel=clamp(today());render()}
if(a==='step'){if(view==='day')sel=clamp(add(sel,+v));else if(view==='week')sel=clamp(add(monday(sel),7*v));else{const m=Math.min(11,Math.max(0,+sel.slice(5,7)-1+ +v));sel=`2027-${pad(m+1)}-01`}render(1)}
if(a==='rm'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Delete?';return}const k=v.split('.'),i=+k.pop(),p=k.join('.');set(p,get(p).filter((_,j)=>j!==i));render()}
if(a==='block')blockForm(v,b.dataset.h);if(a==='entry')entryForm(v);
if(a==='tick'){const x=S.entries.find(e=>e.id===v);x.done=b.checked;save();render()}
if(a==='theme'){const dark=S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;S.theme=dark?'light':'dark';save();render()}
if(a==='pick'){const k=`days.${b.dataset.d}.h.${b.dataset.k}`;set(k,get(k)===v?'':v);render()}
if(a==='backup')download(`reflections-backup-${today()}.json`,JSON.stringify(S));
if(a==='journal')download('reflections-journal.txt',records().reverse().map(x=>`${nice(x.date)} | ${x.cat}\n${x.text}\n`).join('\n')||'No entries yet.')});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){q=t.value;$('#res').innerHTML=results()}else if(t.dataset.p)set(t.dataset.p,t.type==='checkbox'?t.checked:t.value)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='fm'){fm=t.value;$('#res').innerHTML=results()}if(t.id==='fc'){fc=t.value;$('#res').innerHTML=results()}if(t.id==='fd'&&t.value){sel=clamp(t.value);go('day')}if(t.id==='imp'&&t.files[0])restore(t.files[0]);if(t.type==='checkbox'&&t.dataset.p)render()});
document.addEventListener('submit',e=>{const p=e.target.dataset.l;if(!p)return;e.preventDefault();const v=e.target.querySelector('input').value.trim();if(v){set(p,[...get(p,[]),{t:v,done:false}]);render();document.querySelector(`[data-l="${p}"] input`)?.focus()}});
(async()=>{try{const o=indexedDB.open('year-in-chapters',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');db=await req(o);await load();ready=true;navigator.storage?.persist?.();render(1)}catch(e){A.textContent='Your browser would not open local storage, so nothing was loaded or overwritten. Leave private browsing, or try another browser, then reload.'}})();

// refresh the date and quote when the app is reopened
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready&&!D.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))render()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>toast('Offline mode could not start.'));

function paint(){const dark=S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=dark?'#14201d':'#f5f0e6');$('#mode').textContent=dark?'☀ Light':'☾ Dark';try{localStorage.setItem('reflections-theme',S.theme||'')}catch{}}
let seen=today();setInterval(()=>{if(ready&&today()!==seen&&!D.open){seen=today();render()}},60000);
