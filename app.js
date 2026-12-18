(function(){
const D=window.DATA,Q=D.q,$=s=>document.querySelector(s);
const EXAM=new Date(2027,0,31,11,0);
const LS='fyl61_v1';
let S;try{S=JSON.parse(localStorage.getItem(LS))||{}}catch(e){S={}}
S.seen=S.seen||{};S.rate=S.rate||{};S.prog=S.prog||{};S.todo=S.todo||[];S.settings=S.settings||{};S.cb=S.cb||{};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const byId=Object.fromEntries(Q.map(q=>[q.id,q]));
const isGen=q=>!['asg','e'].includes(q.week);
const isoDay=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=s=>{const [y,m,d]=s.split('-');return d+'/'+m+'/'+y};

/* ---------- variants & weighting ---------- */
function pickVariant(q){const seen=S.seen[q.id]=S.seen[q.id]||{};let best=[],min=1e9;
 q.v.forEach((_,i)=>{const c=seen[i]||0;if(c<min){min=c;best=[i]}else if(c===min)best.push(i)});
 const i=rnd(best);return i}
function markSeen(q,i){const s=S.seen[q.id]=S.seen[q.id]||{};s[i]=(s[i]||0)+1;save()}
function weight(q){const r=S.rate[q.id];const n=Object.values(S.seen[q.id]||{}).reduce((a,b)=>a+b,0);
 let w=1;if(r==='no')w=4;else if(r==='part')w=2.2;else if(r==='yes')w=.5;return w/(1+n*.25)}
function pickWeighted(pool,exclude){pool=pool.filter(q=>!exclude.includes(q.id));if(!pool.length)return null;
 const ws=pool.map(weight),t=ws.reduce((a,b)=>a+b,0);let x=Math.random()*t;for(let i=0;i<pool.length;i++){x-=ws[i];if(x<=0)return pool[i]}return pool[0]}

/* ---------- filters ---------- */
function poolFor(f){return Q.filter(q=>{
 if(f.kind==='all')return isGen(q)||true;
 if(f.kind==='gen')return isGen(q);
 if(f.kind==='week')return q.week==='w'+f.val;
 if(f.kind==='theme')return q.themes.includes(f.val);
 if(f.kind==='axis')return q.axes.includes(f.val);
 if(f.kind==='asg')return q.week==='asg';
 if(f.kind==='essay')return q.week==='e';
 if(f.kind==='weak')return S.rate[q.id]==='no'||S.rate[q.id]==='part';
 return true})}

function hero(img,t,s){return `<div class="card hero"><img src="assets/${img}.jpg" alt=""><div><h2 style="margin:0 0 4px">${t}</h2><div class="mut">${s}</div></div></div>`}

/* ---------- LEVELS ---------- */
const LV=['Πρωτοετής φοιτήτρια','Δευτεροετής φοιτήτρια','Τριτοετής φοιτήτρια','Πτυχιούχος','Μεταπτυχιακή φοιτήτρια','Υποψήφια διδάκτωρ','Διδάκτωρ','Μεταδιδακτορική ερευνήτρια','Λέκτορας','Επίκουρη καθηγήτρια','Αναπληρώτρια καθηγήτρια','Καθηγήτρια'];
S.act=S.act||{};S.act[isoDay()]=1;S.lvl=S.lvl||1;save();
const T_END=new Date(2027,0,30,23,59),T_START=new Date(2026,11,18);
function calcProg(){
 const qs=Q.length?Q.reduce((s,q)=>s+(S.rate[q.id]==='yes'?1:S.rate[q.id]==='part'?.5:0),0)/Q.length:0;
 const cs=(D.cards||[]).length?(D.cards).reduce((s,c)=>s+Math.min(4,S.cb[c.id]||0)/4,0)/D.cards.length:0;
 let pl=0,tot=0;D.weeks.forEach(w=>ITEMS.forEach(([k])=>{tot++;const v=(S.prog['w'+w.n]||{})[k];pl+=v==='d'?1:v==='p'?.5:0}));
 ['r','a'].forEach(k=>{tot++;const v=(S.prog.asg||{})[k];pl+=v==='d'?1:v==='p'?.5:0});pl/=tot;
 const M=.5*qs+.25*cs+.25*pl;
 let n=0;for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(S.act[k])n++}
 const C=n/14,P=Math.min(1,.85*M+.15*C*Math.min(1,M*6));
 const lvl=Math.min(12,Math.floor(P*12)+1);
 const el=(Date.now()-T_START)/(T_END-T_START),exp=Math.max(0,Math.min(1,el))*.9;
 return{qs,cs,pl,M,C,P,lvl,exp,n}}
function lvlImg(n,cls){const p=String(n).padStart(2,'0');return `<img class="${cls||''}" src="assets/levels/L${p}.png" alt="" onerror="this.outerHTML='<span class=&quot;lvfb ${cls||''}&quot;>${n}</span>'">`}
function badge(){const g=calcProg();const el=document.getElementById('badge');if(!el)return;
 el.innerHTML=`${lvlImg(g.lvl,'lvb')}<div><b>Επίπεδο ${g.lvl}/12</b><br><small>${LV[g.lvl-1]}</small></div>`;
 el.onclick=()=>{tab='stat';S.settings.tab=tab;save();nav();render();window.scrollTo(0,0)};
 if(g.lvl>S.lvl){toast(`Νέο επίπεδο ${g.lvl}: ${LV[g.lvl-1]}!`,'assets/st_trophy.png')}S.lvl=g.lvl;save()}
function toast(t,im){const d=document.createElement('div');d.className='toast';d.innerHTML='<img src="'+(im||'assets/star.png')+'" alt="" style="height:40px;width:auto;vertical-align:middle;margin-right:8px">';d.appendChild(document.createTextNode(t));document.body.appendChild(d);setTimeout(()=>d.remove(),4500)}
function levelCard(){const g=calcProg();const nxt=g.lvl<12?g.lvl/12:1,lo=(g.lvl-1)/12,pct=g.lvl>=12?100:Math.round((g.P-lo)/(nxt-lo)*100);
 const d=g.P-g.exp,pace=d>=-.03?(d>.08?'Μπροστά από το πρόγραμμα':'Στον ρυθμό'):'Πίσω από το πρόγραμμα';
 const left=Math.max(0,Math.ceil((T_END-new Date())/864e5));
 return `<div class="card"><div class="row" style="align-items:center">${lvlImg(g.lvl,'lvbig')}<div style="flex:1;min-width:160px"><div class="mut">Επίπεδο ${g.lvl} από 12</div><h2 style="margin:0">${LV[g.lvl-1]}</h2>
 ${g.lvl<12?`<div class="mut" style="margin:6px 0 4px">Επόμενο: ${LV[g.lvl]}</div><div class="bar"><i style="width:${pct}%"></i></div>`:'<div class="mut">Έφτασες στην κορυφή!</div>'}</div></div>
 <div class="mut" style="margin-top:10px">Συνολική πρόοδος ${Math.round(g.P*100)}% · ${pace} (αναμενόμενο ${Math.round(g.exp*100)}%) · ${left} ημέρες έως τις 30/1 · μέρες με είσοδο τις τελευταίες 14: ${g.n}</div>
 <div class="mut">Ερωτήσεις ${Math.round(g.qs*100)}% · Κάρτες ${Math.round(g.cs*100)}% · Πρόγραμμα ύλης ${Math.round(g.pl*100)}%</div></div>
 <div class="card"><h2>Όλα τα επίπεδα</h2><div class="lvgrid">${LV.map((n,i)=>`<div class="lvc ${i+1>g.lvl?'lock':''}">${lvlImg(i+1,'lvs')}<small>${i+1}. ${n}</small></div>`).join('')}</div></div>`}

/* ---------- navigation ---------- */
const TABS=[['prac','Εξάσκηση','t_prac.png'],['cards','Κάρτες','book.png'],['exam','Εξέταση','t_exam.png'],['plan','Πρόγραμμα','t_plan.png'],['stat','Πρόοδος','t_stat.png']];
let tab=S.settings.tab||'prac';
function nav(){$('#nav').innerHTML=TABS.map(([k,l,i])=>`<button class="${k===tab?'on':''}" data-k="${k}"><img src="assets/${i}" alt="">${l}</button>`).join('');
 $('#nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.k;S.settings.tab=tab;save();nav();render()})}
function cd(){const ms=EXAM-new Date();const d=Math.ceil(ms/864e5);$('#cd').textContent=ms>0?`Εξέταση: Κυριακή 31/1/2027, 11:00 · απομένουν ${d} ημέρες`:'Η εξέταση πραγματοποιήθηκε'}
function render(){setTimeout(badge,0);({prac:rPrac,cards:rCards,exam:rExam,plan:rPlan,stat:rStat})[tab]()}

/* ---------- card ---------- */
function cardHTML(q,vi,id,extra){
 const tags=[q.week==='asg'?'3η εργασία':q.week==='e'?'Γραπτά':q.week==='x'?'Συνθετική':'Εβδ. '+q.week.slice(1)]
  .concat(q.themes.map(t=>D.themes[t])).concat(q.axes.map(a=>D.axes[a]));
 return `<div class="card" id="${id}">${tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}
 <div class="q">${esc(q.v[vi])}</div>
 <div class="row"><button class="b alt" data-a="show">Εμφάνιση απάντησης</button>${extra||''}</div>
 <div class="ansbox" hidden>
 <div class="ans"><b>Βασικά σημεία απάντησης</b><ul>${q.a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 ${q.e?`<div class="ex"><b>Παράδειγμα:</b> ${esc(q.e)}</div>`:''}
 <div class="src">Πηγές: ${esc(q.s)}</div>
 <div class="row" style="margin-top:12px"><span class="mut">Πώς τα πήγες;</span>
 <button class="b ok" data-r="yes">Το ήξερα</button><button class="b warn" data-r="part">Εν μέρει</button><button class="b no" data-r="no">Δεν το ήξερα</button></div></div></div>`}
function wire(el,q,onRate){
 el.querySelector('[data-a=show]').onclick=e=>{const b=el.querySelector('.ansbox');b.hidden=!b.hidden;e.target.textContent=b.hidden?'Εμφάνιση απάντησης':'Απόκρυψη απάντησης'};
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.rate[q.id]=b.dataset.r;save();
  el.querySelectorAll('[data-r]').forEach(x=>x.style.outline='');b.style.outline='3px solid #222';onRate&&onRate(b.dataset.r)})}

/* ---------- PRACTICE ---------- */
let F=S.settings.filter||{kind:'gen',val:''},order='random',cur=null,hist=[],seqIdx=0;
function filterUI(){
 const opts=[['gen','Όλες οι ερωτήσεις ύλης (συνολικές)'],['all','Όλες (και εργασία, γραπτά)'],['week','Ανά εβδομάδα'],['theme','Ανά θεματική'],['axis','Ανά νοηματικό άξονα'],['asg','Μόνο 3η εργασία'],['essay','Θέματα γραπτών'],['weak','Μόνο όσες δυσκολεύομαι']];
 let vs='';if(F.kind==='week')vs=D.weeks.map(w=>`<option value="${w.n}" ${+F.val===w.n?'selected':''}>Εβδ. ${w.n} · ${esc(w.t)}</option>`).join('');
 if(F.kind==='theme')vs=Object.entries(D.themes).filter(([k])=>!['th_asg','th_essay'].includes(k)).map(([k,v])=>`<option value="${k}" ${F.val===k?'selected':''}>${esc(v)}</option>`).join('');
 if(F.kind==='axis')vs=Object.entries(D.axes).map(([k,v])=>`<option value="${k}" ${F.val===k?'selected':''}>${esc(v)}</option>`).join('');
 return `<div class="card"><div class="row"><select id="fk">${opts.map(([k,l])=>`<option value="${k}" ${F.kind===k?'selected':''}>${l}</option>`).join('')}</select>
 ${vs?`<select id="fv">${vs}</select>`:''}
 <select id="ord"><option value="random" ${order==='random'?'selected':''}>Τυχαία σειρά</option><option value="seq" ${order==='seq'?'selected':''}>Με τη σειρά της ύλης</option></select></div>
 <div class="mut" style="margin-top:8px">${poolFor(F).length} ερωτήσεις σε αυτή την επιλογή. Κάθε φορά εμφανίζεται άλλη διατύπωση.</div></div>`}
function rPrac(){
 $('#app').innerHTML=hero('student','Εξάσκηση ερωτήσεων','Διάλεξε εβδομάδα, θεματική ή άξονα. Κάθε φορά βγαίνει άλλη διατύπωση.')+filterUI()+'<div id="qa"></div><div class="row"><button class="b" id="nx">Επόμενη ερώτηση</button><button class="b alt" id="pv">Προηγούμενη</button></div>';
 $('#fk').onchange=e=>{F={kind:e.target.value,val:''};if(F.kind==='week')F.val=1;if(F.kind==='theme')F.val='th_hist';if(F.kind==='axis')F.val='ax_inter';S.settings.filter=F;save();hist=[];seqIdx=0;cur=null;rPrac()};
 if($('#fv'))$('#fv').onchange=e=>{F.val=e.target.value;S.settings.filter=F;save();hist=[];seqIdx=0;cur=null;rPrac()};
 $('#ord').onchange=e=>{order=e.target.value;seqIdx=0;rPrac()};
 $('#nx').onclick=nextQ;$('#pv').onclick=()=>{if(hist.length>1){hist.pop();show(hist[hist.length-1],true)}};
 if(hist.length)show(hist[hist.length-1],true);else nextQ()}
function nextQ(){const pool=poolFor(F);if(!pool.length){$('#qa').innerHTML='<div class="card">Δεν υπάρχουν ερωτήσεις εδώ ακόμα.</div>';return}
 let q;if(order==='seq'){q=pool[seqIdx%pool.length];seqIdx++}
 else q=pickWeighted(pool,hist.slice(-Math.min(3,pool.length-1)).map(h=>h.q.id))||pool[0];
 const vi=pickVariant(q);markSeen(q,vi);hist.push({q,vi});show({q,vi})}
function show(h){const el=$('#qa');el.innerHTML=cardHTML(h.q,h.vi,'c1');wire(el,h.q)}


/* ---------- FLASHCARDS ---------- */
const CAT={c:'Έννοιες',a:'Συγγραφείς και κείμενα',l:'Συσχετισμοί'};
let CF=S.settings.cf||{w:'all',k:'all',dir:'mix'},cc=null,flipped=false,speed=null,spTimer=null;
function cpool(){return (D.cards||[]).filter(c=>(CF.w==='all'||c.w===CF.w)&&(CF.k==='all'||c.k===CF.k))}
function cweight(c){const b=S.cb[c.id]||0;return [4,2,1,.5,.25][Math.min(b,4)]}
function cpick(pool,not){const p=pool.filter(c=>c.id!==not);const l=p.length?p:pool;const t=l.reduce((s,c)=>s+cweight(c),0);let x=Math.random()*t;for(const c of l){x-=cweight(c);if(x<=0)return c}return l[0]}
function newCard(){const p=cpool();if(!p.length){cc=null;return}cc=cpick(p,cc&&cc.id);flipped=false;
 cc.rev=CF.dir==='rev'||(CF.dir==='mix'&&Math.random()<.5)}
function rCards(){
 const weeks=['all'].concat(D.weeks.map(w=>String(w.n)),['asg']);
 $('#app').innerHTML=`<div class="card hero"><img src="assets/cardback.jpg" alt="" style="width:84px"><div><h2 style="margin:0 0 4px">Κάρτες</h2><div class="mut">Γρήγορες έννοιες και συσχετισμοί. Πάτα για να γυρίσεις.</div></div></div><div class="card"><div class="row"><select id="cw">${weeks.map(w=>`<option value="${w}" ${CF.w===w?'selected':''}>${w==='all'?'Όλες οι εβδομάδες':w==='asg'?'3η εργασία':'Εβδομάδα '+w}</option>`).join('')}</select>
 <select id="ck"><option value="all">Όλες οι κατηγορίες</option>${Object.entries(CAT).map(([k,v])=>`<option value="${k}" ${CF.k===k?'selected':''}>${v}</option>`).join('')}</select>
 <select id="cdir"><option value="mix" ${CF.dir==='mix'?'selected':''}>Μπρος και πίσω</option><option value="fwd" ${CF.dir==='fwd'?'selected':''}>Έννοια → νόημα</option><option value="rev" ${CF.dir==='rev'?'selected':''}>Νόημα → έννοια</option></select></div>
 <div class="mut" style="margin-top:8px">${cpool().length} κάρτες. Πάτησε την κάρτα για να την γυρίσεις.</div></div>
 <div class="row" style="margin-bottom:10px"><button class="b alt" id="sp">${speed?'Λήξη γρήγορου γύρου':'Γρήγορος γύρος 60΄΄'}</button>
 ${speed?`<span class="timer" id="spt" style="font-size:26px"></span><span class="mut">σωστές: ${speed.ok} από ${speed.n}</span>`:''}</div>
 <div id="cardbox"></div>`;
 const sv=()=>{S.settings.cf=CF;save();cc=null;rCards()};
 $('#cw').onchange=e=>{CF.w=e.target.value;sv()};$('#ck').onchange=e=>{CF.k=e.target.value;sv()};$("#cdir").onchange=e=>{CF.dir=e.target.value;sv()};
 $('#sp').onclick=()=>{if(speed){endSpeed()}else{speed={ok:0,n:0,t0:Date.now()};clearInterval(spTimer);spTimer=setInterval(()=>{const t=$('#spt');if(!t)return;const s=60-Math.floor((Date.now()-speed.t0)/1000);if(s<=0)endSpeed();else t.textContent=s},500);cc=null;rCards()}};
 if(!cc)newCard();drawCard()}
function endSpeed(){clearInterval(spTimer);const s=speed;speed=null;
 $('#app').innerHTML=`<div class="card"><img src="${s.ok>=8?'assets/st_trophy.png':'assets/st_rocket.png'}" alt="" style="width:120px;float:right"><h2>Ο γύρος τελείωσε</h2><div class="big">${s.ok}/${s.n}</div><p class="mut">σωστές κάρτες σε 60 δευτερόλεπτα. Όσες δεν θυμήθηκες θα εμφανίζονται συχνότερα.</p><button class="b" id="ag">Συνέχεια</button></div>`;$('#ag').onclick=()=>{cc=null;rCards()}}
function drawCard(){const box=$('#cardbox');if(!cc){box.innerHTML='<div class="card">Δεν υπάρχουν κάρτες σε αυτή την επιλογή.</div>';return}
 const front=cc.rev?cc.b:cc.f,back=cc.rev?cc.f:cc.b;
 const tag=cc.w==='asg'?'3η εργασία':'Εβδ. '+cc.w;
 box.innerHTML=`<div class="flip" id="fl"><div class="fi ${flipped?'on':''}"><div class="ff face"><span class="tag rb">${tag} · ${CAT[cc.k]}</span><div class="ft ${cc.rev?'sm':''}">${esc(front)}</div><div class="mut">Πάτησε για να γυρίσεις</div></div>
 <div class="fb face"><span class="tag tp">${tag} · ${CAT[cc.k]}</span><div class="ft ${cc.rev?'':'sm'}">${esc(back)}</div></div></div></div>
 <div class="row" style="justify-content:center;margin-top:12px"><button class="b no" id="kn">Δεν το θυμήθηκα</button><button class="b warn" id="kp">Σχεδόν</button><button class="b ok" id="ky">Το ήξερα</button></div>
 <div class="mut" style="text-align:center;margin-top:8px">Κουτί μάθησης: ${S.cb[cc.id]||0}/4</div>`;
 $('#fl').onclick=()=>{flipped=!flipped;document.querySelector('.fi').classList.toggle('on')};
 const go=d=>{const b=S.cb[cc.id]||0;S.cb[cc.id]=d>0?Math.min(4,b+1):d<0?0:Math.max(0,b-0);save();
  if(speed){speed.n++;if(d>0)speed.ok++}newCard();drawCard();if(speed)rCardsHdr()};
 $('#ky').onclick=()=>go(1);$('#kp').onclick=()=>go(0);$('#kn').onclick=()=>go(-1)}
function rCardsHdr(){const m=document.querySelector('#app .row .mut');if(m&&speed)m.textContent='σωστές: '+speed.ok+' από '+speed.n}

/* ---------- EXAM SIMULATION ---------- */
let ex=null,tmr=null;
function chainNext(prev,used,genOnly,asgOnly){
 const pool=Q.filter(q=>(asgOnly?q.week==='asg':genOnly?isGen(q):true)&&!used.includes(q.id));
 if(!pool.length)return null;
 let cand=prev.f.map(i=>byId[i]).filter(q=>q&&pool.includes(q));
 if(!cand.length)cand=pool.filter(q=>q.axes.some(a=>prev.axes.includes(a))||q.themes.some(t=>prev.themes.includes(t)));
 if(!cand.length)cand=pool;return pickWeighted(cand,[])||cand[0]}
function rExam(){
 if(!ex){$('#app').innerHTML=hero('exam','Προσομοίωση εξέτασης','Δύο ερωτήσεις, όπως στο Webex.')+`<div class="card"><h2>Προσομοίωση προφορικής εξέτασης</h2>
 <p>Δύο ερωτήσεις: η 1η γενική (θέμα της ύλης) και η 2η για την 3η εργασία. Κάθε επόμενη ερώτηση συνδέεται νοηματικά με την προηγούμενη, όπως θα γινόταν σε μια συζήτηση με τους εξεταστές. Οι απαντήσεις μένουν κρυφές.</p>
 <div class="row"><select id="n1"><option>2</option><option selected>3</option><option>4</option></select><span class="mut">ερωτήσεις στη γενική ενότητα</span>
 <select id="n2"><option>2</option><option selected>3</option><option>4</option></select><span class="mut">στην ενότητα εργασίας</span></div>
 <div class="row" style="margin-top:12px"><label><input type="checkbox" id="tm" checked> Χρονόμετρο 30΄ (για ζευγάρι)</label></div>
 <div class="row" style="margin-top:14px"><button class="b" id="go">Έναρξη εξέτασης</button></div></div>`;
  $('#go').onclick=()=>{ex={n1:+$('#n1').value,n2:+$('#n2').value,list:[],i:0,t:$('#tm').checked,start:Date.now()};
   const first=pickWeighted(Q.filter(q=>isGen(q)&&q.week!=='x'),[]);ex.list.push(mk(first));
   for(let k=1;k<ex.n1;k++){const p=ex.list[ex.list.length-1].q;const q=chainNext(p,ex.list.map(x=>x.q.id),true);if(q)ex.list.push(mk(q))}
   const a1=byId.a1;ex.list.push(mk(a1));
   for(let k=1;k<ex.n2;k++){const p=ex.list[ex.list.length-1].q;const q=chainNext(p,ex.list.map(x=>x.q.id),false,true);if(q)ex.list.push(mk(q))}
   ex.sec=[ex.n1];startTimer();rExam()};return}
 const e=ex,h=e.list[e.i],gen=e.i<e.n1;
 $('#app').innerHTML=`<div class="card"><div class="row"><b>${gen?'Ερώτηση 1 · Γενική':'Ερώτηση 2 · Η εργασία σου'}</b><span class="mut">(${e.i+1}/${e.list.length})</span>
 ${e.t?'<span class="timer" id="tmr" style="margin-left:auto"></span>':''}</div></div><div id="qa"></div>
 <div class="row"><button class="b" id="nx">${e.i<e.list.length-1?'Επόμενη ερώτηση':'Τέλος εξέτασης'}</button><button class="b alt" id="qt">Διακοπή</button></div>`;
 const el=$('#qa');el.innerHTML=cardHTML(h.q,h.vi,'c1');wire(el,h.q);tick();
 $('#nx').onclick=()=>{if(e.i<e.list.length-1){e.i++;rExam()}else endExam()};$('#qt').onclick=endExam}
function mk(q){const vi=pickVariant(q);markSeen(q,vi);return{q,vi}}
function startTimer(){clearInterval(tmr);tmr=setInterval(tick,1000)}
function tick(){const t=$('#tmr');if(!t||!ex)return;const s=Math.max(0,1800-Math.floor((Date.now()-ex.start)/1000));t.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function endExam(){clearInterval(tmr);const e=ex;ex=null;
 const r=e.list.map(h=>S.rate[h.q.id]).filter(Boolean),n=r.length,y=r.filter(x=>x==='yes').length;
 $('#app').innerHTML=`<div class="card"><h2>Η εξέταση ολοκληρώθηκε</h2><p>Διάρκεια: ${Math.round((Date.now()-e.start)/60000)} λεπτά. Αξιολόγησες ${n} από ${e.list.length} ερωτήσεις, και ${y} τις ήξερες καλά.</p>
 <p class="mut">Όσες σημείωσες «εν μέρει» ή «δεν το ήξερα» θα εμφανίζονται συχνότερα στην εξάσκηση.</p><button class="b" id="again">Νέα εξέταση</button></div>`;
 $('#again').onclick=rExam}

/* ---------- PLAN / CHECKLIST ---------- */
const ITEMS=[['b','Βασική'],['s','Συμπληρωματική'],['o','ΟΣΣ/σημειώσεις'],['q','Ερωτήσεις εβδομάδας']];
function rPlan(){const today=isoDay();
 const todos=S.todo.filter(t=>t.day===today),prev=S.todo.filter(t=>t.day<today&&!t.done);
 $('#app').innerHTML=hero('check','Πρόγραμμα μελέτης','Τι έκανες, τι άφησες, τι πρέπει να καλύψεις.')+`<div class="card"><h2>Σήμερα · ${fmt(today)}</h2>
 <div class="row" style="margin-bottom:8px"><input type="text" id="nt" placeholder="Τι πρέπει να κάνεις σήμερα;" style="flex:1;min-width:180px"><button class="b" id="at">Προσθήκη</button></div>
 <div id="tl">${todos.length?todos.map(t=>todoHTML(t)).join(''):'<div class="mut">Δεν υπάρχει τίποτα για σήμερα ακόμα.</div>'}</div></div>
 ${prev.length?`<div class="card"><h2>Έμειναν από προηγούμενες ημέρες</h2>${prev.map(t=>todoHTML(t,true)).join('')}
 <div class="mut" style="margin-top:8px">Πάτησε «σήμερα» για να τα μεταφέρεις στη σημερινή λίστα.</div></div>`:''}
 <div class="card"><h2>Ύλη ανά εβδομάδα</h2><div class="mut" style="margin-bottom:6px">Ολοκληρώθηκε · Εν μέρει · Δεν έχει γίνει / Να επιστρέψω</div>
 ${D.weeks.map(w=>`<div class="wk"><div><b>Εβδ. ${w.n} · ${esc(w.t)}</b><div class="mut">${esc(w.g)}</div></div><div></div>
 <div class="st" style="grid-column:1/3">${ITEMS.map(([k,l])=>{const v=(S.prog['w'+w.n]||{})[k]||'';return `<span class="mut">${l}:</span>
 <button data-w="${w.n}" data-k="${k}" data-v="d" class="${v==='d'?'d':''}">✔</button><button data-w="${w.n}" data-k="${k}" data-v="p" class="${v==='p'?'p':''}">½</button><button data-w="${w.n}" data-k="${k}" data-v="n" class="${v==='n'?'n':''}">✖</button>`}).join(' ')}</div></div>`).join('')}
 <div class="wk"><div><b>3η εργασία</b><div class="mut">Να τη γνωρίζει σε βάθος: μέθοδος, ευρήματα, περιορισμοί, συνδέσεις με βιβλιογραφία</div></div><div></div>
 <div class="st" style="grid-column:1/3">${[['r','Ξαναδιάβασμα'],['a','Εξάσκηση ερωτήσεων εργασίας']].map(([k,l])=>{const v=(S.prog.asg||{})[k]||'';return `<span class="mut">${l}:</span><button data-w="asg" data-k="${k}" data-v="d" class="${v==='d'?'d':''}">✔</button><button data-w="asg" data-k="${k}" data-v="p" class="${v==='p'?'p':''}">½</button><button data-w="asg" data-k="${k}" data-v="n" class="${v==='n'?'n':''}">✖</button>`}).join(' ')}</div></div></div>`;
 const add=()=>{const v=$('#nt').value.trim();if(!v)return;S.todo.push({id:Date.now(),day:today,text:v,done:false});save();rPlan()};
 $('#at').onclick=add;$('#nt').onkeydown=e=>{if(e.key==='Enter')add()};
 document.querySelectorAll('.todo input').forEach(c=>c.onchange=()=>{const t=S.todo.find(x=>x.id==c.dataset.id);t.done=c.checked;save();rPlan()});
 document.querySelectorAll('.todo [data-del]').forEach(b=>b.onclick=()=>{S.todo=S.todo.filter(x=>x.id!=b.dataset.del);save();rPlan()});
 document.querySelectorAll('.todo [data-mv]').forEach(b=>b.onclick=()=>{S.todo.find(x=>x.id==b.dataset.mv).day=today;save();rPlan()});
 document.querySelectorAll('.st button').forEach(b=>b.onclick=()=>{const w='w'+b.dataset.w==='wasg'?'asg':'w'+b.dataset.w;const p=S.prog[w]=S.prog[w]||{};p[b.dataset.k]=p[b.dataset.k]===b.dataset.v?'':b.dataset.v;save();rPlan()})}
function todoHTML(t,old){return `<div class="todo ${t.done?'done':''}"><input type="checkbox" data-id="${t.id}" ${t.done?'checked':''}><span>${esc(t.text)}${old?` <small class="mut">(${fmt(t.day)})</small>`:''}</span>${old?`<button data-mv="${t.id}" title="σήμερα" style="font-size:13px;color:var(--pri)">σήμερα</button>`:''}<button data-del="${t.id}">×</button></div>`}

/* ---------- STATS ---------- */
function rStat(){
 const gen=Q.filter(isGen),rated=Q.filter(q=>S.rate[q.id]),c=k=>Q.filter(q=>S.rate[q.id]===k).length;
 const items=D.weeks.length*ITEMS.length;let done=0,part=0;D.weeks.forEach(w=>ITEMS.forEach(([k])=>{const v=(S.prog['w'+w.n]||{})[k];if(v==='d')done++;if(v==='p')part++}));
 const pct=Math.round((done+part/2)/items*100);
 $('#app').innerHTML=levelCard()+hero('rocket','Πρόοδος','Κυριακή 31/1/2027, 11:00')+`<div class="card"><h2>Ύλη</h2><div class="big">${pct}%</div><div class="bar"><i style="width:${pct}%"></i></div><div class="mut">${done} ολοκληρωμένα, ${part} εν μέρει από ${items} ενότητες</div></div>
 <div class="card"><h2>Ερωτήσεις</h2><div class="row"><div><div class="big">${rated.length}/${Q.length}</div><div class="mut">έχεις αξιολογήσει</div></div>
 <div><div class="big" style="color:var(--ok)">${c('yes')}</div><div class="mut">τις ήξερες</div></div>
 <div><div class="big" style="color:var(--warn)">${c('part')}</div><div class="mut">εν μέρει</div></div>
 <div><div class="big" style="color:var(--acc)">${c('no')}</div><div class="mut">δεν τις ήξερες</div></div></div></div>
 <div class="card"><h2>Ανά εβδομάδα</h2>${D.weeks.map(w=>{const qs=Q.filter(q=>q.week==='w'+w.n);const g=qs.filter(q=>S.rate[q.id]==='yes').length,p=qs.filter(q=>S.rate[q.id]==='part').length;const v=qs.length?Math.round((g+p/2)/qs.length*100):0;
 return `<div style="margin:8px 0"><div class="row"><span>Εβδ. ${w.n} · ${esc(w.t)}</span><span class="mut" style="margin-left:auto">${v}%</span></div><div class="bar"><i style="width:${v}%"></i></div></div>`}).join('')}</div>
 <div class="card"><button class="b alt" id="rs">Μηδενισμός αξιολογήσεων και ιστορικού</button></div>`;
 $('#rs').onclick=()=>{if(confirm('Να σβηστούν οι αξιολογήσεις και το ιστορικό ερωτήσεων; (Η λίστα εργασιών δεν θα επηρεαστεί.)')){S.rate={};S.seen={};S.cb={};save();rStat()}}}

nav();cd();render();setInterval(cd,60000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
