(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LP=window.LP||{base:'',page:'index.html',mod:'home'},PAGES=window.LP_PAGES||[],root=document.documentElement;
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---------- theme ---------- */
/* the theme is kept four ways, so it survives page changes even where browser storage is blocked */
function keepTheme(n){try{localStorage.setItem('lp-theme',n)}catch(e){}try{sessionStorage.setItem('lp-theme',n)}catch(e){}
  try{document.cookie='lp-theme='+n+';path=/;max-age=31536000;SameSite=Lax'}catch(e){}
  try{window.name=(window.name||'').replace(/(^|;)lp-theme=(dark|light)/g,'')+';lp-theme='+n}catch(e){}}
keepTheme(root.getAttribute('data-theme')==='dark'?'dark':'light');
var tb=$('#ls-theme');
if(tb)tb.addEventListener('click',function(){
  var dark=root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches);
  var n=dark?'light':'dark';root.setAttribute('data-theme',n);keepTheme(n);
});

/* ---------- mobile menu ---------- */
var side=$('#ls-side'),mb=$('#ls-menu');
if(mb)mb.addEventListener('click',function(){var o=side.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
if(side){side.addEventListener('click',function(e){if(e.target.closest('a')&&innerWidth<=960){side.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
  var cur=$('.ls-nav a.lk.cur',side);if(cur){var r=cur.getBoundingClientRect();if(r.top>innerHeight-120)side.scrollTop=r.top-innerHeight/3}}

/* ---------- progress ---------- */
var done=load('lp-done',{});
function studiable(p){return p.s}
function modStats(m){var t=0,d=0;PAGES.forEach(function(p){if(p.m===m&&studiable(p)){t++;if(done[p.u])d++}});return{t:t,d:d}}
function allStats(){var t=0,d=0;PAGES.forEach(function(p){if(studiable(p)){t++;if(done[p.u])d++}});return{t:t,d:d}}
function paintProgress(){
  var a=allStats(),pe=$('#ls-prog');if(pe)pe.textContent=a.d+' / '+a.t+' studied';
  $$('.ls-nav a.lk[data-u]').forEach(function(x){x.classList.toggle('done',!!done[x.getAttribute('data-u')])});
  $$('[data-mprog]').forEach(function(el){var s=modStats(el.getAttribute('data-mprog'));var pct=s.t?Math.round(s.d/s.t*100):0;
    el.innerHTML='<div class="ls-meter" title="'+pct+'%"><i style="width:'+pct+'%"></i></div><small>'+s.d+' of '+s.t+' studied</small>'});
  $$('[data-allprog]').forEach(function(el){var pct=a.t?Math.round(a.d/a.t*100):0;el.innerHTML='<div class="ls-meter"><i style="width:'+pct+'%"></i></div><small>'+a.d+' of '+a.t+' pages studied ('+pct+'%)</small>'});
  $$('[data-done-u]').forEach(function(el){el.classList.toggle('done',!!done[el.getAttribute('data-done-u')])});
  $$('.track').forEach(function(t){var ls=$$('[data-done-u]',t),n=ls.filter(function(x){return done[x.getAttribute('data-done-u')]}).length,m=$('.tm',t);
    if(m){var pct=ls.length?Math.round(n/ls.length*100):0;m.innerHTML='<div class="ls-meter"><i style="width:'+pct+'%"></i></div><small>'+n+' of '+ls.length+' steps complete</small>'}});
}
var db=$('#ls-done');
function paintDone(){if(!db)return;var on=!!done[LP.page];db.textContent=on?'\u2713 Studied':'Mark as studied';db.classList.toggle('on',on)}
if(db)db.addEventListener('click',function(){done[LP.page]=!done[LP.page];if(!done[LP.page])delete done[LP.page];save('lp-done',done);paintDone();paintProgress()});
paintDone();paintProgress();
if(LP.mod!=='home'){var me=PAGES.filter(function(p){return p.u===LP.page})[0];if(me)save('lp-last',{u:me.u,t:me.t})}
var cont=$('#ls-continue');
if(cont){var last=load('lp-last',null);if(last){cont.innerHTML='<div>Continue where you left off: <b>'+esc(last.t)+'</b></div><a class="ls-btn solid" href="'+LP.base+esc(last.u)+'">Resume &rarr;</a>';cont.hidden=false}}

/* ---------- section-at-a-time reading ---------- */
var art=$('[data-paged]');
if(art){
  var parts=$$(':scope > [id]',art).filter(function(el){return el.matches('.sec,.callout,section,.unit')&&!el.matches('header')});
  if(parts.length>2){
    var paged=load('lp-paged',true),idx=0;
    function label(el){var h=$('h3',el)||$('h4',el)||$('.ctitle',el);var t=el.getAttribute('data-title')||(h?h.textContent:el.id);return t.replace(/^#/,'').replace(/p\. \d+\s*$/,'').replace(/\s+/g,' ').trim()}
    var labels=parts.map(label);
    var bar=document.createElement('div');bar.className='ls-partbar';
    bar.innerHTML='<button class="ls-btn" data-act="prev" aria-label="Previous section">&larr;</button><select aria-label="Jump to section">'+labels.map(function(l,i){return '<option value="'+i+'">'+(i+1)+'. '+esc(l)+'</option>'}).join('')+'</select><button class="ls-btn" data-act="next" aria-label="Next section">&rarr;</button><span class="pcnt"></span><button class="ls-btn" data-act="mode"></button>';
    var head=$(':scope > header',art)||$(':scope > .chhead',art);
    if(head)head.insertAdjacentElement('afterend',bar);else art.insertBefore(bar,art.firstChild);
    var pnav=document.createElement('div');pnav.className='ls-partnav';
    parts[parts.length-1].insertAdjacentElement('afterend',pnav);
    var sel=$('select',bar),cnt=$('.pcnt',bar),modeb=$('[data-act=mode]',bar);
    var nextPage=$('.ls-pn .nx');
    function render(scroll){
      parts.forEach(function(p,i){p.classList.toggle('ls-hidden',paged&&i!==idx)});
      sel.value=idx;cnt.textContent=paged?('Section '+(idx+1)+' of '+parts.length):(parts.length+' sections');
      modeb.textContent=paged?'Show all':'One at a time';
      sel.disabled=false;$('[data-act=prev]',bar).disabled=paged&&idx===0;$('[data-act=next]',bar).disabled=paged&&idx===parts.length-1;
      if(paged){var h='';
        if(idx>0)h+='<button class="ls-btn" data-go="'+(idx-1)+'">&larr; '+esc(labels[idx-1])+'</button>';else h+='<span></span>';
        if(idx<parts.length-1)h+='<button class="ls-btn solid" data-go="'+(idx+1)+'">'+esc(labels[idx+1])+' &rarr;</button>';
        else if(nextPage)h+='<a class="ls-btn solid" href="'+nextPage.getAttribute('href')+'">Next page: '+esc($('b',nextPage)?$('b',nextPage).textContent:'continue')+' &rarr;</a>';
        pnav.innerHTML=h;pnav.hidden=false}else{pnav.innerHTML='';pnav.hidden=true}
      $$('.chips a, .ls-subs a').forEach(function(a){var h=a.getAttribute('href')||'';var id=h.split('#')[1];a.classList.toggle('on',!!id&&parts[idx]&&parts[idx].id===id&&paged)});
      if(scroll)bar.scrollIntoView({block:'start'});
    }
    function go(i,scroll){idx=Math.max(0,Math.min(parts.length-1,i));render(scroll);if(paged&&history.replaceState)history.replaceState(null,'','#'+parts[idx].id)}
    bar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.getAttribute('data-act');
      if(a==='prev')go(idx-1,true);else if(a==='next')go(idx+1,true);else if(a==='mode'){paged=!paged;save('lp-paged',paged);render(false)}});
    sel.addEventListener('change',function(){if(!paged){parts[+sel.value].scrollIntoView();return}go(+sel.value,true)});
    pnav.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)go(+b.getAttribute('data-go'),true)});
    function fromHash(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return false;var el=document.getElementById(h);if(!el)return false;
      for(var i=0;i<parts.length;i++){if(parts[i]===el||parts[i].contains(el)){idx=i;render(false);setTimeout(function(){if(el===parts[idx]&&paged)bar.scrollIntoView({block:'start'});else el.scrollIntoView({block:'start'})},30);return true}}return false}
    addEventListener('hashchange',fromHash);
    if(!fromHash())render(false);
  }
}
addEventListener('keydown',function(e){if(!art||e.target.closest('input,select,textarea'))return;var bar=$('.ls-partbar');if(!bar)return;
  if(e.key==='ArrowRight'&&!e.altKey&&!e.metaKey){var n=$('[data-act=next]',bar);if(n&&!n.disabled)n.click()}
  if(e.key==='ArrowLeft'&&!e.altKey&&!e.metaKey){var p=$('[data-act=prev]',bar);if(p&&!p.disabled)p.click()}});

/* ---------- quizzes ---------- */
$$('.qq[data-a]').forEach(function(q){
  var a=+q.getAttribute('data-a');
  $$('.qopts button',q).forEach(function(b,i){b.addEventListener('click',function(){
    if(q.classList.contains('done'))return;q.classList.add('done');
    $$('.qopts button',q)[a].classList.add('right');if(i!==a)b.classList.add('wrong');
    var e=$('.qexp',q);if(e){e.hidden=false;e.insertAdjacentHTML('afterbegin','<strong>'+(i===a?'Correct. ':'Not quite. ')+'</strong>')}
  })});
});

/* ---------- glossary filter ---------- */
var gf=$('#glfilter');
if(gf)gf.addEventListener('input',function(){var v=gf.value.toLowerCase();$$('.gl').forEach(function(g){g.style.display=g.textContent.toLowerCase().indexOf(v)>-1?'':'none'})});
var gf2=$('#gl2filter');
if(gf2)gf2.addEventListener('input',function(){var v=gf2.value.toLowerCase();$$('dl.gl2 dt').forEach(function(dt){var dd=dt.nextElementSibling,ok=(dt.textContent+' '+(dd?dd.textContent:'')).toLowerCase().indexOf(v)>-1;dt.style.display=ok?'':'none';if(dd)dd.style.display=ok?'':'none'})});

/* ---------- persistent checklists ---------- */
var ck=load('lp-checks',{});
$$('input[type=checkbox][data-ck], .checklist input[type=checkbox]').forEach(function(c,i){
  var key=c.getAttribute('data-ck')||(LP.page+'#'+i);
  c.checked=!!ck[key];
  c.addEventListener('change',function(){if(c.checked)ck[key]=1;else delete ck[key];save('lp-checks',ck);paintDom()});
});
function paintDom(){$$('[data-domstat]').forEach(function(el){var p=el.getAttribute('data-domstat'),boxes=$$('input[data-ck^="'+p+'"]'),n=boxes.filter(function(b){return b.checked}).length;
  if(!boxes.length){var t=0,d=0;Object.keys(ck).forEach(function(k){if(k.indexOf(p)===0)d++});el.textContent=d?d+' items mastered':'';return}
  el.textContent=n+' of '+boxes.length+' checklist items mastered'})}
paintDom();

/* ---------- FMCSA role filters ---------- */
var fl=$('.filters');
if(fl){var f='all';
  function apply(){$$('.rule').forEach(function(el){var ok=(f==='all'||(f==='new'?el.hasAttribute('data-new'):(el.getAttribute('data-roles')||'').split(' ').indexOf(f)>-1));el.style.display=ok?'':'none'});
    $$('.cat').forEach(function(c){c.style.display=c.querySelector('.rule:not([style*="none"])')?'':'none'})}
  $$('button[data-f]',fl).forEach(function(b){b.addEventListener('click',function(){$$('button',fl).forEach(function(x){x.classList.remove('on')});b.classList.add('on');f=b.getAttribute('data-f');apply()})});
}

/* ---------- calculators ---------- */
function fmt(n,d){if(!isFinite(n))return '-';return n.toLocaleString(undefined,{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function money(n){return '$'+fmt(n,2)}
function v(f,n){var el=f.querySelector('[name='+n+']');return el?parseFloat(el.value):NaN}
function sv(f,n){var el=f.querySelector('[name='+n+']');return el?el.value:''}
var calcs={
hos:function(f){
  var drive=v(f,'drive'),win=v(f,'win'),cyc=v(f,'cyc'),cyctype=v(f,'cyctype'),since=v(f,'since'),pre=v(f,'pre'),miles=v(f,'miles'),mph=v(f,'mph'),cont=v(f,'cont')||0;
  if(!(mph>0)||!(miles>0))return 'Enter miles and speed.';
  var need=miles/mph*(1+cont/100),rem=need,elapsed=0,log=[],tenHr=0,breaks=0,restarts=0,guard=0;
  win-=pre;cyc-=pre;elapsed+=pre;
  if(win<0||cyc<0){log.push('Pre-trip on-duty time exceeds the window or cycle: take 10 hours off first.');win=0;}
  while(rem>0.0001&&guard++<200){
    var chunk=Math.min(rem,drive,win,8-since,cyc);
    if(chunk>0.0001){rem-=chunk;drive-=chunk;win-=chunk;cyc-=chunk;since+=chunk;elapsed+=chunk;continue}
    if(cyc<=0.0001){elapsed+=34;restarts++;cyc=cyctype;drive=11;win=14;since=0;log.push('34-hour restart required (cycle exhausted).');continue}
    if(since>=8-0.0001&&drive>0.0001&&win>0.5){elapsed+=0.5;win-=0.5;since=0;breaks++;continue}
    elapsed+=10;tenHr++;drive=11;win=14;since=0;
  }
  var d=Math.floor(elapsed/24),h=elapsed-d*24,one=(tenHr===0&&restarts===0);
  return 'Driving required (incl. contingency): <b>'+fmt(need,1)+' h</b><br>30-minute breaks: <b>'+breaks+'</b> &middot; 10-hour off-duty periods: <b>'+tenHr+'</b> &middot; 34-hour restarts: <b>'+restarts+'</b><br>Estimated elapsed time from start of on-duty: <b>'+fmt(elapsed,1)+' h</b> ('+d+' d '+fmt(h,1)+' h)<br>'+(one?'<span class="ok">Feasible within the current duty period.</span>':'<span class="bad">Not feasible in one duty period: renegotiate the appointment, plan the rest stop(s) or use a team.</span>')+(log.length?'<br>'+log.join('<br>'):'');
},
cpm:function(f){
  var miles=v(f,'miles');if(!(miles>0))return 'Enter monthly miles.';
  var fixedpm=v(f,'fixed')/miles,fuelpm=v(f,'fuel')/v(f,'mpg'),varpm=fuelpm+v(f,'maint')+v(f,'driver')+v(f,'other'),cpm=fixedpm+varpm,m=v(f,'margin')/100;
  var tgt=cpm/(1-m),lm=v(f,'lmiles'),dh=v(f,'dh'),tot=lm+dh,minLoad=tgt*tot;
  return 'Fixed CPM: <b>'+money(fixedpm)+'</b> &middot; Fuel CPM: <b>'+money(fuelpm)+'</b> &middot; Total CPM (break-even): <b>'+money(cpm)+'</b><br>Minimum rate per total mile at '+fmt(m*100)+'% margin: <b>'+money(tgt)+'</b><br>For this load ('+fmt(lm)+' loaded + '+fmt(dh)+' deadhead): minimum all-in rate <b>'+money(minLoad)+'</b> = <b>'+money(minLoad/lm)+'</b> per loaded mile.';
},
fsc:function(f){var pm=(v(f,'doe')-v(f,'peg'))/v(f,'mpg');if(pm<0)pm=0;return 'FSC per mile: <b>'+money(pm)+'</b> &middot; Total FSC for '+fmt(v(f,'miles'))+' miles: <b>'+money(pm*v(f,'miles'))+'</b>'},
bridge:function(f){var n=Math.round(v(f,'n')),l=v(f,'l'),w=v(f,'w');if(!(n>=2)||!(l>0))return 'Enter N (2 or more) and L.';
  var raw=500*(l*n/(n-1)+12*n+36),W=Math.round(raw/500)*500,cap=Math.min(W,80000),note='';
  if(n===2&&l<=8)note='<br>Two axles 40-96 inches apart are a tandem: 34,000 lb federal limit applies.';
  if(n===4&&l>=36){note='<br>36-foot exception: two consecutive tandems 36 ft or more apart may carry 34,000 lb each (68,000 lb).';cap=Math.max(cap,68000)}
  var res='Bridge Formula W = <b>'+fmt(W)+' lb</b> (unrounded '+fmt(raw)+')'+(W>80000?'<br>Interstate gross cap applies: <b>80,000 lb</b>':'')+note;
  if(w>0)res+='<br>Actual '+fmt(w)+' lb: '+(w<=cap?'<span class="ok">within limit</span>':'<span class="bad">exceeds limit by '+fmt(w-cap)+' lb</span>');return res},
secure:function(f){var L=v(f,'len'),W=v(f,'wt'),b=sv(f,'blocked')==='1',wll=v(f,'wll'),att=parseFloat(sv(f,'att'));
  var cnt;if(b){cnt=Math.max(1,Math.ceil(L/10))}else if(L<=5){cnt=W<=1100?1:2}else if(L<=10){cnt=2}else{cnt=2+Math.ceil((L-10)/10)}
  var agg=W*0.5,eff=wll*att,byW=Math.ceil(agg/eff),need=Math.max(cnt,byW);
  return 'Minimum tie-downs by 393.110: <b>'+cnt+'</b><br>Required aggregate WLL (50% of weight): <b>'+fmt(agg)+' lb</b>; each device counts <b>'+fmt(eff)+' lb</b> &rarr; <b>'+byW+'</b> devices by WLL<br>Use at least <b>'+need+'</b> devices (aggregate counted WLL '+fmt(need*eff)+' lb). Check commodity-specific rules in 393.116-393.136.'},
margin:function(f){var s=v(f,'ship'),c=v(f,'carr'),t=v(f,'target')/100;return 'Gross margin: <b>'+money(s-c)+'</b> (<b>'+fmt((s-c)/s*100,1)+'%</b>)<br>Maximum carrier pay at '+fmt(t*100,1)+'% target margin: <b>'+money(s*(1-t))+'</b>'},
det:function(f){var a=sv(f,'arr').split(':'),d=sv(f,'dep').split(':');if(a.length<2||d.length<2)return 'Enter times.';
  var mins=(+d[0]*60+ +d[1])-(+a[0]*60+ +a[1]);if(mins<0)mins+=1440;var hrs=mins/60,bill=Math.max(0,hrs-v(f,'free')),inc=parseFloat(sv(f,'inc'));bill=Math.floor(bill/inc+1e-9)*inc;
  return 'Time on site: <b>'+fmt(hrs,2)+' h</b> &middot; Billable after free time: <b>'+fmt(bill,2)+' h</b> &middot; Detention: <b>'+money(bill*v(f,'rate'))+'</b><br>Attach the check-in/out records and send notice as the contract requires.'},
perdiem:function(f){var r=v(f,'rate'),p=v(f,'pct')/100,g=v(f,'full')*r+v(f,'part')*r*0.75;return 'Gross per diem: <b>'+money(g)+'</b> &middot; Deductible at '+fmt(p*100)+'%: <b>'+money(g*p)+'</b>'},
qp:function(f){var a=v(f,'amt'),qf=v(f,'qpf')/100,qd=v(f,'qpd'),sd=v(f,'std'),ff=v(f,'ff')/100,fd=v(f,'fd');if(!(a>0))return 'Enter the invoice amount.';
  var qn=a*(1-qf),fn=a*(1-ff),qapr=(sd-qd)>0?qf/(1-qf)*365/(sd-qd)*100:NaN,fapr=(sd-fd)>0?ff/(1-ff)*365/(sd-fd)*100:NaN;
  return 'Standard terms: <b>'+money(a)+'</b> in about '+fmt(sd)+' days<br>Quick pay: <b>'+money(qn)+'</b> in about '+fmt(qd)+' days (cost '+money(a-qn)+', about <b>'+fmt(qapr,1)+'%</b> annualized)<br>Factoring: <b>'+money(fn)+'</b> in about '+fmt(fd)+' day(s) (cost '+money(a-fn)+', about <b>'+fmt(fapr,1)+'%</b> annualized)<br>'+(qn>=fn?'<span class="ok">Quick pay leaves more cash than factoring on this load.</span>':'<span class="bad">Factoring leaves more cash on this load, but check its contract terms and minimums.</span>')},
wc:function(f){var rev=v(f,'rev'),cost=rev*(1-v(f,'gm')/100),gap=v(f,'dso')-v(f,'dpo');return 'Annual carrier payables: <b>'+money(cost)+'</b><br>Cash gap: <b>'+fmt(gap)+' days</b> &rarr; working capital needed about <b>'+money(Math.max(0,cost*gap/365))+'</b> (before any credit line or receivables financing)'}
};
$$('.calc').forEach(function(f){var fn=calcs[f.getAttribute('data-calc')];if(!fn)return;
  function run(){try{$('.out',f).innerHTML=fn(f)}catch(e){$('.out',f).textContent='Check the inputs.'}}
  f.addEventListener('input',run);f.addEventListener('change',run);if(f.tagName==='FORM')f.addEventListener('submit',function(e){e.preventDefault()});run()});

/* ---------- final exam ---------- */
var bank=window.QBANK||[],ex=$('#exam');
if(ex){var box=$('.exambox',ex);
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
  function chl(c){return 'ch-'+(c<10?'0':'')+c+'.html'}
  $('#examstart').addEventListener('click',function(){
    var n=+$('#examn').value,qs=shuffle(bank.slice()).slice(0,Math.min(n,bank.length)),h='';
    qs.forEach(function(q,k){var idx=shuffle(q.o.map(function(_,i){return i}));
      h+='<div class="qq exq" data-k="'+k+'"><p class="qtext">'+(k+1)+'. '+esc(q.q)+' <small>(Ch. '+q.c+')</small></p><div class="qopts">';
      idx.forEach(function(i){h+='<label><input type="radio" name="x'+k+'" value="'+i+'"> '+esc(q.o[i])+'</label>'});
      h+='</div></div>'});
    h+='<button class="big" id="examsubmit">Submit and grade</button>';box.innerHTML=h;box.qs=qs;
    $('#examsubmit').addEventListener('click',function(){var right=0,weak={},rev='';
      box.qs.forEach(function(q,k){var s=box.querySelector('input[name=x'+k+']:checked');var ok=s&&+s.value===q.a;if(ok)right++;else{weak[q.c]=(weak[q.c]||0)+1;rev+='<li><b>'+esc(q.q)+'</b><br>Correct answer: '+esc(q.o[q.a])+'. '+esc(q.e)+' <a href="'+chl(q.c)+'">Review Chapter '+q.c+'</a></li>'}});
      var pct=Math.round(right/box.qs.length*100),wk=Object.keys(weak).sort(function(a,b){return weak[b]-weak[a]}).map(function(c){return '<a href="'+chl(+c)+'">Ch. '+c+'</a> ('+weak[c]+')'}).join(', ');
      var hist=load('lp-exams',[]);hist.push({d:new Date().toLocaleDateString(),s:right,n:box.qs.length});save('lp-exams',hist.slice(-10));
      box.innerHTML='<div class="examres"><h4>Score: '+right+' / '+box.qs.length+' ('+pct+'%) '+(pct>=80?'<span class="ok">PASS - professional standard met</span>':'<span class="bad">Below the 80% professional standard</span>')+'</h4>'+(wk?'<p>Chapters to review: '+wk+'</p>':'<p>No weak chapters. Excellent.</p>')+(rev?'<ol>'+rev+'</ol>':'')+'<button class="big" id="examagain">Take a new exam</button></div>';
      $('#examagain').addEventListener('click',function(){$('#examstart').click()});
      ex.scrollIntoView({behavior:'smooth'})});
  });
  var hist=load('lp-exams',[]);if(hist.length){var hh=document.createElement('p');hh.className='small';hh.textContent='Your recent scores: '+hist.map(function(x){return x.d+' '+x.s+'/'+x.n}).join(' \u00b7 ');ex.insertBefore(hh,box)}
}

/* ---------- global search ---------- */
var q=$('#ls-q'),res=$('#ls-results'),IDX=null,loading=false,scope='all';
var MODN={logi:'Logistics',book:'Study Book',equip:'Equipment',paper:'Paperwork',fmcsa:'FMCSA Rules',hb:'Mastery Curriculum',home:'Site'};
function ensure(cb){if(IDX)return cb();if(window.LP_SEARCH){IDX=window.LP_SEARCH;return cb()}if(loading)return;loading=true;
  var s=document.createElement('script');s.src=LP.base+'assets/search-index.js';s.onload=function(){IDX=window.LP_SEARCH||[];loading=false;cb()};document.head.appendChild(s)}
function doSearch(){
  var raw=q.value.trim(),val=raw.toLowerCase();
  if(val.length<2){res.hidden=true;return}
  if(!IDX){res.hidden=false;res.innerHTML='<div class="rin"><p>Loading the search index&hellip;</p></div>';return ensure(doSearch)}
  var words=val.split(/\s+/),out=[],counts={all:0};
  IDX.forEach(function(u){
    var tl=u.t.toLowerCase(),hay=tl+' '+u.x.toLowerCase();
    if(!words.every(function(w){return hay.indexOf(w)>-1}))return;
    counts.all++;counts[u.m]=(counts[u.m]||0)+1;
    if(scope!=='all'&&u.m!==scope)return;
    var score=words.every(function(w){return tl.indexOf(w)>-1})?3:(tl.indexOf(words[0])>-1?2:1);
    var txt=u.x,p=txt.toLowerCase().indexOf(words[0]);var sn=p<0?txt.slice(0,180):txt.slice(Math.max(0,p-70),p+150);
    out.push({u:u,score:score,snip:sn});
  });
  out.sort(function(a,b){return b.score-a.score});
  var h='<div class="rin"><h2>'+out.length+' result'+(out.length===1?'':'s')+' for \u201c'+esc(raw)+'\u201d</h2><div class="filt">';
  ['all','book','equip','paper','logi','fmcsa','hb'].forEach(function(k){if(k==='all'||counts[k])h+='<button data-s="'+k+'" class="'+(scope===k?'on':'')+'">'+(k==='all'?'Everything':MODN[k])+' ('+(counts[k]||0)+')</button>'});
  h+='</div>';
  out.slice(0,60).forEach(function(o){
    var sn=esc(o.snip);words.forEach(function(w){sn=sn.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});
    h+='<a class="hit" href="'+LP.base+esc(o.u.u)+'"><div class="where">'+esc(MODN[o.u.m]||'')+' &middot; '+esc(o.u.w)+'</div><strong>'+esc(o.u.t)+'</strong><div class="snip">\u2026'+sn+'\u2026</div></a>';
  });
  if(out.length>60)h+='<p>Showing the first 60 matches. Add another word to narrow the search.</p>';
  if(!out.length)h+='<p>No matches. Try a shorter or different term (for example &ldquo;detention&rdquo;, &ldquo;395.8&rdquo;, &ldquo;RGN&rdquo;).</p>';
  res.innerHTML=h+'</div>';res.hidden=false;
}
if(q){q.addEventListener('focus',function(){ensure(function(){})});
  var tmo;q.addEventListener('input',function(){clearTimeout(tmo);tmo=setTimeout(doSearch,120)});
  q.addEventListener('keydown',function(e){if(e.key==='Escape'){q.value='';res.hidden=true;q.blur()}});
  res.addEventListener('click',function(e){var b=e.target.closest('button[data-s]');if(b){scope=b.getAttribute('data-s');doSearch();return}
    var a=e.target.closest('a.hit');if(a){res.hidden=true;var href=a.getAttribute('href'),cur=location.pathname.split('/').pop()||'index.html',tgt=href.split('#')[0].split('/').pop();
      if(tgt===cur&&href.indexOf('#')>-1){e.preventDefault();location.hash=href.split('#')[1];var el=document.getElementById(href.split('#')[1]);if(el&&!el.closest('.ls-hidden'))el.scrollIntoView()}}});
  document.addEventListener('keydown',function(e){if(e.key==='/'&&!e.target.closest('input,textarea,select')){e.preventDefault();q.focus()}});
}

/* ---------- back to top ---------- */
var tt=$('#ls-totop');if(tt){tt.addEventListener('click',function(){scrollTo({top:0})});addEventListener('scroll',function(){tt.hidden=scrollY<700},{passive:true})}
})();
