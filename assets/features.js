(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LP=window.LP||{base:'',page:'index.html',mod:'home'},PAGES=window.LP_PAGES||[],root=document.documentElement;
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function dkey(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pageBy(u){for(var i=0;i<PAGES.length;i++)if(PAGES[i].u===u)return PAGES[i];return null}
var MODN={logi:'Logistics Beyond Trucking',home:'Home',book:'Study Book',equip:'Equipment',paper:'Paperwork',fmcsa:'FMCSA Rules',hb:'Mastery Curriculum',tools:'Study tools'};
var typing=function(e){return e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')};

/* ---------- toast ---------- */
var tw=document.createElement('div');tw.id='ls-toasts';tw.setAttribute('role','status');tw.setAttribute('aria-live','polite');document.body.appendChild(tw);
function toast(msg){var t=document.createElement('div');t.className='ls-toast';t.textContent=msg;tw.appendChild(t);setTimeout(function(){t.classList.add('out')},2200);setTimeout(function(){t.remove()},2700)}
window.LPtoast=toast;

/* ---------- activity log, recent pages ---------- */
var act=load('lp-act',{});
function bump(n){var k=dkey();act[k]=(act[k]||0)+(n||1);save('lp-act',act)}
if(LP.mod!=='home'&&LP.mod!=='tools'){bump(1);var rec=load('lp-recent',[]).filter(function(u){return u!==LP.page});rec.unshift(LP.page);save('lp-recent',rec.slice(0,12))}
var doneBtn=$('#ls-done');
if(doneBtn)doneBtn.addEventListener('click',function(){setTimeout(function(){var d=load('lp-done',{});if(d[LP.page]){bump(3);toast('Marked as studied. Nice work!')}else toast('Unmarked')},10)});
function streak(){var a=load('lp-act',{}),d=new Date(),n=0;if(!a[dkey(d)])d.setDate(d.getDate()-1);while(a[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- reading progress bar ---------- */
var rb=$('#ls-rbar');
if(rb){var tick=false;function upd(){var h=document.documentElement.scrollHeight-innerHeight;rb.style.width=(h>0?Math.min(100,scrollY/h*100):0)+'%';tick=false}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd()}

/* ---------- reading time ---------- */
var rt=$('#ls-rt');
if(rt){var wrap=$('.ls-wrap'),txt=wrap?wrap.textContent:'';var words=(txt.match(/\S+/g)||[]).length,min=Math.max(1,Math.round(words/220));
  var parts=$$('[data-paged] > [id]').length;rt.textContent=' · about '+min+' min read'+(parts>2?' · '+parts+' sections':'')}

/* ---------- reading settings ---------- */
var SET=load('lp-set',{fz:1,sans:false,wide:false,gl:true});
function applySet(){root.style.setProperty('--fz',SET.fz);document.body.classList.toggle('ls-sans',!!SET.sans);document.body.classList.toggle('ls-widebody',!!SET.wide)}
applySet();
var setp=document.createElement('div');setp.id='ls-setp';setp.className='ls-pop';setp.hidden=true;setp.setAttribute('role','dialog');setp.setAttribute('aria-label','Reading settings');
setp.innerHTML='<div class="pop-h"><b>Reading settings</b><button class="ls-x" data-close aria-label="Close">&times;</button></div>'+
 '<div class="set-row"><span>Text size</span><div class="seg" id="set-fz">'+[0.9,1,1.1,1.2,1.3].map(function(z){return '<button type="button" data-z="'+z+'">'+Math.round(z*100)+'%</button>'}).join('')+'</div></div>'+
 '<div class="set-row"><span>Body font</span><div class="seg" id="set-font"><button type="button" data-v="0">Serif</button><button type="button" data-v="1">Sans-serif</button></div></div>'+
 '<div class="set-row"><span>Line width</span><div class="seg" id="set-w"><button type="button" data-v="0">Comfortable</button><button type="button" data-v="1">Wide</button></div></div>'+
 '<label class="set-chk"><input type="checkbox" id="set-gl"> Glossary hints on key terms</label>'+
 '<label class="set-chk"><input type="checkbox" id="set-pg"> Read chapters one section at a time</label>'+
 '<label class="set-chk"><input type="checkbox" id="set-dk"> Dark mode</label>'+
 '<p class="small" style="margin:10px 0 0"><a href="'+LP.base+'tools/shortcuts.html">Keyboard shortcuts and all features &rarr;</a></p>';
document.body.appendChild(setp);
function isDark(){return root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches)}
function paintSet(){$$('#set-fz button',setp).forEach(function(b){b.classList.toggle('on',+b.dataset.z===+SET.fz)});
  $$('#set-font button',setp).forEach(function(b){b.classList.toggle('on',(b.dataset.v==='1')===!!SET.sans)});
  $$('#set-w button',setp).forEach(function(b){b.classList.toggle('on',(b.dataset.v==='1')===!!SET.wide)});
  $('#set-gl',setp).checked=SET.gl!==false;$('#set-pg',setp).checked=load('lp-paged',true);$('#set-dk',setp).checked=isDark()}
setp.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close')){closeAll();return}
  if(b.dataset.z){SET.fz=+b.dataset.z}else if(b.closest('#set-font')){SET.sans=b.dataset.v==='1'}else if(b.closest('#set-w')){SET.wide=b.dataset.v==='1'}else return;
  save('lp-set',SET);applySet();paintSet()});
setp.addEventListener('change',function(e){var id=e.target.id;
  if(id==='set-gl'){SET.gl=e.target.checked;save('lp-set',SET);if(SET.gl)glossHints();else $$('.gt').forEach(function(g){g.replaceWith(document.createTextNode(g.textContent))});}
  if(id==='set-pg'){var want=e.target.checked,cur=load('lp-paged',true),mb=$('.ls-partbar [data-act=mode]');if(want!==cur){if(mb)mb.click();else save('lp-paged',want)}}
  if(id==='set-dk'){var tb=$('#ls-theme');if(tb)tb.click()}});
function openSet(){closeAll();paintSet();setp.hidden=false;var f=$('button',setp);if(f)f.focus()}
var sb=$('#ls-set');if(sb)sb.addEventListener('click',function(){setp.hidden?openSet():closeAll()});

/* ---------- bookmarks ---------- */
var bmb=$('#ls-bm');
function bms(){return load('lp-bm',[])}
function paintBm(){if(!bmb)return;var on=bms().some(function(b){return b.u===LP.page});bmb.innerHTML=on?'&#9733; Bookmarked':'&#9734; Bookmark';bmb.classList.toggle('on2',on);bmb.setAttribute('aria-pressed',on)}
function toggleBm(){var list=bms(),i=-1;list.forEach(function(b,k){if(b.u===LP.page)i=k});var p=pageBy(LP.page);
  if(i>-1){list.splice(i,1);toast('Bookmark removed')}else{list.unshift({u:LP.page,t:p?p.t:document.title,ts:Date.now()});toast('Page bookmarked')}save('lp-bm',list);paintBm()}
if(bmb){bmb.addEventListener('click',toggleBm);paintBm()}

/* ---------- notes drawer ---------- */
var nb=$('#ls-notes'),notep=null;
function notes(){return load('lp-notes',{})}
function paintNb(){if(!nb)return;var n=notes()[LP.page];nb.classList.toggle('on2',!!(n&&n.x));nb.innerHTML=(n&&n.x)?'&#9998; Notes &bull;':'&#9998; Notes'}
function openNotes(){closeAll();if(!notep){notep=document.createElement('aside');notep.id='ls-notep';notep.className='ls-drawer';notep.setAttribute('aria-label','My notes');
  var p=pageBy(LP.page);
  notep.innerHTML='<div class="pop-h"><b>My notes</b><button class="ls-x" data-close aria-label="Close">&times;</button></div><p class="small">'+esc(p?p.t:'')+'</p><textarea id="note-x" placeholder="Write your notes for this page. They save automatically in this browser."></textarea><div class="note-f"><span id="note-st" class="small"></span><a href="'+LP.base+'tools/dashboard.html#db-notes">All my notes &rarr;</a></div>';
  document.body.appendChild(notep);
  var ta=$('#note-x',notep),st=$('#note-st',notep),tmo;ta.value=(notes()[LP.page]||{}).x||'';
  ta.addEventListener('input',function(){clearTimeout(tmo);st.textContent='Saving…';tmo=setTimeout(function(){var all=notes();if(ta.value.trim())all[LP.page]={t:p?p.t:document.title,x:ta.value,ts:Date.now()};else delete all[LP.page];save('lp-notes',all);st.textContent='Saved '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});paintNb()},400)});
  notep.addEventListener('click',function(e){if(e.target.closest('[data-close]'))closeAll()})}
  notep.hidden=false;requestAnimationFrame(function(){notep.classList.add('open')});$('#note-x',notep).focus()}
if(nb){nb.addEventListener('click',function(){notep&&!notep.hidden?closeAll():openNotes()});paintNb()}

/* ---------- listen (speech synthesis) ---------- */
var lb=$('#ls-listen'),speaking=false;
if(lb){if(!('speechSynthesis' in window)){lb.hidden=true}else{
  lb.addEventListener('click',toggleSpeak);addEventListener('pagehide',function(){try{speechSynthesis.cancel()}catch(e){}})}}
function speakText(){var art=$('[data-paged]');var el=null;if(art){el=$$(':scope > [id]',art).filter(function(x){return !x.classList.contains('ls-hidden')&&x.matches('.sec,.callout,section,.unit')});
    if(el.length===1)el=el[0];else el=art}else el=$('.ls-wrap');
  var c=el.cloneNode(true);$$('svg,script,style,button,select,.ls-partbar,.ls-partnav,.ls-pagebar,.ls-crumbs,.ls-pn,nav,.anchor,.qopts,figure',c).forEach(function(x){x.remove()});
  return (c.innerText||c.textContent).replace(/\s+/g,' ').trim()}
function toggleSpeak(){try{if(speaking){speechSynthesis.cancel();speaking=false;paintLb();return}
  var t=speakText();if(!t){toast('Nothing to read here');return}
  var chunks=t.match(/[^.!?]{1,220}[.!?]*\s*/g)||[t];speechSynthesis.cancel();
  var voices=speechSynthesis.getVoices().filter(function(v){return /^en(-|_)US/i.test(v.lang)});
  chunks.forEach(function(ch,i){var u=new SpeechSynthesisUtterance(ch);u.lang='en-US';u.rate=1;if(voices[0])u.voice=voices[0];if(i===chunks.length-1)u.onend=function(){speaking=false;paintLb()};speechSynthesis.speak(u)});
  speaking=true;paintLb();toast('Reading aloud. Press L or Stop to end.')}catch(e){toast('Read aloud is not available in this browser')}}
function paintLb(){if(lb){lb.innerHTML=speaking?'&#9632; Stop':'&#9654; Listen';lb.classList.toggle('on2',speaking)}}

/* ---------- command palette ---------- */
var cmd=document.createElement('div');cmd.id='ls-cmd';cmd.hidden=true;cmd.setAttribute('role','dialog');cmd.setAttribute('aria-label','Quick jump');
cmd.innerHTML='<div class="cmd-box"><input id="cmd-q" type="search" placeholder="Jump to a page: type a chapter, rule, form or tool…" autocomplete="off" aria-label="Quick jump"><ul id="cmd-l" role="listbox"></ul><div class="cmd-f"><span><kbd>&uarr;</kbd><kbd>&darr;</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div>';
document.body.appendChild(cmd);
var cq=$('#cmd-q',cmd),cl=$('#cmd-l',cmd),csel=0,citems=[];
function cmdRender(){var v=cq.value.trim().toLowerCase(),words=v.split(/\s+/).filter(Boolean),out;
  if(!words.length){var rec=load('lp-recent',[]).map(pageBy).filter(Boolean);var keys=['tools/dashboard.html','paths.html','book/app-g.html','book/app-h.html','tools/flashcards.html','tools/drill.html','paperwork/sample-documents.html'].map(pageBy).filter(Boolean);
    out=rec.slice(0,5).map(function(p){return{p:p,tag:'Recent'}}).concat(keys.filter(function(k){return rec.indexOf(k)<0}).map(function(p){return{p:p,tag:'Popular'}}))}
  else{out=[];PAGES.forEach(function(p){var t=(p.t+' '+(MODN[p.m]||'')+' '+p.u).toLowerCase();if(!words.every(function(w){return t.indexOf(w)>-1}))return;var tl=p.t.toLowerCase(),sc=tl.indexOf(words[0])===0?3:(tl.indexOf(words[0])>-1?2:1);out.push({p:p,s:sc})});
    out.sort(function(a,b){return b.s-a.s||a.p.t.length-b.p.t.length})}
  citems=out.slice(0,12);csel=0;
  cl.innerHTML=citems.length?citems.map(function(o,i){return '<li role="option" data-i="'+i+'" class="'+(i===0?'on':'')+'"><span class="cm">'+esc(o.tag||MODN[o.p.m]||'')+'</span><span class="ct">'+esc(o.p.t)+'</span></li>'}).join(''):'<li class="none">No page matches. Press Enter to search the full text instead.</li>'}
function cmdGo(i){var o=citems[i];if(o){location.href=LP.base+o.p.u}else if(cq.value.trim()){var q=$('#ls-q');closeAll();if(q){q.value=cq.value;q.focus();q.dispatchEvent(new Event('input'))}}}
function openCmd(){closeAll();cmd.hidden=false;cq.value='';cmdRender();cq.focus()}
cq.addEventListener('input',cmdRender);
cq.addEventListener('keydown',function(e){var lis=$$('li[data-i]',cl);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!lis.length)return;csel=(csel+(e.key==='ArrowDown'?1:-1)+lis.length)%lis.length;lis.forEach(function(l,k){l.classList.toggle('on',k===csel)});lis[csel].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){e.preventDefault();cmdGo(csel)}});
cl.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li)cmdGo(+li.dataset.i)});
cmd.addEventListener('click',function(e){if(e.target===cmd)closeAll()});
var cb=$('#ls-cmdbtn');if(cb)cb.addEventListener('click',openCmd);

/* ---------- shortcut overlay ---------- */
var help=document.createElement('div');help.id='ls-help';help.className='ls-pop wide';help.hidden=true;help.setAttribute('role','dialog');help.setAttribute('aria-label','Keyboard shortcuts');
help.innerHTML='<div class="pop-h"><b>Keyboard shortcuts</b><button class="ls-x" data-close aria-label="Close">&times;</button></div><dl class="keys">'+
 [['Ctrl/⌘ + K','Quick jump to any page'],['/','Search everything'],['← →','Previous / next section'],['[ ]','Previous / next page'],['B','Bookmark page'],['N','My notes'],['M','Mark as studied'],['L','Read aloud'],['D','Dark mode'],['?','This help'],['Esc','Close panels']].map(function(k){return '<dt><kbd>'+esc(k[0])+'</kbd></dt><dd>'+esc(k[1])+'</dd>'}).join('')+'</dl>';
document.body.appendChild(help);help.addEventListener('click',function(e){if(e.target.closest('[data-close]'))closeAll()});

function closeAll(){cmd.hidden=true;setp.hidden=true;help.hidden=true;if(notep){notep.classList.remove('open');notep.hidden=true}hideTip()}
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();cmd.hidden?openCmd():closeAll();return}
  if(e.key==='Escape'){closeAll();return}
  if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
  var k=e.key;
  if(k==='?'){e.preventDefault();closeAll();help.hidden=false}
  else if(k==='b'||k==='B'){if(bmb){e.preventDefault();toggleBm()}}
  else if(k==='n'||k==='N'){if(nb){e.preventDefault();openNotes()}}
  else if(k==='m'||k==='M'){if(doneBtn){e.preventDefault();doneBtn.click()}}
  else if(k==='l'||k==='L'){if(lb&&!lb.hidden){e.preventDefault();toggleSpeak()}}
  else if(k==='d'||k==='D'){var tb=$('#ls-theme');if(tb){e.preventDefault();tb.click()}}
  else if(k==='['){var pv=$('.ls-pn .pv');if(pv)location.href=pv.href}
  else if(k===']'){var nx=$('.ls-pn .nx');if(nx)location.href=nx.href}
});
document.addEventListener('click',function(e){if(!setp.hidden&&!e.target.closest('#ls-setp,#ls-set'))setp.hidden=true});

/* ---------- copy section links ---------- */
function copyLink(id){var url=location.href.split('#')[0]+'#'+id;
  try{navigator.clipboard.writeText(url).then(function(){toast('Section link copied')},function(){history.replaceState(null,'','#'+id);toast('Link is now in the address bar')})}catch(e){history.replaceState(null,'','#'+id);toast('Link is now in the address bar')}}
$$('.anchor').forEach(function(a){a.title='Copy link to this section';a.addEventListener('click',function(e){e.preventDefault();copyLink(a.getAttribute('href').slice(1))})});
$$('article.unit[id] > h3, article.rule[id] h3, section.ref[id] > h2').forEach(function(h){var host=h.closest('[id]');if(!host||$('.ls-cl',h))return;var b=document.createElement('button');b.type='button';b.className='ls-cl';b.title='Copy link';b.setAttribute('aria-label','Copy link to '+h.textContent.trim());b.innerHTML='&#128279;';b.addEventListener('click',function(){copyLink(host.id)});h.appendChild(b)});

/* ---------- glossary hints ---------- */
var tip=document.createElement('div');tip.id='ls-tip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);
function hideTip(){tip.hidden=true}
function showTip(el){var r=el.getBoundingClientRect();tip.innerHTML='<b>'+esc(el.dataset.t)+'</b>'+esc(el.dataset.d)+'<a href="'+LP.base+esc(el.dataset.u)+'">Glossary &rarr;</a>';tip.hidden=false;
  var tw2=tip.offsetWidth,x=Math.max(8,Math.min(innerWidth-tw2-8,r.left+r.width/2-tw2/2)),y=r.bottom+8;if(y+tip.offsetHeight>innerHeight-8)y=r.top-tip.offsetHeight-8;tip.style.left=x+'px';tip.style.top=y+'px'}
document.addEventListener('mouseover',function(e){var g=e.target.closest&&e.target.closest('.gt');if(g)showTip(g);else if(!e.target.closest('#ls-tip'))hideTip()});
document.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('gt'))showTip(e.target)});
document.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('.gt');if(g){e.preventDefault();showTip(g)}else if(!e.target.closest('#ls-tip'))hideTip()});
addEventListener('scroll',hideTip,{passive:true});
function glossHints(){
  if(LP.mod==='home'||LP.mod==='tools'||/app-a|glossary|gloss\.html/.test(LP.page))return;
  function run(){var G=window.LP_GLOSS||[];if(!G.length)return;var map={},acr=[],multi=[];
    G.forEach(function(g){g.t.split(/\s*\/\s*/).forEach(function(k){k=k.replace(/\s*\(.*?\)\s*/g,' ').trim();if(!k)return;
      if(/^[A-Z][A-Z0-9&-]{1,7}$/.test(k)){if(!map[k]){map[k]=g;acr.push(k)}}else if(/\s/.test(k)&&k.length>=6){var lk=k.toLowerCase();if(!map[lk]){map[lk]=g;multi.push(k)}}})});
    function rx(list,fl){if(!list.length)return null;list.sort(function(a,b){return b.length-a.length});return new RegExp('\\b('+list.map(function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')\\b',fl)}
    var ra=rx(acr,''),rm=rx(multi,'i');var seenBy=new Map();
    var scope=$('.ls-wrap');if(!scope)return;
    var walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentElement;if(!p||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
      if(p.closest('h1,h2,h3,h4,a,button,select,option,label,script,style,svg,kbd,code,pre,th,.ls-partbar,.ls-pagebar,.ls-crumbs,.ls-pn,.chips,.gt,.cite,.roles,dt,.doc,figure,.qopts,.calc'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});
    var nodes=[],n;while((n=walker.nextNode()))nodes.push(n);
    var budget=60;
    nodes.forEach(function(node){if(budget<=0)return;var part=node.parentElement.closest('[data-paged] > [id]')||scope;var seen=seenBy.get(part);if(!seen){seen={};seenBy.set(part,seen)}
      var text=node.nodeValue,hits=[];[ra,rm].forEach(function(r){if(!r)return;r.lastIndex=0;var m,re=new RegExp(r.source,r.flags+'g');while((m=re.exec(text))){var key=map[m[1]]?m[1]:m[1].toLowerCase();if(!map[key]||seen[key])continue;hits.push({i:m.index,l:m[1].length,k:key});seen[key]=1}});
      if(!hits.length)return;hits.sort(function(a,b){return a.i-b.i});var frag=document.createDocumentFragment(),pos=0;
      hits.forEach(function(h){if(h.i<pos)return;frag.appendChild(document.createTextNode(text.slice(pos,h.i)));var g=map[h.k],s=document.createElement('span');s.className='gt';s.tabIndex=0;s.textContent=text.substr(h.i,h.l);s.dataset.t=g.t;s.dataset.d=g.d;s.dataset.u=g.u;frag.appendChild(s);pos=h.i+h.l;budget--});
      frag.appendChild(document.createTextNode(text.slice(pos)));node.parentNode.replaceChild(frag,node)})}
  if(window.LP_GLOSS)run();else{var sc=document.createElement('script');sc.src=LP.base+'assets/glossary.js';sc.onload=run;document.head.appendChild(sc)}}
if(SET.gl!==false)(window.requestIdleCallback||setTimeout)(glossHints);

/* ---------- animated counters (home) ---------- */
var figs=$$('.figs b');
if(figs.length&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  var cio=new IntersectionObserver(function(en){en.forEach(function(x){if(!x.isIntersecting)return;cio.unobserve(x.target);var el=x.target,to=parseInt(el.textContent,10),t0=null;if(!(to>0))return;
    function f(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/900);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)})});
  figs.forEach(function(f){cio.observe(f)})}

/* ---------- home mini-dashboard ---------- */
var hd=$('#ls-homedash');
if(hd){var d=load('lp-done',{}),tot=PAGES.filter(function(p){return p.s}).length,dn=PAGES.filter(function(p){return p.s&&d[p.u]}).length,st=streak(),bm=load('lp-bm',[]),rc=load('lp-recent',[]).map(pageBy).filter(Boolean).slice(0,3);
  hd.className='hd';hd.innerHTML='<a class="hd-c" href="tools/dashboard.html"><span class="hd-k">'+st+'</span><span>day study streak</span></a>'+
   '<a class="hd-c" href="tools/dashboard.html"><span class="hd-k">'+dn+'<small>/'+tot+'</small></span><span>pages studied</span></a>'+
   '<a class="hd-c" href="tools/dashboard.html#db-bm"><span class="hd-k">'+bm.length+'</span><span>bookmarks</span></a>'+
   '<a class="hd-c hd-cta" href="tools/drill.html#daily"><span class="hd-k">5</span><span>Daily 5 questions &rarr;</span></a>'+
   (rc.length?'<div class="hd-rec"><b>Recently viewed</b>'+rc.map(function(p){return '<a href="'+esc(p.u)+'">'+esc(p.t)+'</a>'}).join('')+'</div>':'')}

/* ================= DASHBOARD ================= */
if($('#db-kpis')){
  var D=load('lp-done',{}),A=load('lp-act',{}),EX=load('lp-exams',[]),DR=load('lp-drill',{}),CK=load('lp-checks',{}),NT=load('lp-notes',{}),BM=load('lp-bm',[]);
  var studi=PAGES.filter(function(p){return p.s}),dn=studi.filter(function(p){return D[p.u]}).length,days=Object.keys(A).length;
  var dq=0,dt=0;Object.keys(DR).forEach(function(c){dq+=DR[c][0];dt+=DR[c][1]});
  $('#db-kpis').innerHTML=[[streak(),'day streak'],[dn+' / '+studi.length,'pages studied'],[days,'days active'],[Object.keys(CK).length,'checklist ticks'],[dt?Math.round(dq/dt*100)+'%':'–','drill accuracy'],[EX.length?EX[EX.length-1].s+'/'+EX[EX.length-1].n:'–','last exam']].map(function(k){return '<div><b>'+esc(k[0])+'</b><span>'+esc(k[1])+'</span></div>'}).join('');
  var mods=[['book','Study Book','../book/index.html'],['equip','Equipment','../equipment/index.html'],['paper','Paperwork','../paperwork/index.html'],['logi','Logistics','../logistics/index.html'],['fmcsa','FMCSA Rules','../fmcsa/index.html'],['hb','Curriculum','../handbook/index.html']];
  $('#db-rings').innerHTML=mods.map(function(m){var ps=studi.filter(function(p){return p.m===m[0]}),n=ps.filter(function(p){return D[p.u]}).length,pct=ps.length?n/ps.length:0,C=2*Math.PI*34;
    return '<a class="ring" href="'+m[2]+'"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" class="rt"/>'+(pct>0?'<circle cx="42" cy="42" r="34" class="rv" stroke-dasharray="'+(C*pct).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 42 42)"/>':'')+'<text x="42" y="47" text-anchor="middle">'+Math.round(pct*100)+'%</text></svg><b>'+m[1]+'</b><span>'+n+' of '+ps.length+'</span></a>'}).join('');
  var heat='',today=new Date(),start=new Date(today);start.setDate(start.getDate()-(7*16-1)-start.getDay());
  for(var w=0;w<17;w++){heat+='<div class="hw">';for(var dd=0;dd<7;dd++){var x=new Date(start);x.setDate(start.getDate()+w*7+dd);if(x>today){heat+='<i class="lx"></i>';continue}var c=A[dkey(x)]||0,l=c===0?0:c<3?1:c<6?2:c<10?3:4;heat+='<i class="l'+l+'" title="'+dkey(x)+': '+c+' activities"></i>'}heat+='</div>'}
  $('#db-heat').innerHTML=heat;
  var rec=load('lp-recent',[]).map(pageBy).filter(Boolean).slice(0,8);
  $('#db-recent').innerHTML=rec.length?rec.map(function(p){return '<li><a href="../'+esc(p.u)+'">'+esc(p.t)+'</a><small>'+esc(MODN[p.m])+(D[p.u]?' · studied':'')+'</small></li>'}).join(''):'<li class="empty">Pages you open will appear here.</li>';
  function paintBmList(){var bl=load('lp-bm',[]);$('#db-bm').innerHTML=bl.length?bl.map(function(b,i){return '<li><a href="../'+esc(b.u)+'">'+esc(b.t)+'</a><button class="ls-x" data-rm="'+i+'" aria-label="Remove bookmark">&times;</button></li>'}).join(''):'<li class="empty">Press B or the Bookmark button on any page.</li>'}
  paintBmList();$('#db-bm').addEventListener('click',function(e){var b=e.target.closest('[data-rm]');if(!b)return;var bl=load('lp-bm',[]);bl.splice(+b.dataset.rm,1);save('lp-bm',bl);paintBmList()});
  var nk=Object.keys(NT).sort(function(a,b){return NT[b].ts-NT[a].ts});
  $('#db-notes').innerHTML=nk.length?'<button class="ls-btn sm" id="db-copynotes" type="button">Copy all notes</button><ol class="db-list">'+nk.map(function(u){return '<li><a href="../'+esc(u)+'">'+esc(NT[u].t)+'</a><small>'+esc(NT[u].x.slice(0,160))+(NT[u].x.length>160?'…':'')+'</small></li>'}).join('')+'</ol>':'<p class="empty">Press N or the Notes button on any page to write notes.</p>';
  var cn=$('#db-copynotes');if(cn)cn.addEventListener('click',function(){var t=nk.map(function(u){return '## '+NT[u].t+'\n'+NT[u].x}).join('\n\n');try{navigator.clipboard.writeText(t).then(function(){toast('All notes copied')},function(){toast('Copy blocked by the browser')})}catch(e){toast('Copy blocked by the browser')}});
  var eh='';if(EX.length)eh+='<p><b>Final exam history</b></p><ol class="db-list">'+EX.slice().reverse().map(function(x){var p=Math.round(x.s/x.n*100);return '<li><span>'+esc(x.d)+'</span><small>'+x.s+' / '+x.n+' ('+p+'%) '+(p>=80?'pass':'below 80%')+'</small></li>'}).join('')+'</ol>';
  eh+='<p><a class="ls-btn sm" href="../book/app-h.html">Take the final exam</a> <a class="ls-btn sm" href="drill.html">Quick drill</a></p>';$('#db-exams').innerHTML=eh;
  var order=studi.filter(function(p){return !D[p.u]}),lastm=(pageBy(load('lp-recent',[])[0]||'')||{}).m,pref=order.filter(function(p){return p.m===lastm}).concat(order.filter(function(p){return p.m!==lastm})).slice(0,6);
  $('#db-next').innerHTML=pref.length?pref.map(function(p){return '<a class="c2" href="../'+esc(p.u)+'"><span class="n">'+esc(MODN[p.m])+'</span><b>'+esc(p.t)+'</b></a>'}).join(''):'<p>Everything is marked as studied. Outstanding!</p>';
  var code=$('#db-code'),msg=$('#db-msg');
  $('#db-export').addEventListener('click',function(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('lp-')===0)o[k]=localStorage.getItem(k)}}catch(e){}code.value=btoa(unescape(encodeURIComponent(JSON.stringify(o))));msg.textContent='Backup code created. Copy it somewhere safe.'});
  $('#db-copy').addEventListener('click',function(){if(!code.value){msg.textContent='Create a backup code first.';return}try{navigator.clipboard.writeText(code.value).then(function(){toast('Backup code copied')},function(){code.select();msg.textContent='Select the code and copy it manually.'})}catch(e){code.select()}});
  $('#db-import').addEventListener('click',function(){try{var o=JSON.parse(decodeURIComponent(escape(atob(code.value.trim()))));Object.keys(o).forEach(function(k){if(k.indexOf('lp-')===0)localStorage.setItem(k,o[k])});msg.textContent='Progress restored. Reloading…';setTimeout(function(){location.reload()},700)}catch(e){msg.textContent='That code is not valid. Paste the whole backup code.'}});
  var rs=$('#db-reset'),armed=false;rs.addEventListener('click',function(){if(!armed){armed=true;rs.textContent='Click again to erase everything';setTimeout(function(){armed=false;rs.textContent='Reset all progress'},4000);return}
    try{Object.keys(localStorage).filter(function(k){return k.indexOf('lp-')===0&&k!=='lp-theme'}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}location.reload()});
}

/* ================= FLASHCARDS ================= */
if($('#fc-card')){
  var G=(window.LP_GLOSS||[]).slice(),FC=load('lp-fc',{}),deck=[],fi=0,flipped=false,card=$('#fc-card');
  function build(){var v=$('#fc-deck').value;deck=G.filter(function(g){return v==='all'?true:v==='learning'?FC[g.t]==='l':g.s===v});fi=0;show()}
  function show(){flipped=false;card.classList.remove('flip');if(!deck.length){$('.fc-front',card).innerHTML='<span class="fc-term">No cards in this deck yet</span>';$('.fc-back',card).textContent='';$('#fc-pos').textContent='';stats();return}
    var g=deck[fi],rev=$('#fc-rev').checked,front=rev?'<span class="fc-def">'+esc(g.d)+'</span>':'<span class="fc-term">'+esc(g.t)+'</span>',back=rev?'<span class="fc-term">'+esc(g.t)+'</span>':'<span class="fc-def">'+esc(g.d)+'</span>';
    $('.fc-front',card).innerHTML='<span class="fc-src">'+esc(g.s)+(FC[g.t]==='k'?' · known':FC[g.t]==='l'?' · learning':'')+'</span>'+front+'<span class="fc-hint">Click or press Space to flip</span>';
    $('.fc-back',card).innerHTML='<span class="fc-src">'+esc(g.s)+'</span>'+back+'<a class="fc-link" href="../'+esc(g.u)+'">Open glossary</a>';
    $('#fc-pos').textContent=(fi+1)+' of '+deck.length;stats()}
  function stats(){var k=0,l=0;Object.keys(FC).forEach(function(t){if(FC[t]==='k')k++;else l++});$('#fc-stats').innerHTML='<div class="ls-meter"><i style="width:'+(G.length?k/G.length*100:0)+'%"></i></div><small>'+k+' of '+G.length+' terms known · '+l+' still learning</small>'}
  function mv(d){if(!deck.length)return;fi=(fi+d+deck.length)%deck.length;show()}
  function mark(v){if(!deck.length)return;FC[deck[fi].t]=v;save('lp-fc',FC);bump(1);if($('#fc-deck').value==='learning'&&v==='k'){deck.splice(fi,1);if(fi>=deck.length)fi=0;show()}else mv(1)}
  card.addEventListener('click',function(e){if(e.target.closest('a'))return;flipped=!flipped;card.classList.toggle('flip',flipped)});
  $('#fc-prev').addEventListener('click',function(){mv(-1)});$('#fc-next').addEventListener('click',function(){mv(1)});
  $('#fc-know').addEventListener('click',function(){mark('k')});$('#fc-learn').addEventListener('click',function(){mark('l')});
  $('#fc-shuffle').addEventListener('click',function(){for(var i=deck.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=deck[i];deck[i]=deck[j];deck[j]=t}fi=0;show();toast('Deck shuffled')});
  $('#fc-deck').addEventListener('change',build);$('#fc-rev').addEventListener('change',show);
  document.addEventListener('keydown',function(e){if(typing(e))return;if(e.key===' '){e.preventDefault();card.click()}else if(e.key==='ArrowRight')mv(1);else if(e.key==='ArrowLeft')mv(-1)});
  build();
}

/* ================= QUICK DRILL ================= */
if($('#dr-box')){
  var QB=window.QBANK||[],DRS=load('lp-drill',{}),box=$('#dr-box'),qs=[],qi=0,right=0,answered=false;
  var chs={};QB.forEach(function(q){chs[q.c]=1});$('#dr-ch').innerHTML=Object.keys(chs).map(Number).sort(function(a,b){return a-b}).map(function(c){var p=pageBy('book/ch-'+pad(c)+'.html');return '<option value="'+c+'">'+c+'. '+esc(p?p.t:'Chapter '+c)+'</option>'}).join('');
  $('#dr-mode').addEventListener('change',function(){$('#dr-chwrap').hidden=this.value!=='chapter'});
  function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function shuffled(a,r){a=a.slice();r=r||Math.random;for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function start(){var m=$('#dr-mode').value;
    if(m==='daily')qs=shuffled(QB,rng(+dkey().replace(/-/g,''))).slice(0,5);
    else if(m==='chapter')qs=shuffled(QB.filter(function(q){return q.c===+$('#dr-ch').value}));
    else if(m==='weak'){var weak=Object.keys(DRS).filter(function(c){return DRS[c][1]>=1&&DRS[c][0]/DRS[c][1]<0.8}).map(Number);qs=shuffled(QB.filter(function(q){return weak.indexOf(q.c)>-1})).slice(0,10);if(!qs.length){box.innerHTML='<p>No weak chapters yet. Try Daily 5 or Random 10 first; chapters under 80% accuracy will appear here.</p>';return}}
    else qs=shuffled(QB).slice(0,10);
    qi=0;right=0;ask()}
  function ask(){answered=false;var q=qs[qi],ord=shuffled(q.o.map(function(_,i){return i}));
    box.innerHTML='<div class="dr-top"><span>Question '+(qi+1)+' of '+qs.length+'</span><span>Chapter '+q.c+'</span></div><div class="ls-meter"><i style="width:'+(qi/qs.length*100)+'%"></i></div><p class="dr-q">'+esc(q.q)+'</p><div class="dr-opts">'+ord.map(function(i,k){return '<button type="button" data-i="'+i+'"><kbd>'+(k+1)+'</kbd> '+esc(q.o[i])+'</button>'}).join('')+'</div><div class="dr-exp" hidden></div>'}
  function answer(i){if(answered)return;answered=true;var q=qs[qi],ok=i===q.a;if(ok)right++;DRS[q.c]=DRS[q.c]||[0,0];DRS[q.c][1]++;if(ok)DRS[q.c][0]++;save('lp-drill',DRS);bump(1);
    $$('.dr-opts button',box).forEach(function(b){var bi=+b.dataset.i;if(bi===q.a)b.classList.add('right');else if(bi===i)b.classList.add('wrong');b.disabled=true});
    var e=$('.dr-exp',box);e.hidden=false;e.innerHTML='<b class="'+(ok?'ok':'bad')+'">'+(ok?'Correct.':'Not quite.')+'</b> '+esc(q.e)+' <a href="../book/ch-'+pad(q.c)+'.html">Review Chapter '+q.c+'</a><div style="margin-top:10px"><button class="ls-btn solid" id="dr-next" type="button">'+(qi<qs.length-1?'Next question &rarr;':'See my score')+'</button></div>';
    $('#dr-next').focus();paintStats()}
  function next(){qi++;if(qi<qs.length)ask();else{var p=Math.round(right/qs.length*100);box.innerHTML='<div class="dr-done"><b>'+right+' / '+qs.length+'</b><span>'+p+'% correct</span><p>'+(p>=80?'Professional standard met. Keep the streak going.':'Review the linked chapters, then try My weak chapters.')+'</p><button class="ls-btn solid" id="dr-again" type="button">Another round</button></div>';$('#dr-again').addEventListener('click',start);if(p===100)toast('Perfect score!')}}
  box.addEventListener('click',function(e){var b=e.target.closest('.dr-opts button');if(b)answer(+b.dataset.i);if(e.target.id==='dr-next')next()});
  document.addEventListener('keydown',function(e){if(typing(e)||!qs.length)return;if(/^[1-4]$/.test(e.key)&&!answered){var bs=$$('.dr-opts button',box);if(bs[+e.key-1])bs[+e.key-1].click()}else if(e.key==='Enter'&&answered){var n=$('#dr-next');if(n){e.preventDefault();n.click()}}});
  $('#dr-start').addEventListener('click',start);
  function paintStats(){var ks=Object.keys(DRS).map(Number).sort(function(a,b){return a-b});$('#dr-stats').innerHTML=ks.length?ks.map(function(c){var r=DRS[c],p=Math.round(r[0]/r[1]*100);return '<a href="../book/ch-'+pad(c)+'.html" class="dr-bar" title="'+r[0]+' of '+r[1]+' correct"><span>Ch. '+c+'</span><span class="ls-meter"><i style="width:'+p+'%;background:'+(p>=80?'var(--accent)':'#b42318')+'"></i></span><span>'+p+'%</span></a>'}).join(''):'<p class="small">Answer a few questions to see your accuracy by chapter.</p>'}
  paintStats();if(location.hash==='#daily'){$('#dr-mode').value='daily';start()}
}
})();

/* ===== Rules on every page, regulations library, rule of the day, HOS simulator, motion effects ===== */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LP=window.LP||{base:''},RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m){if(window.LPtoast)window.LPtoast(m)}
function typing(e){return e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')}

/* ---------------- rules cited on this page / in each section ---------------- */
var cj=document.getElementById('ls-cites'),C=null;try{C=cj?JSON.parse(cj.textContent):null}catch(e){C=null}
var BYK={};if(C)C.all.forEach(function(r){BYK[r.k]=r});
function ruleLi(r){return '<li><a class="rp-c" href="'+esc(r.u)+'" target="_blank" rel="noopener noreferrer">'+esc(r.c)+'</a><span class="rp-h">'+esc(r.h)+'</span><a class="rp-l" href="'+LP.base+'fmcsa/regulations.html#'+esc(r.a)+'">In library</a></li>'}
if(C&&C.parts){Object.keys(C.parts).forEach(function(id){var el=document.getElementById(id);if(!el)return;var ks=C.parts[id].filter(function(k){return BYK[k]});if(!ks.length)return;
  var d=document.createElement('div');d.className='ls-secrules';
  d.innerHTML='<span class="sr-l">&sect; Rules in this section</span>'+ks.slice(0,8).map(function(k){var r=BYK[k];return '<a href="'+esc(r.u)+'" target="_blank" rel="noopener noreferrer" title="'+esc(r.h)+'">'+esc(r.c.replace(/^(\d+) CFR /,'$1 CFR '))+'</a>'}).join('')+(ks.length>8?'<button type="button" class="sr-more">+'+(ks.length-8)+' more</button>':'');
  var h=$('h3',el)||$('.ctitle',el);if(h&&h.parentNode===el)h.insertAdjacentElement('afterend',d);else el.insertBefore(d,el.firstChild);
  var mb=$('.sr-more',d);if(mb)mb.addEventListener('click',openRules)})}
var rp=null,rb=$('#ls-rules');
function curPart(){var art=$('[data-paged]');if(!art)return null;var v=$$(':scope > [id]',art).filter(function(x){return !x.classList.contains('ls-hidden')&&C.parts[x.id]});return v.length===1?v[0]:null}
function openRules(){if(!C)return;if(!rp){rp=document.createElement('aside');rp.id='ls-rulep';rp.className='ls-drawer';rp.setAttribute('aria-label','Federal rules on this page');document.body.appendChild(rp);
    rp.addEventListener('click',function(e){if(e.target.closest('[data-close]'))closeRules()})}
  var cp=curPart(),h='<div class="pop-h"><b>&sect; Federal rules on this page</b><button class="ls-x" data-close aria-label="Close">&times;</button></div><div class="rp-body">';
  if(cp){var lab=(($('h3',cp)||{}).textContent||'').replace(/^#/,'').trim();h+='<h4>In this section'+(lab?': '+esc(lab):'')+'</h4><ul class="rp-list">'+C.parts[cp.id].filter(function(k){return BYK[k]}).map(function(k){return ruleLi(BYK[k])}).join('')+'</ul>'}
  h+='<h4>All '+C.all.length+' rules cited on this page</h4><ul class="rp-list">'+C.all.map(ruleLi).join('')+'</ul><p class="small">Links open the official text on eCFR. <a href="'+LP.base+'fmcsa/regulations.html">Browse every section in the regulations library &rarr;</a></p></div>';
  rp.innerHTML=h;rp.hidden=false;requestAnimationFrame(function(){rp.classList.add('open')})}
function closeRules(){if(rp){rp.classList.remove('open');setTimeout(function(){if(rp&&!rp.classList.contains('open'))rp.hidden=true},250)}}
if(rb)rb.addEventListener('click',function(){rp&&rp.classList.contains('open')?closeRules():openRules()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeRules();if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;if((e.key==='r'||e.key==='R')&&rb){e.preventDefault();rp&&rp.classList.contains('open')?closeRules():openRules()}});

/* ---------------- regulations library ---------------- */
var rq=$('#rl-q');
if(rq){var parts=$$('.rl-part'),cat='',taught=false,cnt=$('#rl-count');
  function apply(){var v=rq.value.trim().toLowerCase(),shown=0;
    parts.forEach(function(p){var okc=!cat||p.getAttribute('data-cat')===cat,any=0,head=p.querySelector('summary').textContent.toLowerCase();
      $$('.rl-secs li',p).forEach(function(li){var ok=okc&&(!taught||li.hasAttribute('data-t'))&&(!v||li.textContent.toLowerCase().indexOf(v)>-1||head.indexOf(v)>-1);li.style.display=ok?'':'none';if(ok)any++});
      $$('.rl-sub',p).forEach(function(h){var ul=h.nextElementSibling,vis=ul&&$$('li',ul).some(function(l){return l.style.display!=='none'});h.style.display=vis?'':'none'});
      p.style.display=any?'':'none';if(v&&any)p.open=true;shown+=any});
    cnt.textContent=shown+' sections shown'}
  var t;rq.addEventListener('input',function(){clearTimeout(t);t=setTimeout(apply,120)});
  $$('.rl-cats button').forEach(function(b){b.addEventListener('click',function(){$$('.rl-cats button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');cat=b.getAttribute('data-cat');apply()})});
  var ex=$('#rl-expand');ex.addEventListener('click',function(){var open=ex.textContent.indexOf('Expand')===0;parts.forEach(function(p){if(p.style.display!=='none')p.open=open});ex.textContent=open?'Collapse all':'Expand all'});
  var tb=$('#rl-taught');tb.addEventListener('click',function(){taught=!taught;tb.classList.toggle('on2',taught);apply()});
  function hashOpen(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return;var el=document.getElementById(h);if(!el)return;var d=el.closest('details');if(d)d.open=true;setTimeout(function(){el.scrollIntoView({block:'center'});el.classList.add('rl-hit');setTimeout(function(){el.classList.remove('rl-hit')},2400)},60)}
  addEventListener('hashchange',hashOpen);apply();hashOpen()}

/* ---------------- rule of the day ---------------- */
var ro=$('#ls-rotd'),RL=window.LP_RULES||[];
if(ro&&RL.length){var d=new Date(),day=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5),i=day%RL.length;
  function paint(anim){var r=RL[i];ro.className='rotd'+(anim?' flipin':'');
    ro.innerHTML='<div class="rotd-h"><span>FMCSA rule of the day</span>'+(r.new?'<span class="b26">2025-26 change</span>':'')+'</div><h3>'+esc(r.t)+'</h3><div class="rotd-c">'+esc(r.c)+' &middot; '+esc(r.cat)+'</div><p>'+esc(r.x)+'</p>'+(r.k?'<p class="rotd-k"><b>Key numbers:</b> '+esc(r.k)+'</p>':'')+(r.tip?'<p class="rotd-t"><b>Pro tip:</b> '+esc(r.tip)+'</p>':'')+
      '<div class="rotd-a"><a class="ls-btn solid sm" href="'+esc(r.u)+'#'+esc(r.id)+'">Open the rule card</a><button class="ls-btn sm" type="button" id="rotd-n">Show another rule</button><a class="ls-btn sm" href="tools/flashcards.html">Practise all 77 rules</a></div>';
    $('#rotd-n').addEventListener('click',function(){i=Math.floor(Math.random()*RL.length);paint(true)})}
  paint(false)}

/* ---------------- HOS simulator ---------------- */
var hg=$('#h-gauges');
if(hg){var IN={drv:$('#h-drv'),win:$('#h-win'),brk:$('#h-brk'),cyc:$('#h-cyc')},typ=$('#h-type'),now=$('#h-now'),run=null;
  var G=[['drv','11-hour driving','Driving left',11],['win','14-hour window','Window left',14],['brk','8-hour break clock','Until 30-min break',8],['cyc','Cycle','Cycle left',70]];
  hg.innerHTML=G.map(function(g){return '<div class="gauge" id="g-'+g[0]+'"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="gt0"/><circle cx="60" cy="60" r="50" class="gv" transform="rotate(-90 60 60)"/></svg><div class="gnum"><b></b><span>'+g[2]+'</span></div><div class="gl">'+g[1]+'</div></div>'}).join('');
  function hm(h){h=Math.max(0,h);var H=Math.floor(h+1e-9),M=Math.round((h-H)*60);if(M===60){H++;M=0}return H+'h '+(M<10?'0':'')+M+'m'}
  function clock(add){var p=(now.value||'08:00').split(':'),m=(+p[0]*60+ +p[1]+Math.round(add*60))%1440;if(m<0)m+=1440;var H=Math.floor(m/60),M=m%60,ap=H<12?'AM':'PM',h12=H%12||12;return h12+':'+(M<10?'0':'')+M+' '+ap}
  function vals(){var cmax=+typ.value;IN.cyc.max=cmax;if(+IN.cyc.value>cmax)IN.cyc.value=cmax;return{drv:+IN.drv.value,win:+IN.win.value,brk:+IN.brk.value,cyc:+IN.cyc.value,cmax:cmax}}
  function paint(){var v=vals(),C2=2*Math.PI*50,lim={drv:11,win:14,brk:8,cyc:v.cmax},rem={drv:11-v.drv,win:14-v.win,brk:8-v.brk,cyc:v.cmax-v.cyc};
    $('#o-drv').textContent=hm(v.drv);$('#o-win').textContent=hm(v.win);$('#o-brk').textContent=hm(v.brk);$('#o-cyc').textContent=hm(v.cyc);
    G.forEach(function(g){var k=g[0],r=Math.max(0,rem[k]),f=r/lim[k],el=$('#g-'+k),c=$('.gv',el);c.setAttribute('stroke-dasharray',(C2*f).toFixed(1)+' '+C2.toFixed(1));
      el.classList.toggle('warn',f<=0.25&&r>0);el.classList.toggle('stop',r<=0);$('.gnum b',el).textContent=hm(r)});
    var canDrive=Math.max(0,Math.min(rem.drv,rem.win,rem.cyc)),stopBy=[['the 11-hour driving limit',rem.drv],['the 14-hour window',rem.win],['the '+v.cmax+'-hour cycle',rem.cyc]].sort(function(a,b){return a[1]-b[1]})[0];
    var ve=$('#h-verdict');
    if(canDrive<=0)ve.innerHTML='<b class="bad">Driving is not allowed now.</b> The driver has reached '+stopBy[0]+'. Take 10 consecutive hours off duty'+(rem.cyc<=0?' or a 34-hour restart':'')+' before driving again.';
    else ve.innerHTML='<b class="ok">Legal to drive '+hm(canDrive)+' more</b>: must stop driving by about <b>'+clock(canDrive)+'</b> because of '+stopBy[0]+'.'+(rem.brk<canDrive?' A <b>30-minute break</b> is due after '+hm(Math.max(0,rem.brk))+' more driving (around '+clock(Math.max(0,rem.brk))+').':'');
    var tl=$('#h-tl'),wpos=Math.min(100,v.win/14*100);tl.innerHTML='<div class="tl-bar"><i class="tl-used" style="width:'+wpos+'%"></i><i class="tl-now" style="left:'+wpos+'%"></i></div><div class="tl-lab"><span>Duty start '+clock(-v.win)+'</span><span>Now '+clock(0)+'</span><span>14th hour '+clock(14-v.win)+'</span></div>'}
  Object.keys(IN).forEach(function(k){IN[k].addEventListener('input',paint)});typ.addEventListener('change',paint);now.addEventListener('input',paint);
  var simb=$('#h-sim');
  function stop(msg){clearInterval(run);run=null;simb.innerHTML='&#9654; Simulate driving';if(msg)toast(msg)}
  simb.addEventListener('click',function(){if(run){stop();return}simb.innerHTML='&#10074;&#10074; Pause';
    run=setInterval(function(){var v=vals(),st=0.25;
      if(11-v.drv<=0||14-v.win<=0||v.cmax-v.cyc<=0){stop('Stopped: a federal limit has been reached');return}
      if(8-v.brk<=0){IN.brk.value=0;IN.win.value=Math.min(14,v.win+0.5);IN.cyc.value=v.cyc;now.value=(function(){var p=now.value.split(':'),m=(+p[0]*60+ +p[1]+30)%1440;return (m/60<10?'0':'')+Math.floor(m/60)+':'+(m%60<10?'0':'')+m%60})();paint();toast('30-minute break taken');return}
      IN.drv.value=Math.min(11,v.drv+st);IN.win.value=Math.min(14,v.win+st);IN.brk.value=Math.min(8,v.brk+st);IN.cyc.value=Math.min(v.cmax,v.cyc+st);
      var p=now.value.split(':'),m=(+p[0]*60+ +p[1]+15)%1440;now.value=(m/60<10?'0':'')+Math.floor(m/60)+':'+(m%60<10?'0':'')+m%60;paint()},RM?60:220)});
  $('#h-reset').addEventListener('click',function(){stop();IN.drv.value=3;IN.win.value=4.5;IN.brk.value=3;IN.cyc.value=41;now.value='08:00';typ.value='70';paint()});
  paint()}

/* ---------------- confetti ---------------- */
function confetti(x,y,n){if(RM)return;var cv=document.createElement('canvas');cv.className='ls-confetti';cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);var ctx=cv.getContext('2d'),P=[],cols=['#10221a','#166534','#0e7569','#4cc3b2','#8fd8cc','#f2c230'];
  x=x==null?innerWidth/2:x;y=y==null?innerHeight/3:y;for(var i=0;i<(n||120);i++){var a=Math.random()*Math.PI*2,s=4+Math.random()*7;P.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-4,r:3+Math.random()*4,c:cols[i%cols.length],rot:Math.random()*6,vr:(Math.random()-.5)*.3})}
  var t0=performance.now();(function f(t){ctx.clearRect(0,0,cv.width,cv.height);P.forEach(function(p){p.vy+=0.22;p.vx*=0.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);ctx.restore()});
    if(t-t0<2200)requestAnimationFrame(f);else cv.remove()})(t0)}
window.LPconfetti=confetti;
var db=$('#ls-done');if(db)db.addEventListener('click',function(e){var bx=db.getBoundingClientRect();setTimeout(function(){if(db.classList.contains('on'))confetti(bx.left+bx.width/2,bx.top+bx.height/2,90)},30)});
var drb=$('#dr-box');if(drb)new MutationObserver(function(){var d=$('.dr-done span',drb);if(d&&/^100%/.test(d.textContent)&&!drb.dataset.c){drb.dataset.c=1;confetti()}if(!d)delete drb.dataset.c}).observe(drb,{childList:true,subtree:true});
var exb=$('#exam');if(exb)new MutationObserver(function(){var r=$('.examres .ok',exb);if(r&&!exb.dataset.c){exb.dataset.c=1;confetti(null,null,180)}if(!r)delete exb.dataset.c}).observe(exb,{childList:true,subtree:true});

/* ---------------- motion effects ---------------- */
if(!RM){
  /* scroll reveal with stagger */
  var sel='.c2,.mod,.path,.figs>div,.unit,.rule,.callout,.tool,.doccard,.db-card,.track,.hd-c,.qtools a,.rl-part,.steps li,.kl li,.rotd,.db-kpis>div,.realdoc,.docimg,.stat,.stats>div,.toclist li';
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px'});
  $$(sel).forEach(function(el){if(el.closest('.ls-side,#ls-cmd'))return;var sib=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):0;el.classList.add('ls-rv');el.style.transitionDelay=Math.min(sib*45,360)+'ms';io.observe(el)});
  /* tilt + spotlight */
  $$('.mod,.c2,.doccard,.path,.qtools a,.hd-c,.rotd').forEach(function(el){el.classList.add('ls-tilt');
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;el.style.setProperty('--mx',(px*100)+'%');el.style.setProperty('--my',(py*100)+'%');el.style.setProperty('--ry',((px-.5)*6)+'deg');el.style.setProperty('--rx',((.5-py)*6)+'deg')});
    el.addEventListener('pointerleave',function(){el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg')})});
  /* ripple */
  document.addEventListener('pointerdown',function(e){var b=e.target.closest('.ls-btn,.hero .cta a,.dr-opts button');if(!b)return;var r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ls-ripple';var d=Math.max(r.width,r.height)*2;s.style.width=s.style.height=d+'px';s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';b.appendChild(s);setTimeout(function(){s.remove()},650)});
  /* hero parallax */
  var hero=$('.hero');if(hero){var pic=$('.pic',hero);hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;hero.style.setProperty('--hx',(px*100+50)+'%');hero.style.setProperty('--hy',(py*100+50)+'%');if(pic)pic.style.transform='perspective(900px) rotateY('+(px*7)+'deg) rotateX('+(-py*5)+'deg) translateZ(0)'});hero.addEventListener('pointerleave',function(){if(pic)pic.style.transform=''})}
  /* smooth page leave */
  document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||/^(https?:|mailto:|tel:)/i.test(h))return;
    var url=new URL(a.href,location.href);if(url.pathname===location.pathname)return;e.preventDefault();document.body.classList.add('ls-leave');setTimeout(function(){location.href=a.href},140)});
  addEventListener('pageshow',function(){document.body.classList.remove('ls-leave')});
}
})();

/* ===== Styled form controls: custom select menus, live range fill ===== */
(function(){
'use strict';
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var proto=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value'),protoIdx=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'selectedIndex');
var openState=null,uid=0;

function enhance(sel){
  if(sel.dataset.enh||sel.multiple||sel.size>1)return;sel.dataset.enh='1';
  var wrap=document.createElement('span');wrap.className='ls-sel';
  if(sel.closest('.ls-partbar'))wrap.classList.add('grow');
  sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);sel.classList.add('ls-sel-native');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
  var btn=document.createElement('button');btn.type='button';btn.className='ls-sel-btn';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
  var lab=sel.getAttribute('aria-label')||(sel.closest('label')?sel.closest('label').childNodes[0].textContent.trim():'');if(lab)btn.setAttribute('aria-label',lab);
  btn.innerHTML='<span class="ls-sel-v"></span><span class="ls-sel-chev" aria-hidden="true"></span>';wrap.appendChild(btn);
  function upd(){var o=sel.options[sel.selectedIndex];btn.querySelector('.ls-sel-v').textContent=o?o.textContent:'';btn.disabled=sel.disabled;if(openState&&openState.sel===sel)paintPop()}
  sel._lsupd=upd;
  try{Object.defineProperty(sel,'value',{configurable:true,get:function(){return proto.get.call(sel)},set:function(v){proto.set.call(sel,v);upd()}});
      Object.defineProperty(sel,'selectedIndex',{configurable:true,get:function(){return protoIdx.get.call(sel)},set:function(v){protoIdx.set.call(sel,v);upd()}})}catch(e){}
  sel.addEventListener('change',upd);
  new MutationObserver(upd).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
  btn.addEventListener('click',function(){openState&&openState.sel===sel?close():open(sel,btn)});
  btn.addEventListener('keydown',function(e){
    if(!openState||openState.sel!==sel){if(['ArrowDown','ArrowUp','Enter',' '].indexOf(e.key)>-1){e.preventDefault();open(sel,btn)}return}
    keyNav(e)});
  upd();
}

var pop=document.createElement('ul');pop.className='ls-sel-pop';pop.setAttribute('role','listbox');pop.hidden=true;pop.id='ls-sel-pop';document.body.appendChild(pop);
function paintPop(){var s=openState.sel,h='';
  for(var i=0;i<s.options.length;i++){var o=s.options[i];h+='<li role="option" id="lsopt'+i+'" data-i="'+i+'" class="'+(i===s.selectedIndex?'sel ':'')+(i===openState.act?'act':'')+(o.disabled?' dis':'')+'" aria-selected="'+(i===s.selectedIndex)+'"><span class="ck" aria-hidden="true"></span><span class="tx"></span></li>'}
  pop.innerHTML=h;$$('li',pop).forEach(function(li,i){li.querySelector('.tx').textContent=s.options[i].textContent});
  openState.btn.setAttribute('aria-activedescendant','lsopt'+openState.act)}
function place(){if(!openState)return;var r=openState.btn.getBoundingClientRect(),w=Math.max(r.width,200),vw=innerWidth,vh=innerHeight;
  pop.style.minWidth=w+'px';pop.style.maxWidth=Math.min(Math.max(w,560),vw-16)+'px';
  var below=vh-r.bottom-12,above=r.top-12,up=below<240&&above>below;pop.style.maxHeight=Math.max(160,Math.min(380,up?above:below))+'px';
  var left=Math.min(r.left,vw-pop.offsetWidth-8);pop.style.left=Math.max(8,left)+'px';
  if(up){pop.style.top='';pop.style.bottom=(vh-r.top+6)+'px';pop.classList.add('up')}else{pop.style.bottom='';pop.style.top=(r.bottom+6)+'px';pop.classList.remove('up')}}
function open(sel,btn){close();openState={sel:sel,btn:btn,act:Math.max(0,sel.selectedIndex),q:'',qt:0};paintPop();pop.hidden=false;btn.setAttribute('aria-expanded','true');btn.parentNode.classList.add('open');
  place();requestAnimationFrame(function(){pop.classList.add('show');var a=pop.querySelector('.act');if(a)a.scrollIntoView({block:'nearest'})})}
function close(){if(!openState)return;openState.btn.setAttribute('aria-expanded','false');openState.btn.parentNode.classList.remove('open');pop.classList.remove('show');pop.hidden=true;openState=null}
function choose(i){var s=openState.sel,b=openState.btn;if(s.options[i]&&s.options[i].disabled)return;close();if(protoIdx.get.call(s)!==i){protoIdx.set.call(s,i);s._lsupd();s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}b.focus()}
function move(d){var s=openState.sel,n=s.options.length,i=openState.act;do{i=Math.max(0,Math.min(n-1,i+d))}while(s.options[i].disabled&&i>0&&i<n-1);openState.act=i;paintPop();var a=pop.querySelector('.act');if(a)a.scrollIntoView({block:'nearest'})}
function keyNav(e){var k=e.key;
  if(k==='ArrowDown'){e.preventDefault();move(1)}else if(k==='ArrowUp'){e.preventDefault();move(-1)}
  else if(k==='Home'){e.preventDefault();openState.act=0;move(0)}else if(k==='End'){e.preventDefault();openState.act=openState.sel.options.length-1;move(0)}
  else if(k==='Enter'||k===' '){e.preventDefault();choose(openState.act)}
  else if(k==='Escape'||k==='Tab'){if(k==='Escape')e.preventDefault();var b=openState.btn;close();if(k==='Escape')b.focus()}
  else if(k.length===1){var now=Date.now();openState.q=(now-openState.qt<700?openState.q:'')+k.toLowerCase();openState.qt=now;var s=openState.sel;
    for(var i=0;i<s.options.length;i++){var t=s.options[i].textContent.toLowerCase().replace(/^\d+\.\s*/,'');if(t.indexOf(openState.q)===0){openState.act=i;move(0);break}}}}
pop.addEventListener('mousedown',function(e){e.preventDefault()});
pop.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li&&openState)choose(+li.getAttribute('data-i'))});
pop.addEventListener('mousemove',function(e){var li=e.target.closest('li[data-i]');if(li&&openState&&+li.getAttribute('data-i')!==openState.act){openState.act=+li.getAttribute('data-i');$$('li',pop).forEach(function(x){x.classList.toggle('act',x===li)})}});
document.addEventListener('mousedown',function(e){if(openState&&!e.target.closest('.ls-sel-pop')&&!e.target.closest('.ls-sel'))close()});
addEventListener('resize',place);addEventListener('scroll',function(e){if(openState&&!pop.contains(e.target))place()},true);

/* range sliders: filled track */
function fill(r){var min=+r.min||0,max=+r.max||100,p=(r.value-min)/(max-min)*100;r.style.setProperty('--p',p+'%')}
function enhRange(r){if(r.dataset.enh)return;r.dataset.enh='1';fill(r);r.addEventListener('input',function(){fill(r)});
  var pd=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');try{Object.defineProperty(r,'value',{configurable:true,get:function(){return pd.get.call(r)},set:function(v){pd.set.call(r,v);fill(r)}})}catch(e){}}

function scan(root){$$('select',root).forEach(enhance);$$('input[type=range]',root).forEach(enhRange)}
scan(document);
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1||n===pop||n.closest&&n.closest('.ls-sel-pop'))return;if(n.matches&&n.matches('select,input[type=range]'))scan(n.parentNode);else if(n.querySelector&&n.querySelector('select,input[type=range]'))scan(n)})})}).observe(document.body,{childList:true,subtree:true});
})();
