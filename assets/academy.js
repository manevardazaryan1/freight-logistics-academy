/* Freight Logistics Academy · briefing interactions and interactive labs */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function n(v,d){v=parseFloat(v);return isFinite(v)?v:(d||0)}
function fmt(v,dp){return Number(v).toLocaleString(undefined,{minimumFractionDigits:dp||0,maximumFractionDigits:dp||0})}
function money(v){return (v<0?'-$':'$')+fmt(Math.abs(v),2)}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var TRUCK='<svg viewBox="0 0 34 22"><rect x="1" y="3" width="20" height="12" rx="2" fill="currentColor"/><path d="M22 7h6l4 4v4H22z" fill="currentColor" opacity=".75"/><circle cx="7" cy="17.5" r="3" fill="#070a08"/><circle cx="27" cy="17.5" r="3" fill="#070a08"/></svg>';

/* ---------------- briefing collapse ---------------- */
$$('.brief').forEach(function(b){var t=$('.btoggle',b);if(!t)return;
  function set(c){b.classList.toggle('collapsed',c);t.textContent=c?'Show briefing':'Hide briefing';t.setAttribute('aria-expanded',!c)}
  set(store('lp-brief')==='0');t.addEventListener('click',function(){var c=!b.classList.contains('collapsed');set(c);store('lp-brief',c?'0':'1')})});

/* ---------------- animated workflow ---------------- */
$$('.flowx').forEach(function(f){
  var steps;try{steps=JSON.parse($('script',f).textContent)}catch(e){return}
  var track=$('.fx-track',f),line=$('.fx-line i',f),btns=$$('.fx-st',f),det=$('.fx-det',f),cur=0,timer=null;
  var tk=document.createElement('div');tk.className='fx-truck';tk.style.color=getComputedStyle(f).getPropertyValue('--mod')||'#059669';tk.innerHTML=TRUCK;track.appendChild(tk);
  function show(i,scroll){cur=(i+steps.length)%steps.length;var s=steps[cur];
    btns.forEach(function(b,j){b.classList.toggle('on',j===cur);b.classList.toggle('done',j<cur);b.setAttribute('aria-current',j===cur?'step':'false')});
    var b=btns[cur],x=b.offsetLeft+b.offsetWidth/2;tk.style.left=(x-17)+'px';
    var first=btns[0].offsetLeft+btns[0].offsetWidth/2,last=btns[btns.length-1].offsetLeft+btns[btns.length-1].offsetWidth/2;
    line.parentNode.style.left=first+'px';line.parentNode.style.right=(track.scrollWidth-last)+'px';line.style.width=(steps.length>1?cur/(steps.length-1)*100:100)+'%';
    if(scroll)track.scrollTo({left:Math.max(0,x-track.clientWidth/2),behavior:RM?'auto':'smooth'});
    det.innerHTML='<div class="anim"><h5>Stage '+(cur+1)+' of '+steps.length+'</h5><div class="st">'+esc(s.s)+'</div><p>'+esc(s.c)+'</p></div><div class="anim"><h5>Who is responsible</h5><p>'+esc(s.w)+'</p></div><div class="anim"><h5>Documents and data</h5><p>'+esc(s.d)+'</p></div>'}
  function stop(){if(timer){clearInterval(timer);timer=null}var p=$('.fx-play',f);if(p)p.textContent='▶ Play'}
  btns.forEach(function(b,i){b.addEventListener('click',function(){stop();show(i,true)})});
  $('.fx-prev',f).addEventListener('click',function(){stop();show(cur-1,true)});
  $('.fx-next',f).addEventListener('click',function(){stop();show(cur+1,true)});
  $('.fx-play',f).addEventListener('click',function(){if(timer){stop();return}this.textContent='❚❚ Pause';if(cur===steps.length-1)show(0,true);timer=setInterval(function(){if(cur>=steps.length-1){stop();return}show(cur+1,true)},RM?4000:2600)});
  addEventListener('resize',function(){show(cur)});show(0);
  if('IntersectionObserver' in window&&!RM){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();setTimeout(function(){if(!timer&&cur===0)$('.fx-play',f).click()},500)}},{threshold:.6});io.observe(f)}
});

/* ---------------- scenario reveal, terms, quick check ---------------- */
$$('.case .f .veil button').forEach(function(b){b.addEventListener('click',function(){b.closest('.f').classList.add('open')})});
$$('.tbox').forEach(function(t){var out=$('.tdef',t),bs=$$('.terms button',t);
  bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});out.innerHTML='<b>'+esc(b.textContent)+'</b>: '+esc(b.getAttribute('data-d'))})});if(bs[0])bs[0].click()});
$$('.qc').forEach(function(q){var ok=+q.getAttribute('data-a'),ex=$('.ex',q),done=false;
  $$('.os button',q).forEach(function(b,i){b.addEventListener('click',function(){if(done)return;done=true;b.classList.add(i===ok?'ok':'no');$$('.os button',q)[ok].classList.add('ok');ex.hidden=false;
    ex.insertAdjacentHTML('afterbegin','<b style="font-family:var(--font-ui)">'+(i===ok?'Correct. ':'Not quite. ')+'</b>')})})});

/* ================================================================
   INTERACTIVE LABS
   ================================================================ */
var W={};
function shell(el,title,sub,body){el.innerHTML='<div class="wg-h"><b>'+title+'</b><span>'+sub+'</span></div><div class="wg-b">'+body+'</div>';return $('.wg-b',el)}
function slider(id,label,min,max,step,val,unit){return '<label class="f">'+label+' <output id="'+id+'o"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'" data-u="'+(unit||'')+'"></label>'}
function bindSliders(root,fn){$$('input[type=range]',root).forEach(function(r){var o=$('#'+r.id+'o',root);function u(){o.textContent=fmt(r.value,(String(r.step).split('.')[1]||'').length)+(r.getAttribute('data-u')||'');r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');fn()}r.addEventListener('input',u);u()});$$('input[type=number],select,input[type=checkbox],input[type=time]',root).forEach(function(i){i.addEventListener('input',fn);i.addEventListener('change',fn)})}
function kpi(label,val,cls){return '<div class="kpi '+(cls||'')+'"><small>'+label+'</small><b>'+val+'</b></div>'}

/* ---- axle weights ---- */
W.axle=function(el){var b=shell(el,'Axle weight lab','Move the load and the trailer tandems: watch each axle group',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 230" id="ax-svg"></svg><div class="kpis" id="ax-k"></div></div><div>'+
 slider('ax-w','Cargo weight','0','46000','500','38000',' lb')+slider('ax-x','Cargo centre from trailer nose','4','50','0.5','22',' ft')+
 slider('ax-t','Kingpin to trailer-tandem centre','30','41','0.5','38',' ft')+slider('ax-f','Fifth wheel ahead of drive-axle centre','0','24','1','8',' in')+
 '<p class="note">Model: empty tractor 19,000 lb (steer 10,500 / drives 8,500), empty 53 ft trailer 14,500 lb, 20 ft tractor wheelbase. Federal limits: 20,000 lb single, 34,000 lb tandem, 80,000 lb gross (23 CFR 658.17), also subject to the bridge formula. 12,000 lb is a common steer-axle rating, not a federal limit. Real numbers come from a certified scale.</p></div></div>');
 function draw(){var Wt=n($('#ax-w',b).value),x=n($('#ax-x',b).value),T=n($('#ax-t',b).value),fo=n($('#ax-f',b).value)/12,WB=20;
  var d=x-3,tt=Wt*d/T,kp=Wt-tt,kpT=5000+kp,trT=9500+tt;var steer=10500+kpT*fo/WB,drive=8500+kpT*(1-fo/WB),gross=steer+drive+trT;
  var s=$('#ax-svg',b),sc=8.4,ox=26,lim={s:12000,d:34000,t:34000,g:80000};
  function col(v,l){return v>l?'var(--stop)':v>l*.95?'var(--warn)':'var(--go)'}
  var E=ox+53*sc,K=E-3*sc,tand=E-(3+T)*sc,cx=E-x*sc,cw=Math.max(30,Math.min(240,Wt/46000*240)),ch=Math.max(14,Wt/46000*76);
  s.innerHTML='<path d="M'+(K-34)+' 150h150v-34l-8-36h-60v70" fill="var(--brand)" opacity=".95"/><rect x="'+(K+64)+'" y="88" width="34" height="22" rx="3" fill="var(--surface)" opacity=".7"/>'+
   '<rect x="'+ox+'" y="70" width="'+(53*sc)+'" height="80" rx="4" fill="var(--surface2)" stroke="var(--line2)"/>'+
   '<rect x="'+(cx-cw/2)+'" y="'+(150-ch)+'" width="'+cw+'" height="'+ch+'" rx="3" fill="var(--mod)" opacity=".85" style="transition:all .25s"/>'+
   '<text x="'+cx+'" y="64" text-anchor="middle" style="font:800 12px var(--font-ui);fill:var(--ink)">'+fmt(Wt)+' lb</text>'+
   '<rect x="'+ox+'" y="150" width="'+(53*sc)+'" height="7" fill="var(--ink2)"/>'+
   '<circle cx="'+(tand-14)+'" cy="166" r="11" fill="var(--ink)"/><circle cx="'+(tand+14)+'" cy="166" r="11" fill="var(--ink)"/>'+
   '<circle cx="'+(K-14)+'" cy="166" r="11" fill="var(--ink)"/><circle cx="'+(K+14)+'" cy="166" r="11" fill="var(--ink)"/><circle cx="'+(K+100)+'" cy="166" r="11" fill="var(--ink)"/>'+
   '<path d="M'+K+' 148v10" stroke="var(--accent)" stroke-width="4"/><text x="'+K+'" y="64" text-anchor="middle" style="font:700 10px var(--font-ui);fill:var(--accent)">kingpin</text>'+
   bar(K+100,steer,lim.s,'Steer')+bar(K,drive,lim.d,'Drives')+bar(tand,trT,lim.t,'Trailer tandem')+
   '<text x="'+(ox+4)+'" y="64" style="font:700 10px var(--font-ui);fill:var(--muted)">rear doors</text>';
  function bar(xc,v,l,t){var h=Math.min(46,v/l*40);return '<text x="'+xc+'" y="200" text-anchor="middle" style="font:800 12px var(--font-ui);fill:'+col(v,l)+'">'+fmt(v)+'</text><text x="'+xc+'" y="226" text-anchor="middle" style="font:700 10px var(--font-ui);fill:var(--muted)">'+t+'</text>'}
  $('#ax-k',b).innerHTML=kpi('Steer axle',fmt(steer),steer>lim.s?'bad':'ok')+kpi('Drive tandem',fmt(drive),drive>lim.d?'bad':drive>lim.d*.95?'wn':'ok')+kpi('Trailer tandem',fmt(trT),trT>lim.t?'bad':trT>lim.t*.95?'wn':'ok')+kpi('Gross',fmt(gross),gross>lim.g?'bad':'ok')}
 bindSliders(b,draw)};

/* ---- cargo securement ---- */
W.secure=function(el){var b=shell(el,'Tie-down calculator','49 CFR 393.106, 393.108 and 393.110',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 200" id="se-svg"></svg><div class="kpis" id="se-k"></div></div><div>'+
 slider('se-l','Article length','2','48','1','24',' ft')+slider('se-w','Article weight','500','48000','500','30000',' lb')+slider('se-wll','WLL of each tie-down','1000','6000','100','5400',' lb')+slider('se-n','Tie-downs used','1','16','1','4','')+
 '<label class="f">How each tie-down is used <div class="seg" id="se-ty"><button type="button" data-v="i" aria-pressed="true">Over the cargo (indirect)</button><button type="button" data-v="d" aria-pressed="false">Attached to the cargo (direct)</button></div></label>'+
 '<label class="f" style="display:flex;align-items:center;gap:10px"><input type="checkbox" id="se-blk"> Blocked against a headerboard or other cargo</label>'+
 '<p class="note">Minimum count follows 393.110(b) or (c). Aggregate WLL must be at least half the article weight (393.106(d)); a direct tie-down counts half its WLL (393.108). Machinery, coils, logs and other commodities in 393.116-393.136 have their own rules.</p></div></div>');
 var ty='i';$$('#se-ty button',b).forEach(function(x){x.addEventListener('click',function(){ty=x.getAttribute('data-v');$$('#se-ty button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()})});
 function draw(){var L=n($('#se-l',b).value),Wt=n($('#se-w',b).value),wll=n($('#se-wll',b).value),N=n($('#se-n',b).value),blk=$('#se-blk',b).checked;
  var min;if(blk)min=Math.ceil(L/10);else if(L<=5&&Wt<=1100)min=1;else if(L<=10)min=2;else min=2+Math.ceil((L-10)/10);
  var need=Wt/2,have=N*wll*(ty==='d'?.5:1),okN=N>=min,okW=have>=need;
  var s=$('#se-svg',b),dx=560/48,cl=L*dx,x0=40;var h='<rect x="20" y="140" width="600" height="12" rx="2" fill="var(--ink2)"/><rect x="20" y="96" width="10" height="44" fill="var(--muted)"/>';
  h+='<rect x="'+(x0+(blk?0:20))+'" y="'+(140-Math.min(90,30+Wt/48000*60))+'" width="'+cl+'" height="'+Math.min(90,30+Wt/48000*60)+'" rx="4" fill="var(--mod)" opacity=".85"/>';
  for(var i=0;i<N;i++){var xx=x0+(blk?0:20)+(i+.5)*cl/N;h+='<path d="M'+xx+' 152V'+(140-Math.min(90,30+Wt/48000*60)-4)+'" stroke="'+(okN&&okW?'var(--go)':'var(--warn)')+'" stroke-width="4" stroke-linecap="round" style="'+(RM?'':'animation:fxin .4s ease '+(i*.06)+'s both')+'"/>'}
  s.innerHTML=h+'<text x="20" y="186" style="font:700 12px var(--font-ui);fill:var(--muted)">Front of trailer</text>';
  $('#se-k',b).innerHTML=kpi('Minimum tie-downs',min,okN?'ok':'bad')+kpi('Aggregate WLL needed',fmt(need)+' lb')+kpi('Aggregate WLL counted',fmt(have)+' lb',okW?'ok':'bad')+kpi('Result',okN&&okW?'Compliant':'Add tie-downs',okN&&okW?'ok':'bad')}
 bindSliders(b,draw)};

/* ---- reefer airflow ---- */
W.reefer=function(el){var b=shell(el,'Reefer airflow lab','Cold air travels along the ceiling and returns along the floor',
 '<div class="seg" id="rf-m" style="margin-bottom:12px"><button type="button" data-v="ok" aria-pressed="true">Correct load</button><button type="button" data-v="top" aria-pressed="false">Stacked to the ceiling</button><button type="button" data-v="wall" aria-pressed="false">Pallet against the unit</button></div>'+
 '<canvas id="rf-c" style="width:100%;height:auto;aspect-ratio:640/230;border-radius:14px;background:var(--surface2);display:block"></canvas><div class="note" id="rf-n"></div>');
 var mode='ok',cv=$('#rf-c',b),ctx=cv.getContext('2d'),P=[],W0=640,H0=230;
 $$('#rf-m button',b).forEach(function(x){x.addEventListener('click',function(){mode=x.getAttribute('data-v');$$('#rf-m button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});note()})});
 var NOTE={ok:'Pallets sit on the floor grooves with a gap below the ceiling and are not pushed against the front bulkhead or rear doors. Air reaches the back and returns under the load: the whole trailer holds setpoint.',top:'Cargo touches the ceiling, so discharge air cannot travel back. It short-cycles near the unit while the rear warms. Keep the load below the load line (usually about 9 in under the ceiling or the chute).',wall:'A pallet blocks the return-air bulkhead. The unit pulls air it just discharged, reads "cold", and the load beyond the first pallets warms. Keep the front of the load off the bulkhead.'};
 function note(){$('#rf-n',b).textContent=NOTE[mode]}note();
 function size(){var r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.width*H0/W0*d;ctx.setTransform(cv.width/W0,0,0,cv.height/H0,0,0)}size();addEventListener('resize',size);
 for(var i=0;i<140;i++)P.push({t:Math.random(),v:.0018+Math.random()*.0016});
 function pos(t){// loop: unit (right) -> ceiling to rear (left) -> down -> floor to front -> up
  var reach=mode==='ok'?1:mode==='top'?.25:.55;var L=560*reach,x1=600,y1=34,yb=196;var seg=[L,yb-y1,L,yb-y1],tot=seg.reduce(function(a,c){return a+c},0),d=t*tot;
  if(d<seg[0])return[x1-d,y1,0];d-=seg[0];if(d<seg[1])return[x1-L,y1+d,1];d-=seg[1];if(d<seg[2])return[x1-L+d,yb,2];d-=seg[2];return[x1,yb-d,3]}
 function frame(){ctx.clearRect(0,0,W0,H0);var css=getComputedStyle(el);
  ctx.fillStyle=css.getPropertyValue('--surface');ctx.fillRect(30,24,580,182);ctx.strokeStyle=css.getPropertyValue('--line2');ctx.lineWidth=2;ctx.strokeRect(30,24,580,182);
  ctx.fillStyle='#0ea5a4';ctx.fillRect(610,40,22,90);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(614,50,14,10);
  var warm=mode==='ok'?0:mode==='top'?.55:.4;var g=ctx.createLinearGradient(30,0,610,0);g.addColorStop(0,'rgba(239,68,68,'+warm*.45+')');g.addColorStop(.6,'rgba(239,68,68,0)');ctx.fillStyle=g;ctx.fillRect(30,24,580,182);
  var top=mode==='top'?26:58;for(var i=0;i<7;i++){var x=mode==='wall'&&i===6?566:70+i*76;ctx.fillStyle='rgba(217,210,138,.92)';ctx.fillRect(x,top,58,192-top);ctx.strokeStyle='rgba(0,0,0,.25)';ctx.strokeRect(x,top,58,192-top);ctx.fillStyle='rgba(15,23,42,.6)';ctx.fillRect(x,192,58,6)}
  P.forEach(function(p){p.t=(p.t+(RM?0:p.v))%1;var q=pos(p.t);ctx.fillStyle=q[2]<2?'rgba(56,189,248,.95)':'rgba(56,189,248,.45)';ctx.beginPath();ctx.arc(q[0],q[1]+(Math.sin(p.t*90)*2),2.4,0,7);ctx.fill()});
  ctx.fillStyle=css.getPropertyValue('--muted');ctx.font='700 11px system-ui';ctx.fillText('REAR DOORS',36,18);ctx.fillText('REEFER UNIT',560,18);requestAnimationFrame(frame)}
 frame()};

/* ---- payment flow ---- */
W.payflow=function(el){var b=shell(el,'Payment timing lab','Same load, three ways to get paid',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 210" id="pf-svg"></svg><div class="kpis" id="pf-k"></div></div><div>'+
 '<label class="f">Invoice amount<input type="number" id="pf-a" value="2500" min="0" step="50"></label>'+
 '<div class="seg" id="pf-m" style="margin-bottom:14px"><button type="button" data-v="std" aria-pressed="true">Standard terms</button><button type="button" data-v="qp" aria-pressed="false">Broker quick pay</button><button type="button" data-v="fac" aria-pressed="false">Factoring</button></div>'+
 slider('pf-d','Days until cash','1','60','1','30',' days')+slider('pf-f','Fee','0','6','0.25','0','%')+
 '<p class="note">Fees and days vary by contract; enter yours. The annualised cost shows what the fee equals as yearly interest compared with waiting for standard terms.</p></div></div>');
 var mode='std',pre={std:[30,0],qp:[2,3],fac:[1,3]};
 $$('#pf-m button',b).forEach(function(x){x.addEventListener('click',function(){mode=x.getAttribute('data-v');$$('#pf-m button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});var p=pre[mode];$('#pf-d',b).value=p[0];$('#pf-f',b).value=p[1];$$('input[type=range]',b).forEach(function(r){r.dispatchEvent(new Event('input'))})})});
 var t0=performance.now();
 function draw(){var A=n($('#pf-a',b).value),D=n($('#pf-d',b).value),F=n($('#pf-f',b).value),fee=A*F/100,net=A-fee,base=30,ann=D<base&&F>0?(F/100)/((base-D)/365)*100:0;
  $('#pf-k',b).innerHTML=kpi('Cash received',money(net),'ok')+kpi('Fee cost',money(fee),fee?'wn':'ok')+kpi('Days to cash',D)+kpi('Annualised cost',F>0&&D<base?fmt(ann,0)+'%':'—',ann>60?'bad':'')}
 var nodes=[['Shipper',70],['Broker',240],[ 'Factor',410],['Carrier',570]];
 function anim(t){var s=$('#pf-svg',b);if(!s.isConnected)return;var D=n($('#pf-d',b).value),ph=RM?0.5:(Math.max(0,t-t0)/4000)%1;var via=mode==='fac';
  var h='<line x1="70" y1="90" x2="570" y2="90" stroke="var(--line2)" stroke-width="4" stroke-dasharray="6 8"/>';
  nodes.forEach(function(nd){var dim=nd[0]==='Factor'&&!via;h+='<g opacity="'+(dim?.3:1)+'"><circle cx="'+nd[1]+'" cy="90" r="30" fill="'+(nd[0]==='Carrier'?'var(--go)':nd[0]==='Factor'?'var(--accent)':'var(--brand)')+'"/><text x="'+nd[1]+'" y="140" text-anchor="middle" style="font:800 12px var(--font-ui);fill:var(--ink)">'+nd[0]+'</text></g>'});
  var path=via?[70,240,410,570]:[70,240,570];var k=ph*(path.length-1),i=Math.min(path.length-2,Math.floor(k)),f=k-i,x=path[i]+(path[i+1]-path[i])*f;
  h+='<g transform="translate('+x+' 90)"><circle r="14" fill="#d9d28a" stroke="#070a08" stroke-width="2"/><text y="5" text-anchor="middle" style="font:900 13px var(--font-ui);fill:#070a08">$</text></g>';
  h+='<rect x="210" y="170" width="220" height="30" rx="10" fill="var(--surface2)"/><text x="320" y="190" text-anchor="middle" style="font:800 13px var(--font-ui);fill:var(--ink)">Day '+Math.max(1,Math.round(ph*D))+' of '+D+'</text>';
  s.innerHTML=h;requestAnimationFrame(anim)}
 bindSliders(b,draw);requestAnimationFrame(anim)};

/* ---- detention ---- */
W.detention=function(el){var b=shell(el,'Detention calculator','Free time, billable time and what to document',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 150" id="dt-svg"></svg><div class="kpis" id="dt-k"></div></div><div>'+
 '<label class="f">Appointment<input type="time" id="dt-ap" value="08:00"></label><label class="f">Arrived and checked in<input type="time" id="dt-ar" value="07:45"></label><label class="f">Departed (signed out)<input type="time" id="dt-dp" value="12:20"></label>'+
 slider('dt-fr','Free time','0','4','0.5','2',' h')+slider('dt-r','Rate per hour','0','150','5','75',' $')+
 '<label class="f" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="dt-q" checked> Bill in quarter hours</label><p class="note">Typical contract terms: the clock starts at the appointment or arrival, whichever is later, and only if the truck was on time. Your rate confirmation decides. Get in and out times on the BOL or a timestamped photo and notify the broker before free time ends.</p></div></div>');
 function tm(v){var p=(v||'0:0').split(':');return n(p[0])*60+n(p[1])}
 function draw(){var ap=tm($('#dt-ap',b).value),ar=tm($('#dt-ar',b).value),dp=tm($('#dt-dp',b).value);if(dp<ar)dp+=1440;var fr=n($('#dt-fr',b).value)*60,r=n($('#dt-r',b).value),late=ar>ap+0;
  var start=Math.max(ap,ar),bill=Math.max(0,dp-start-fr);if($('#dt-q',b).checked)bill=Math.floor(bill/15)*15;var amt=late?0:bill/60*r;
  var mn=Math.min(ap,ar)-30,mx=dp+30,sx=function(t){return 30+(t-mn)/(mx-mn)*580};
  $('#dt-svg',b).innerHTML='<rect x="30" y="60" width="580" height="26" rx="13" fill="var(--surface2)"/>'+
   '<rect x="'+sx(start)+'" y="60" width="'+Math.max(0,sx(Math.min(dp,start+fr))-sx(start))+'" height="26" fill="var(--go)" opacity=".7"/>'+
   (dp>start+fr?'<rect x="'+sx(start+fr)+'" y="60" width="'+(sx(dp)-sx(start+fr))+'" height="26" fill="'+(late?'var(--muted)':'var(--stop)')+'" opacity=".8"/>':'')+
   mark(ap,'Appt',20)+mark(ar,'Arrive',122)+mark(dp,'Depart',122)+'<text x="'+((sx(start)+sx(Math.min(dp,start+fr)))/2)+'" y="78" text-anchor="middle" style="font:800 11px var(--font-ui);fill:#fff">free</text>';
  function mark(t,l,y){return '<path d="M'+sx(t)+' 50v46" stroke="var(--ink)" stroke-width="2"/><text x="'+sx(t)+'" y="'+(y+10)+'" text-anchor="middle" style="font:700 11px var(--font-ui);fill:var(--ink)">'+l+' '+String(Math.floor((t%1440)/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+'</text>'}
  $('#dt-k',b).innerHTML=kpi('On time?',late?'Late':'Yes',late?'bad':'ok')+kpi('Billable time',(bill/60).toFixed(2)+' h')+kpi('Detention due',money(amt),amt>0?'ok':'')}
 bindSliders(b,draw)};

/* ---- claims timeline ---- */
W.claims=function(el){var b=shell(el,'Cargo claim clock','Carmack (49 U.S.C. 14706) and 49 CFR Part 370',
 '<svg class="st" viewBox="0 0 640 170" id="cl-svg"></svg>'+slider('cl-d','Days since delivery','0','800','1','45',' days')+'<div class="kpis" id="cl-k"></div>'+
 '<p class="note">A carrier may not give less than 9 months to file a claim or less than 2 years to sue from the date it disallows the claim in writing. The carrier must acknowledge a claim within 30 days and pay, decline or settle within 120 days, or then report its status in writing every 60 days (49 CFR 370.5 and 370.9). Brokers are not carriers under Carmack; check the contract.</p>');
 var ev=[[0,'Delivery'],[30,'Ack due (30 d after filing)'],[120,'Decision due (120 d)'],[274,'9-month filing window'],[640,'Suit window (2 yr after denial)']];
 function draw(){var d=n($('#cl-d',b).value),sx=function(t){return 30+t/800*580};var h='<rect x="30" y="70" width="580" height="10" rx="5" fill="var(--surface2)"/><rect x="30" y="70" width="'+(sx(d)-30)+'" height="10" rx="5" fill="var(--mod)"/>';
  ev.forEach(function(e,i){var x=sx(e[0]),up=i%2;h+='<circle cx="'+x+'" cy="75" r="8" fill="'+(d>=e[0]?'var(--mod)':'var(--surface)')+'" stroke="var(--mod)" stroke-width="3"/><text x="'+x+'" y="'+(up?110:50)+'" text-anchor="'+(i===0?'start':i===ev.length-1?'end':'middle')+'" style="font:700 11px var(--font-ui);fill:var(--ink)">'+e[1]+'</text>'});
  h+='<g transform="translate('+sx(d)+' 75)"><path d="M-9 -22h18l-9 12z" fill="var(--accent)"/></g>';$('#cl-svg',b).innerHTML=h;
  var file=274-d;$('#cl-k',b).innerHTML=kpi('Filing window left',file>0?file+' days':'Closed (minimum)',file>60?'ok':file>0?'wn':'bad')+kpi('Tip',d<5?'Note exceptions on POD now':d<274?'File in writing with amount':'Check contract and counsel')}
 bindSliders(b,draw)};

/* ---- rate & profit ---- */
W.rate=function(el){var b=shell(el,'Load profit calculator','Rate per mile, cost per mile and true margin',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 200" id="rt-svg"></svg><div class="kpis" id="rt-k"></div></div><div>'+
 '<label class="f">Linehaul rate (all-in) $<input type="number" id="rt-r" value="2600" step="50"></label>'+slider('rt-m','Loaded miles','50','3000','10','1050',' mi')+slider('rt-dh','Deadhead miles','0','500','5','90',' mi')+slider('rt-c','Your cost per mile','0.8','3.5','0.01','1.95',' $')+
 '<label class="f">Accessorials (detention, lumper reimbursed, stops) $<input type="number" id="rt-x" value="0" step="25"></label></div></div>');
 function draw(){var R=n($('#rt-r',b).value),M=n($('#rt-m',b).value),DH=n($('#rt-dh',b).value),C=n($('#rt-c',b).value),X=n($('#rt-x',b).value);
  var rev=R+X,tot=M+DH,cost=tot*C,pr=rev-cost,lr=rev/M,ar=rev/tot,mg=rev?pr/rev*100:0;
  var mx=Math.max(rev,cost)*1.1||1,s=$('#rt-svg',b);s.innerHTML=bar(70,rev,'Revenue','var(--brand)')+bar(250,cost,'Cost (all miles)','var(--accent)')+bar(430,Math.max(0,pr),'Profit',pr>=0?'var(--go)':'var(--stop)');
  function bar(x,v,l,c){var h=v/mx*140;return '<rect x="'+x+'" y="'+(160-h)+'" width="140" height="'+h+'" rx="8" fill="'+c+'" style="transition:all .4s"/><text x="'+(x+70)+'" y="'+(150-h)+'" text-anchor="middle" style="font:800 13px var(--font-ui);fill:var(--ink)">'+money(v)+'</text><text x="'+(x+70)+'" y="185" text-anchor="middle" style="font:700 12px var(--font-ui);fill:var(--muted)">'+l+'</text>'}
  $('#rt-k',b).innerHTML=kpi('Loaded RPM','$'+lr.toFixed(2))+kpi('All-miles RPM','$'+ar.toFixed(2),ar>C?'ok':'bad')+kpi('Profit',money(pr),pr>=0?'ok':'bad')+kpi('Margin',mg.toFixed(1)+'%',mg>15?'ok':mg>0?'wn':'bad')}
 bindSliders(b,draw)};

/* ---- IFTA ---- */
W.ifta=function(el){var b=shell(el,'IFTA return worksheet','Fuel tax follows the miles, not the pump',
 '<table id="if-t"><thead><tr><th>Jurisdiction</th><th>Miles</th><th>Gallons bought there</th><th>Tax rate $/gal (from the IFTA rate matrix)</th><th>Taxable gal</th><th>Net due</th></tr></thead><tbody></tbody></table>'+
 '<div style="display:flex;gap:8px;margin:10px 0"><button class="ls-btn sm" type="button" id="if-add">+ Add jurisdiction</button></div><div class="kpis" id="if-k"></div>'+
 '<p class="note">Fleet MPG = total miles / total gallons. Taxable gallons in each jurisdiction = its miles / fleet MPG. Net = taxable gallons x rate minus tax already paid at the pump there. Rates change every quarter: take them from the official IFTA tax-rate matrix for the quarter you file.</p>');
 var rows=[['IL',620,95,0.0],['IN',310,40,0.0],['OH',480,110,0.0]];
 function render(){$('tbody',b).innerHTML=rows.map(function(r,i){return '<tr><td><input type="text" value="'+esc(r[0])+'" data-i="'+i+'" data-k="0" style="width:70px;height:36px;border-radius:8px;border:1px solid var(--line2);background:var(--surface);color:var(--ink);padding:0 8px"></td>'+[1,2,3].map(function(k){return '<td><input type="number" step="'+(k===3?'0.001':'1')+'" value="'+r[k]+'" data-i="'+i+'" data-k="'+k+'" style="width:100px;height:36px;border-radius:8px;border:1px solid var(--line2);background:var(--surface);color:var(--ink);padding:0 8px"></td>'}).join('')+'<td class="tg"></td><td class="nd"></td></tr>'}).join('');
  $$('tbody input',b).forEach(function(i){i.addEventListener('input',function(){rows[i.getAttribute('data-i')][i.getAttribute('data-k')]=i.type==='number'?n(i.value):i.value;calc()})});calc()}
 function calc(){var M=rows.reduce(function(a,r){return a+n(r[1])},0),G=rows.reduce(function(a,r){return a+n(r[2])},0),mpg=G?M/G:0,tot=0;
  $$('tbody tr',b).forEach(function(tr,i){var r=rows[i],tg=mpg?n(r[1])/mpg:0,nd=(tg-n(r[2]))*n(r[3]);tot+=nd;$('.tg',tr).textContent=fmt(tg,1);$('.nd',tr).textContent=money(nd)});
  $('#if-k',b).innerHTML=kpi('Total miles',fmt(M))+kpi('Total gallons',fmt(G))+kpi('Fleet MPG',mpg.toFixed(2))+kpi('Net due (refund if negative)',money(tot),tot>0?'wn':'ok')}
 $('#if-add',b).addEventListener('click',function(){rows.push(['',0,0,0]);render()});render()};

/* ---- CVSA inspection levels ---- */
W.cvsa=function(el){var L=[['I','North American Standard full inspection','Driver documents (CDL, medical card, HOS/ELD, hazmat papers) plus a full vehicle inspection including going under the vehicle: brakes, coupling, lights, tires, steering, suspension, frame, securement.'],
 ['II','Walk-around driver and vehicle','The same driver checks plus a vehicle check of everything that can be seen without going underneath.'],['III','Driver-only','Credentials, record of duty status, medical card, Clearinghouse and permits. No vehicle check.'],
 ['IV','Special inspection','A one-time check of a single item, usually for a study or to verify a trend.'],['V','Vehicle-only','A full vehicle inspection without the driver present, often at a terminal during a compliance review.'],
 ['VI','Enhanced inspection for radioactive shipments','Highway route-controlled quantities of radioactive material; includes enhanced out-of-service criteria.'],['VII','Jurisdictional mandated','Inspections a state requires that do not fit another level, such as school buses or intrastate programs.'],['VIII','Electronic inspection','Wireless data exchange with the vehicle while it moves, with no officer interaction.']];
 var b=shell(el,'CVSA inspection levels','Tap a level to see what the officer checks','<div class="seg" id="cv-s" style="margin-bottom:14px">'+L.map(function(l,i){return '<button type="button" aria-pressed="'+(i===0)+'" data-i="'+i+'">Level '+l[0]+'</button>'}).join('')+'</div><div id="cv-o" class="tdef" style="min-height:96px"></div><p class="note">Out-of-service criteria are published by CVSA each April 1. A driver or vehicle placed out of service may not move until the condition is fixed.</p>');
 function sh(i){var l=L[i];$('#cv-o',b).innerHTML='<b>Level '+l[0]+': '+esc(l[1])+'</b><br>'+esc(l[2]);$$('#cv-s button',b).forEach(function(x,j){x.setAttribute('aria-pressed',j===i)})}
 $$('#cv-s button',b).forEach(function(x){x.addEventListener('click',function(){sh(+x.getAttribute('data-i'))})});sh(0)};

/* ---- hazard classes ---- */
W.hazclass=function(el){var C=[['1','Explosives','#f97316','Divisions 1.1-1.6, from mass-explosion hazard (1.1) to extremely insensitive articles (1.6).'],['2','Gases','#22c55e','2.1 flammable gas, 2.2 non-flammable non-poisonous gas, 2.3 gas poisonous by inhalation.'],
 ['3','Flammable liquids','#ef4444','Flash point of not more than 60 °C (140 °F); combustible liquids are a related, lighter-regulated group in bulk.'],['4','Flammable solids','#ef4444','4.1 flammable solid, 4.2 spontaneously combustible, 4.3 dangerous when wet.'],
 ['5','Oxidizers and organic peroxides','#eab308','5.1 oxidizer, 5.2 organic peroxide.'],['6','Poisons and infectious substances','#e5e7eb','6.1 poisonous (toxic) material, 6.2 infectious substance.'],['7','Radioactive','#facc15','Radioactive material; highway route-controlled quantities need special routing and Level VI inspections.'],
 ['8','Corrosives','#e5e7eb','Materials that destroy skin or corrode steel or aluminium.'],['9','Miscellaneous','#e5e7eb','Hazards not covered elsewhere, such as lithium batteries, elevated-temperature materials and environmentally hazardous substances.']];
 var b=shell(el,'The nine hazard classes','49 CFR 173.2; tap a class','<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:10px" id="hz-g">'+C.map(function(c,i){return '<button type="button" data-i="'+i+'" style="aspect-ratio:1;border:0;background:none;cursor:pointer;padding:0"><svg viewBox="0 0 100 100" style="width:100%"><path d="M50 4L96 50 50 96 4 50z" fill="'+c[2]+'" stroke="#070a08" stroke-width="3"/><text x="50" y="58" text-anchor="middle" style="font:900 22px var(--font-ui);fill:#070a08">'+c[0]+'</text></svg></button>'}).join('')+'</div><div class="tdef" id="hz-o"></div><p class="note">Colours here are simplified for learning. Use the exact label and placard specifications in 49 CFR 172 Subparts E and F, and the Hazardous Materials Table (172.101) for every shipment.</p>');
 $$('#hz-g button',b).forEach(function(x){x.addEventListener('click',function(){var c=C[+x.getAttribute('data-i')];$('#hz-o',b).innerHTML='<b>Class '+c[0]+': '+c[1]+'</b><br>'+esc(c[3])})});$('#hz-g button',b).click()};

/* ---- HOS sample day ---- */
W.hosday=function(el){var S=[['ON',0.5,'Pre-trip inspection'],['D',4.5,'Drive'],['OFF',0.5,'30-minute break'],['D',3,'Drive'],['ON',1.5,'Unload at receiver'],['D',3.5,'Drive to the next shipper'],['OFF',10,'10-hour break']];
 var b=shell(el,'A legal day under the property-carrying rules','49 CFR 395.3: 11-hour driving, 14-hour window, 30-minute break',
 '<svg class="st" viewBox="0 0 640 170" id="hd-svg"></svg><div class="kpis" id="hd-k"></div><div style="margin-top:10px"><button class="ls-btn sm" type="button" id="hd-p">▶ Play the day</button></div><p class="note">The 30-minute break is required after 8 cumulative hours of driving and can be on-duty not driving, off duty or sleeper. Try the full simulator in Study tools.</p>');
 var tot=S.reduce(function(a,s){return a+s[1]},0),t=0,timer=null;
 function draw(){var sx=function(h){return 20+h/tot*600},x=0,h='',dr=0,win=0,since=0;var col={ON:'var(--accent)',D:'var(--go)',OFF:'var(--muted)'},row={OFF:30,D:90,ON:120};
  ['OFF','SB','D','ON'].forEach(function(r,i){h+='<text x="0" y="'+(34+i*30)+'" style="font:700 10px var(--font-ui);fill:var(--muted)">'+r+'</text><line x1="20" x2="620" y1="'+(30+i*30)+'" y2="'+(30+i*30)+'" stroke="var(--line)"/>'});
  S.forEach(function(s){var a=x,e=Math.min(t,x+s[1]);if(e>a){h+='<rect x="'+sx(a)+'" y="'+(row[s[0]]-8)+'" width="'+(sx(e)-sx(a))+'" height="16" rx="4" fill="'+col[s[0]]+'"/>';if(s[0]==='D'){dr+=e-a;since+=e-a}else if(s[1]>=.5&&e-a>=.5)since=0;if(s[0]!=='OFF'||s[1]<10)win=e}x+=s[1]});
  h+='<line x1="'+sx(t)+'" x2="'+sx(t)+'" y1="18" y2="140" stroke="var(--brand)" stroke-width="2"/>';$('#hd-svg',b).innerHTML=h;
  var cur=S.reduce(function(a,s,i){return a.x<=t?{x:a.x+s[1],s:s}:a},{x:0,s:S[0]}).s;
  $('#hd-k',b).innerHTML=kpi('Driving used',dr.toFixed(1)+' / 11 h',dr>11?'bad':'ok')+kpi('Window used',Math.min(win,14).toFixed(1)+' / 14 h',win>14?'bad':'ok')+kpi('Driving since break',since.toFixed(1)+' / 8 h',since>8?'bad':'ok')+kpi('Now',cur[2])}
 $('#hd-p',b).addEventListener('click',function(){if(timer){clearInterval(timer);timer=null;this.textContent='▶ Play the day';return}this.textContent='❚❚ Pause';if(t>=tot)t=0;var me=this;timer=setInterval(function(){t=Math.min(tot,t+.1);draw();if(t>=tot){clearInterval(timer);timer=null;me.textContent='▶ Replay'}},RM?120:40)});
 t=tot;draw()};

/* ---- load lifecycle ---- */
W.lifecycle=function(el){var ST=[['Tender','Shipper sends the load to a broker or carrier: lanes, dates, commodity, weight, equipment.','Load tender / EDI 204'],['Book','Broker vets the carrier and sends a rate confirmation; the carrier signs it.','Rate confirmation, carrier packet'],
 ['Dispatch','Dispatcher assigns a legal driver and unit, plans hours, fuel and appointments.','Dispatch sheet, ELD hours'],['Pickup','Driver checks the freight, counts, seals and signs the BOL.','Bill of lading, seal number'],
 ['In transit','Tracking updates, check calls, exceptions and appointment changes.','ELD/GPS tracking, check calls'],['Deliver','Receiver unloads, notes exceptions and signs the proof of delivery.','POD (signed BOL), lumper receipt'],
 ['Invoice','Carrier sends invoice with rate confirmation and POD, or submits to its factor.','Invoice, rate con, POD'],['Paid','Broker pays per terms or quick pay; shipper pays the broker.','ACH remittance']];
 var b=shell(el,'Life of a load','From tender to cash, with the paper that proves each step','<svg class="st" viewBox="0 0 640 190" id="lc-svg"></svg><div class="tdef" id="lc-o"></div><div style="margin-top:10px;display:flex;gap:8px"><button class="ls-btn sm" type="button" id="lc-p">▶ Play</button></div>');
 var i=0,timer=null;function draw(){var h='<path d="M40 100 C140 20 200 170 320 100 S500 30 600 100" fill="none" stroke="var(--line2)" stroke-width="6" stroke-linecap="round"/>';var pts=ST.map(function(_,k){var t=k/(ST.length-1);return pt(t)});
  function pt(t){var a=[[40,100],[140,20],[200,170],[320,100]],c=[[320,100],[440,30],[500,30],[600,100]];var P=t<.5?a:c,u=t<.5?t*2:(t-.5)*2;var m=1-u;return[m*m*m*P[0][0]+3*m*m*u*P[1][0]+3*m*u*u*P[2][0]+u*u*u*P[3][0],m*m*m*P[0][1]+3*m*m*u*P[1][1]+3*m*u*u*P[2][1]+u*u*u*P[3][1]]}
  pts.forEach(function(p,k){h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(k===i?16:11)+'" fill="'+(k<=i?'var(--mod)':'var(--surface)')+'" stroke="var(--mod)" stroke-width="3" style="transition:all .3s"/><text x="'+p[0]+'" y="'+(p[1]+(k%2?34:-24))+'" text-anchor="middle" style="font:800 11px var(--font-ui);fill:var(--ink)">'+ST[k][0]+'</text>'});
  var p=pts[i];h+='<g transform="translate('+(p[0]-17)+' '+(p[1]-11)+')" style="color:#d9d28a">'+TRUCK.replace('<svg ','<svg width="34" height="22" ')+'</g>';$('#lc-svg',b).innerHTML=h;
  $('#lc-o',b).innerHTML='<b>'+(i+1)+'. '+ST[i][0]+'</b>: '+esc(ST[i][1])+'<br><span style="font:700 13px var(--font-ui);color:var(--mod)">Paper trail: '+esc(ST[i][2])+'</span>'}
 $('#lc-svg',b).addEventListener('click',function(e){var r=this.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*640;i=Math.max(0,Math.min(ST.length-1,Math.round((x-40)/560*(ST.length-1))));draw()});
 $('#lc-p',b).addEventListener('click',function(){var me=this;if(timer){clearInterval(timer);timer=null;me.textContent='▶ Play';return}me.textContent='❚❚ Pause';if(i===ST.length-1)i=0;draw();timer=setInterval(function(){if(i>=ST.length-1){clearInterval(timer);timer=null;me.textContent='▶ Replay';return}i++;draw()},RM?3000:1800)});draw()};

/* ---- LTL density and class ---- */
W.density=function(el){var TIERS=[[0,1,400],[1,2,300],[2,4,250],[4,6,175],[6,8,125],[8,10,100],[10,12,92.5],[12,15,85],[15,22.5,70],[22.5,30,65],[30,35,60],[35,50,55],[50,1e9,50]];
 var b=shell(el,'LTL density and class lab','The 13-tier NMFC density scale (Docket 2025-1, effective July 19, 2025)',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 240" id="dn-svg"></svg><div class="kpis" id="dn-k"></div></div><div>'+
 slider('dn-l','Length','20','96','1','48',' in')+slider('dn-w','Width','20','96','1','40',' in')+slider('dn-h','Height (pallet included)','10','96','1','50',' in')+slider('dn-p','Weight (pallet included)','50','3000','10','600',' lb')+
 '<p class="note">Density = pounds / (L x W x H / 1,728). Measure the finished handling unit at its extreme points. Items with handling, stowability or liability provisions can carry a different class: always confirm the NMFC item.</p></div></div>');
 function cls(d){for(var i=0;i<TIERS.length;i++)if(d<TIERS[i][1])return i;return 12}
 function draw(){var L=n($('#dn-l',b).value),Wd=n($('#dn-w',b).value),H=n($('#dn-h',b).value),P=n($('#dn-p',b).value);var cf=L*Wd*H/1728,d=P/cf,i=cls(d),t=TIERS[i];
  var s=$('#dn-svg',b),sc=Math.min(2.6,240/(L+Wd*.55),190/(H+Wd*.33)),bx=20,by=226,w=L*sc,h=H*sc,dp=Wd*.55*sc;
  var hh='<rect x="'+(bx-6)+'" y="'+by+'" width="'+(w+dp+12)+'" height="8" rx="2" fill="var(--i-f,#97a59c)"/>';
  hh+='<path d="M'+bx+' '+by+'v-'+h+'h'+w+'v'+h+'z" fill="var(--mod)" opacity=".9" style="transition:all .3s"/>';
  hh+='<path d="M'+bx+' '+(by-h)+'l'+dp+' -'+dp*.6+'h'+w+'l-'+dp+' '+dp*.6+'z" fill="var(--mod2)" opacity=".85"/>';
  hh+='<path d="M'+(bx+w)+' '+by+'v-'+h+'l'+dp+' -'+dp*.6+'v'+h+'z" fill="var(--modd)" opacity=".7"/>';
  for(var k=1;k<4;k++)hh+='<path d="M'+bx+' '+(by-h*k/4)+'h'+w+'" stroke="rgba(255,255,255,.35)" stroke-width="1"/>';
  hh+='<text x="'+(bx+w/2)+'" y="'+(by-h/2+5)+'" text-anchor="middle" style="font:800 14px var(--font-ui);fill:#fff">'+fmt(P)+' lb</text>';
  // tier scale
  var x0=318,y0=8,rowH=17.6;TIERS.forEach(function(r,k){var on=k===i,y=y0+k*rowH;hh+='<rect x="'+x0+'" y="'+y+'" width="'+(on?316:300)+'" height="'+(rowH-3)+'" rx="5" fill="'+(on?'var(--mod)':'var(--surface2)')+'" style="transition:all .3s"/>'+
   '<text x="'+(x0+10)+'" y="'+(y+10.8)+'" style="font:700 11px var(--font-ui);fill:'+(on?'#fff':'var(--muted)')+'">'+(r[1]>1e8?r[0]+'+ PCF':r[0]+' - <'+r[1]+' PCF')+'</text><text x="'+(x0+(on?306:290))+'" y="'+(y+10.8)+'" text-anchor="end" style="font:800 11.5px var(--font-ui);fill:'+(on?'#fff':'var(--ink)')+'">Class '+r[2]+'</text>'});
  s.innerHTML=hh;
  var nxt=i<12?TIERS[i+1]:null,needH=nxt?Math.floor(P/(nxt[0]*L*Wd/1728)):0;
  $('#dn-k',b).innerHTML=kpi('Cube',fmt(cf,1)+' ft³')+kpi('Density',fmt(d,2)+' PCF','ok')+kpi('Density class',t[2],'ok')+kpi('Next class down',nxt&&needH>=10?'Class '+nxt[2]+' at ≤'+needH+' in tall':'Densest tier','')}
 bindSliders(b,draw)};

/* ---- demurrage and per diem clock ---- */
W.dnd=function(el){var b=shell(el,'Demurrage and per diem clock','See where free time ends and charges start',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 170" id="dd-svg"></svg><div class="kpis" id="dd-k"></div></div><div>'+
 slider('dd-tf','Terminal free days','0','10','1','4',' d')+slider('dd-tu','Days in terminal before pickup','0','20','1','7',' d')+slider('dd-dr','Demurrage rate','50','500','10','200',' $/d')+
 slider('dd-of','Free days outside (per diem)','0','10','1','4',' d')+slider('dd-ou','Days out until the empty is returned','1','25','1','9',' d')+slider('dd-pr','Per diem rate','50','400','5','150',' $/d')+
 slider('dd-iv','Invoice issued N days after the last charge','1','90','1','20',' d')+
 '<p class="note">Rates and free time come from the carrier or terminal tariff, contract or UIIA addendum. Under 46 CFR 541.7, an invoice issued more than 30 days after the charge was last incurred does not have to be paid.</p></div></div>');
 function draw(){var tf=n($('#dd-tf',b).value),tu=n($('#dd-tu',b).value),dr=n($('#dd-dr',b).value),of=n($('#dd-of',b).value),ou=n($('#dd-ou',b).value),pr=n($('#dd-pr',b).value),iv=n($('#dd-iv',b).value);
  var dem=Math.max(0,tu-tf),pd=Math.max(0,ou-of),tot=tu+ou,sc=580/Math.max(10,tot),x=30,h='';
  for(var d=0;d<tot;d++){var inT=d<tu,free=inT?d<tf:(d-tu)<of,col=free?'var(--go)':inT?'var(--stop)':'#d9d28a';
   h+='<rect x="'+(x+d*sc+1)+'" y="52" width="'+(sc-2)+'" height="34" rx="4" fill="'+col+'" opacity="'+(free?.55:.9)+'" style="'+(RM?'':'animation:fxin .3s ease '+(d*.03)+'s both')+'"/>'}
  h+='<path d="M'+(x+tu*sc)+' 40v58" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 4"/><text x="'+(x+tu*sc)+'" y="34" text-anchor="middle" style="font:800 11px var(--font-ui);fill:var(--ink)">Out-gate</text>';
  h+='<text x="'+(x)+'" y="118" style="font:700 11px var(--font-ui);fill:var(--muted)">Discharge</text><text x="'+(x+tot*sc)+'" y="118" text-anchor="end" style="font:700 11px var(--font-ui);fill:var(--muted)">Empty returned</text>';
  [['var(--go)','Free time'],['var(--stop)','Demurrage (in terminal)'],['#d9d28a','Per diem (outside)']].forEach(function(l,k){h+='<rect x="'+(30+k*190)+'" y="140" width="14" height="14" rx="3" fill="'+l[0]+'"/><text x="'+(50+k*190)+'" y="152" style="font:700 11px var(--font-ui);fill:var(--ink)">'+l[1]+'</text>'});
  $('#dd-svg',b).innerHTML=h;var ok=iv<=30;
  $('#dd-k',b).innerHTML=kpi('Demurrage days',dem,dem?'bad':'ok')+kpi('Demurrage',money(dem*dr),dem?'bad':'ok')+kpi('Per diem days',pd,pd?'wn':'ok')+kpi('Per diem',money(pd*pr),pd?'wn':'ok')+kpi('Total',money(dem*dr+pd*pr),dem+pd?'bad':'ok')+kpi('Invoice timing',ok?'Payable if complete':'Not payable (over 30 days)',ok?'':'bad')}
 bindSliders(b,draw)};

/* ---- pallets per trailer ---- */
W.pallets=function(el){var b=shell(el,'Trailer loading plan','Floor positions vs. weight: which runs out first?',
 '<div class="seg" id="pl-t" style="margin-bottom:10px"><button type="button" data-v="630" aria-pressed="true">53 ft van</button><button type="button" data-v="570" aria-pressed="false">48 ft van</button></div>'+
 '<div class="seg" id="pl-o" style="margin-bottom:12px"><button type="button" data-v="s" aria-pressed="true">Straight (48 in along)</button><button type="button" data-v="t" aria-pressed="false">Turned (40 in along)</button></div>'+
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 660 170" id="pl-svg"></svg><div class="kpis" id="pl-k"></div></div><div>'+
 slider('pl-w','Weight per pallet','200','2500','25','1200',' lb')+slider('pl-m','Maximum cargo weight','20000','46000','500','44000',' lb')+
 '<p class="note">Assumes about 630 in (53 ft) or 570 in (48 ft) of usable length and at least 96 in of inside width, two pallets across. Real trailers vary; heavy loads must also respect axle limits (see the axle lab).</p></div></div>');
 var Ln=630,o='s';function seg(id,set){$$('#'+id+' button',b).forEach(function(x){x.addEventListener('click',function(){set(x.getAttribute('data-v'));$$('#'+id+' button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()})})}
 seg('pl-t',function(v){Ln=+v});seg('pl-o',function(v){o=v});
 function draw(){var pl=o==='s'?48:40,pw=o==='s'?40:48,rows=Math.floor(Ln/pl),pos=rows*2,wt=n($('#pl-w',b).value),mx=n($('#pl-m',b).value),byW=Math.floor(mx/wt),load=Math.min(pos,byW);
  var sc=600/630,x0=20,y0=30,h='<rect x="'+x0+'" y="'+y0+'" width="'+(Ln*sc)+'" height="'+(100*sc+6)+'" rx="6" fill="var(--surface2)" stroke="var(--line2)" stroke-width="2"/><rect x="'+(x0+Ln*sc)+'" y="'+(y0+20)+'" width="10" height="60" rx="3" fill="var(--muted)"/>';
  var k=0;for(var r=0;r<rows;r++)for(var c=0;c<2;c++){var on=k<load;h+='<rect x="'+(x0+4+r*pl*sc)+'" y="'+(y0+4+c*pw*sc*(o==='s'?1.2:1))+'" width="'+(pl*sc-3)+'" height="'+(pw*sc*(o==='s'?1.2:1)-3)+'" rx="3" fill="'+(on?'var(--mod)':'transparent')+'" stroke="'+(on?'var(--modd)':'var(--line2)')+'" stroke-dasharray="'+(on?'':'4 3')+'" style="'+(RM||!on?'':'animation:fxin .35s ease '+(k*.025)+'s both')+'"/>';k++}
  h+='<text x="'+x0+'" y="20" style="font:700 11px var(--font-ui);fill:var(--muted)">Rear doors</text><text x="'+(x0+Ln*sc)+'" y="20" text-anchor="end" style="font:700 11px var(--font-ui);fill:var(--muted)">Nose</text>';
  h+='<text x="'+x0+'" y="160" style="font:700 11px var(--font-ui);fill:var(--muted)">Filled = loaded pallets · dashed = free floor positions</text>';$('#pl-svg',b).innerHTML=h;
  $('#pl-k',b).innerHTML=kpi('Floor positions',pos)+kpi('Allowed by weight',byW)+kpi('Pallets you can load',load,'ok')+kpi('Cargo weight',fmt(load*wt)+' lb',load*wt>mx?'bad':'ok')+kpi('Limited by',byW<pos?'Weight':'Floor space',byW<pos?'wn':'')}
 bindSliders(b,draw)};

/* ---- Incoterms 2020 ---- */
W.incoterms=function(el){var ST=['Load at seller','Export clearance','Pre-carriage','Origin terminal / on board','Main carriage','Destination terminal','Import clearance and duties','On-carriage','Unload at buyer'];
 // costs: S seller / B buyer per stage; r = stage index before which risk passes
 var R={EXW:['BBBBBBBBB',0,'Any mode','The buyer collects at the seller\'s door, not loaded. Lowest seller obligation; the buyer handles export clearance too.'],
  FCA:['SSSBBBBBB',3,'Any mode','The seller delivers to the buyer\'s carrier at the named place (here, the origin terminal) cleared for export. Recommended for containers.'],
  CPT:['SSSSSBBBB',2,'Any mode','The seller pays carriage to the destination named, but risk passed when the goods were handed to the first carrier.'],
  CIP:['SSSSSBBBB',2,'Any mode','Like CPT, plus the seller buys all-risks insurance (ICC A) for the buyer.'],
  DAP:['SSSSSSBSB',8,'Any mode','The seller delivers to the buyer\'s place ready for unloading; the buyer clears import and pays duties.'],
  DPU:['SSSSSSBSS',9,'Any mode','The only rule where the seller unloads at destination; risk passes after unloading.'],
  DDP:['SSSSSSSSB',8,'Any mode','Maximum seller obligation: the seller also clears import and pays duties and taxes.'],
  FAS:['SSSBBBBBB',3,'Sea and inland waterway','Risk passes when the goods are alongside the vessel at the port of shipment.'],
  FOB:['SSSSBBBBB',4,'Sea and inland waterway','Risk passes once the goods are on board the vessel; the buyer pays ocean freight.'],
  CFR:['SSSSSBBBB',4,'Sea and inland waterway','The seller pays ocean freight, but risk passed when the goods went on board.'],
  CIF:['SSSSSBBBB',4,'Sea and inland waterway','Like CFR, plus the seller buys minimum insurance (ICC C) for the buyer.']};
 var keys=Object.keys(R),cur='FCA';
 var b=shell(el,'Incoterms 2020 explorer','Who pays each stage, and where risk passes',
 '<div class="seg lg-terms" id="ic-t" style="margin-bottom:12px;flex-wrap:wrap">'+keys.map(function(k){return '<button type="button" data-v="'+k+'" aria-pressed="'+(k===cur)+'">'+k+'</button>'}).join('')+'</div>'+
 '<svg class="st" viewBox="0 0 660 230" id="ic-svg"></svg><div class="tdef" id="ic-o"></div>');
 $$('#ic-t button',b).forEach(function(x){x.addEventListener('click',function(){cur=x.getAttribute('data-v');$$('#ic-t button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()})});
 var t0=performance.now();
 function draw(){var r=R[cur],h='',gap=72,x0=40;
  h+='<path d="M'+x0+' 104H'+(x0+gap*8)+'" stroke="var(--line2)" stroke-width="6" stroke-linecap="round"/>';
  var rx=r[1]===0?x0-28:r[1]===9?x0+gap*8+28:x0+gap*(r[1]-.5);
  h+='<rect x="'+Math.min(rx,x0+gap*8+28)+'" y="40" width="'+Math.max(0,x0+gap*8+40-rx)+'" height="128" rx="14" fill="var(--mod)" opacity=".08"/>';
  for(var i=0;i<9;i++){var s=r[0][i]==='S',x=x0+gap*i;h+='<circle cx="'+x+'" cy="104" r="20" fill="'+(s?'var(--ink)':'var(--mod)')+'" style="transition:all .3s"/><text x="'+x+'" y="109" text-anchor="middle" style="font:800 13px var(--font-ui);fill:#fff">'+(s?'S':'B')+'</text>';
   var lines=ST[i].split(' ');var l1=lines.slice(0,2).join(' '),l2=lines.slice(2).join(' ');h+='<text x="'+x+'" y="'+(i%2?150:60)+'" text-anchor="middle" style="font:700 10px var(--font-ui);fill:var(--ink)">'+l1+'</text>'+(l2?'<text x="'+x+'" y="'+(i%2?163:73)+'" text-anchor="middle" style="font:700 10px var(--font-ui);fill:var(--ink)">'+l2+'</text>':'')}
  h+='<path d="M'+rx+' 28V184" stroke="var(--stop)" stroke-width="3" stroke-dasharray="6 5"/><g transform="translate('+rx+' 20)"><rect x="-58" y="-12" width="116" height="20" rx="10" fill="var(--stop)"/><text y="3" text-anchor="middle" style="font:800 10.5px var(--font-ui);fill:#fff">Risk passes here</text></g>';
  h+='<g id="ic-mv"><rect x="-13" y="-9" width="26" height="18" rx="4" fill="#d9d28a" stroke="var(--ink)" stroke-width="1.5"/></g>';
  h+='<rect x="40" y="200" width="14" height="14" rx="7" fill="var(--ink)"/><text x="60" y="211" style="font:700 11px var(--font-ui);fill:var(--ink)">Seller pays</text><rect x="160" y="200" width="14" height="14" rx="7" fill="var(--mod)"/><text x="180" y="211" style="font:700 11px var(--font-ui);fill:var(--ink)">Buyer pays</text><text x="300" y="211" style="font:700 11px var(--font-ui);fill:var(--muted)">Shaded area: buyer carries the risk</text>';
  $('#ic-svg',b).innerHTML=h;$('#ic-o',b).innerHTML='<b>'+cur+'</b> · '+r[2]+'<br>'+esc(r[3])}
 function anim(t){var g=$('#ic-mv',b);if(!b.isConnected)return;if(g){var p=RM?.5:(Math.max(0,t-t0)/7000)%1;g.setAttribute('transform','translate('+(40+576*p)+' 104)')}requestAnimationFrame(anim)}
 draw();requestAnimationFrame(anim)};

/* ---- EV vs diesel energy cost ---- */
W.evcost=function(el){var b=shell(el,'Diesel vs. battery-electric energy cost','Enter your own prices; defaults are examples, not quotes',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 190" id="ev-svg"></svg><div class="kpis" id="ev-k"></div></div><div>'+
 slider('ev-dp','Diesel price','2.5','8','0.01','5.47',' $/gal')+slider('ev-mpg','Diesel truck fuel economy','4','10','0.1','6.5',' mpg')+
 slider('ev-kp','Electricity price (charging)','0.08','0.8','0.01','0.25',' $/kWh')+slider('ev-kpm','Electric truck energy use','1','3.5','0.05','2.0',' kWh/mi')+slider('ev-mi','Miles per year','10000','150000','1000','60000',' mi')+
 '<p class="note">Energy cost only. A full comparison adds the purchase price, incentives, charger installation, maintenance, payload loss, range and charging time.</p></div></div>');
 function draw(){var dp=n($('#ev-dp',b).value),mpg=n($('#ev-mpg',b).value),kp=n($('#ev-kp',b).value),kpm=n($('#ev-kpm',b).value),mi=n($('#ev-mi',b).value);
  var dc=dp/mpg,ec=kp*kpm,mx=Math.max(dc,ec,.01),h='';
  [['Diesel',dc,'var(--ink)'],['Battery-electric',ec,'var(--mod)']].forEach(function(r,i){var w=r[1]/mx*440,y=36+i*70;h+='<text x="20" y="'+(y+24)+'" style="font:800 13px var(--font-ui);fill:var(--ink)">'+r[0]+'</text><rect x="150" y="'+y+'" width="'+w+'" height="38" rx="10" fill="'+r[2]+'" style="transition:width .4s"/><text x="'+(158+w)+'" y="'+(y+25)+'" style="font:800 14px var(--font-ui);fill:var(--ink)">$'+r[1].toFixed(3)+'/mi</text>'});
  $('#ev-svg',b).innerHTML=h;var diff=(dc-ec)*mi;
  $('#ev-k',b).innerHTML=kpi('Diesel energy',money(dc*mi)+'/yr')+kpi('Electric energy',money(ec*mi)+'/yr')+kpi(diff>=0?'Electric saves':'Diesel saves',money(Math.abs(diff))+'/yr',diff>=0?'ok':'wn')+kpi('Break-even electricity','$'+(dc/kpm).toFixed(2)+'/kWh')}
 bindSliders(b,draw)};

/* ---- diesel dashboard (EIA) ---- */
W.diesel=function(el){
 var MON={lab:['2024-01','2024-02','2024-03','2024-04','2024-05','2024-06','2024-07','2024-08','2024-09','2024-10','2024-11','2024-12','2025-01','2025-02','2025-03','2025-04','2025-05','2025-06','2025-07','2025-08','2025-09','2025-10','2025-11','2025-12','2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07','2026-08','2026-09','2026-10','2026-11'],
  v:[3.854,4.044,4.022,4.002,3.822,3.722,3.810,3.700,3.558,3.585,3.522,3.494,3.634,3.675,3.585,3.567,3.499,3.599,3.779,3.744,3.748,3.679,3.822,3.615,3.523,3.722,4.921,5.501,5.600,5.024,4.955,5.462,6.291,6.252,5.905]};
 var WK={lab:['2026-10-26','2026-11-02','2026-11-09','2026-11-16','2026-11-23','2026-11-30'],v:[6.352,6.292,6.127,5.937,5.695,5.474]},src='Snapshot: EIA release of December 1, 2026';
 var b=shell(el,'U.S. diesel price dashboard','EIA retail diesel, dollars per gallon including taxes',
 '<div class="seg" id="dz-m" style="margin-bottom:10px"><button type="button" data-v="m" aria-pressed="true">Monthly 2024-2026</button><button type="button" data-v="w" aria-pressed="false">Latest weeks</button></div>'+
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 260" id="dz-svg"></svg><div class="kpis" id="dz-k"></div><p class="note" id="dz-src"></p></div><div>'+
 '<h5 style="margin:0 0 8px;font:800 14px var(--font-ui)">Fuel surcharge calculator</h5>'+'<label class="f">Contract base price ($/gal)<input type="number" id="dz-b" value="1.25" min="0" max="6" step="0.01"></label>'+slider('dz-g','Contract MPG','4','8','0.1','6',' mpg')+slider('dz-mi','Loaded miles','50','3000','10','650',' mi')+
 '<div class="kpis" id="dz-f"></div>'+
 '<details style="margin-top:12px"><summary style="cursor:pointer;font:700 13px var(--font-ui)">Update live from EIA</summary><p class="note">Get a free API key at eia.gov/opendata, paste it here and press Update. The key stays in this browser.</p>'+
 '<div style="display:flex;gap:8px"><input id="dz-key" type="password" placeholder="EIA API key" style="flex:1;min-width:0" autocomplete="off"><button class="ls-btn sm" type="button" id="dz-up">Update</button></div><p class="note" id="dz-st"></p></details></div></div>');
 var mode='m';$$('#dz-m button',b).forEach(function(x){x.addEventListener('click',function(){mode=x.getAttribute('data-v');$$('#dz-m button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()})});
 try{var sk=localStorage.getItem('lp-eia');if(sk)$('#dz-key',b).value=sk}catch(e){}
 function latest(){return {v:WK.v[WK.v.length-1],p:WK.v[WK.v.length-2],d:WK.lab[WK.lab.length-1]}}
 function draw(){var D=mode==='m'?MON:WK,v=D.v,N=v.length,lo=Math.floor(Math.min.apply(null,v)*2)/2-.25,hi=Math.ceil(Math.max.apply(null,v)*2)/2+.25,X=function(i){return 56+i*(560/(N-1))},Y=function(y){return 220-(y-lo)/(hi-lo)*190};
  var h='';for(var g=Math.ceil(lo*2)/2;g<=hi;g+=.5){h+='<path d="M56 '+Y(g)+'H620" stroke="var(--line)" stroke-width="1"/><text x="48" y="'+(Y(g)+4)+'" text-anchor="end" style="font:700 10px var(--font-ui);fill:var(--muted)">$'+g.toFixed(2)+'</text>'}
  var pts=v.map(function(y,i){return X(i)+','+Y(y)}).join(' ');
  h+='<defs><linearGradient id="dzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--mod)" stop-opacity=".35"/><stop offset="1" stop-color="var(--mod)" stop-opacity="0"/></linearGradient></defs>';
  h+='<polygon points="'+X(0)+',220 '+pts+' '+X(N-1)+',220" fill="url(#dzg)"/><polyline class="dz-line" points="'+pts+'" fill="none" stroke="var(--mod)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  v.forEach(function(y,i){var lbl=D.lab[i];var show=mode==='w'||lbl.slice(5)==='01'||i===N-1;h+='<circle cx="'+X(i)+'" cy="'+Y(y)+'" r="'+(i===N-1?6:3)+'" fill="'+(i===N-1?'#d9d28a':'var(--mod)')+'" stroke="var(--surface)" stroke-width="1.5"><title>'+lbl+': $'+y.toFixed(3)+'</title></circle>'+(show?'<text x="'+X(i)+'" y="244" text-anchor="middle" style="font:700 9.5px var(--font-ui);fill:var(--muted)">'+(mode==='m'?lbl.slice(0,4)+(lbl.slice(5)==='01'?'':'-'+lbl.slice(5)):lbl.slice(5))+'</text>':'')});
  var L=v[N-1];h+='<g transform="translate('+Math.min(X(N-1)-70,520)+' '+Math.max(16,Y(L)-34)+')"><rect width="96" height="24" rx="12" fill="var(--ink)"/><text x="48" y="16" text-anchor="middle" style="font:800 11.5px var(--font-ui);fill:#fff">$'+L.toFixed(3)+'</text></g>';
  $('#dz-svg',b).innerHTML=h;var ln=$('.dz-line',b);if(ln&&!RM){var len=ln.getTotalLength();ln.style.strokeDasharray=len;ln.style.strokeDashoffset=len;ln.getBoundingClientRect();ln.style.transition='stroke-dashoffset 1.4s ease';ln.style.strokeDashoffset=0}
  var l=latest();$('#dz-k',b).innerHTML=kpi('Latest week ('+l.d+')','$'+l.v.toFixed(3),'ok')+kpi('Change on week',(l.v-l.p>=0?'+':'')+(l.v-l.p).toFixed(3),l.v-l.p>0?'bad':'ok')+kpi('Period high','$'+Math.max.apply(null,v).toFixed(3))+kpi('Period low','$'+Math.min.apply(null,v).toFixed(3));
  $('#dz-src',b).textContent=src+'. Monthly series: U.S. No. 2 diesel retail; weekly: on-highway diesel, all types.';fsc()}
 function fsc(){var l=latest().v,bp=n($('#dz-b',b).value),g=n($('#dz-g',b).value),mi=n($('#dz-mi',b).value),pm=Math.max(0,(l-bp)/g);
  $('#dz-f',b).innerHTML=kpi('Surcharge per mile','$'+pm.toFixed(3),'ok')+kpi('Surcharge on this load',money(pm*mi))}
 bindSliders(b,fsc);
 $('#dz-up',b).addEventListener('click',function(){var k=$('#dz-key',b).value.trim(),st=$('#dz-st',b);if(!/^[A-Za-z0-9]{20,60}$/.test(k)){st.textContent='That does not look like an EIA API key.';return}
  try{localStorage.setItem('lp-eia',k)}catch(e){}st.textContent='Fetching from api.eia.gov...';
  var u='https://api.eia.gov/v2/petroleum/pri/gnd/data/?api_key='+encodeURIComponent(k)+'&frequency=weekly&data[0]=value&facets[duoarea][]=NUS&facets[product][]=EPD2D&sort[0][column]=period&sort[0][direction]=desc&length=26';
  fetch(u).then(function(r){if(!r.ok)throw new Error('EIA answered '+r.status);return r.json()}).then(function(j){var d=(j.response&&j.response.data)||[];d=d.filter(function(x){return isFinite(parseFloat(x.value))&&/^\d{4}-\d{2}-\d{2}$/.test(x.period)});
   if(d.length<2)throw new Error('no weekly data returned');d.reverse();WK={lab:d.map(function(x){return x.period}),v:d.map(function(x){return parseFloat(x.value)})};src='Live: EIA API, fetched '+new Date().toLocaleString();mode='w';
   $$('#dz-m button',b).forEach(function(y){y.setAttribute('aria-pressed',y.getAttribute('data-v')==='w')});st.textContent='Updated: '+d.length+' weeks loaded.';draw()}).catch(function(e){st.textContent='Could not update ('+e.message+'). The snapshot is still shown.'})});
 draw()};

/* ---- large-truck crash trend ---- */
W.crashes=function(el){var Y=[2014,2015,2016,2017,2018,2019,2020,2021,2022,2023],K=[3908,4095,4678,4906,5006,5032,4945,5821,5969,5472],T=[3749,4075,4562,4805,4909,5033,4821,5733,5873,5375];
 var b=shell(el,'People killed in crashes involving large trucks','NHTSA FARS, 2014-2023 (large trucks: GVWR over 10,000 lb)','<svg class="st" viewBox="0 0 640 260" id="cr-svg"></svg><div class="kpis" id="cr-k"></div><p class="note">Bars: people killed. Line: large trucks involved in fatal crashes; vehicle classification changed in 2020, so truck counts before and after 2020 are not fully comparable. Source: NHTSA Traffic Safety Facts, Large Trucks (2023 data), DOT HS 813 717.</p>');
 var mx=6500,h='';for(var g=0;g<=6000;g+=2000){var y=220-g/mx*190;h+='<path d="M56 '+y+'H620" stroke="var(--line)"/><text x="48" y="'+(y+4)+'" text-anchor="end" style="font:700 10px var(--font-ui);fill:var(--muted)">'+fmt(g)+'</text>'}
 Y.forEach(function(yr,i){var x=70+i*55,hh=K[i]/mx*190;h+='<rect x="'+x+'" y="'+(220-hh)+'" width="34" height="'+hh+'" rx="6" fill="'+(i===Y.length-1?'#d9d28a':'var(--mod)')+'" style="transform-origin:'+(x+17)+'px 220px;'+(RM?'':'animation:crgrow .9s cubic-bezier(.2,.8,.2,1) '+(i*.06)+'s both')+'"><title>'+yr+': '+fmt(K[i])+' killed</title></rect><text x="'+(x+17)+'" y="240" text-anchor="middle" style="font:700 10px var(--font-ui);fill:var(--muted)">'+yr+'</text>'});
 h+='<polyline points="'+T.map(function(t,i){return (87+i*55)+','+(220-t/mx*190)}).join(' ')+'" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="5 4"/>';
 $('#cr-svg',b).innerHTML=h;$('#cr-k',b).innerHTML=kpi('Killed in 2023',fmt(5472),'ok')+kpi('Change 2022 to 2023','-8%','ok')+kpi('Change 2014 to 2023','+40%','bad')+kpi('Killed in other vehicles (2023)','70%')};

/* ---- final-mile route economics ---- */
W.stops=function(el){var b=shell(el,'Final-mile route economics','Density, stop time and first-attempt success',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 260" id="sp-svg"></svg><div class="kpis" id="sp-k"></div></div><div>'+
 slider('sp-h','Route length','4','12','0.5','10',' h')+slider('sp-c','Route cost (driver, vehicle, fuel)','40','160','1','85',' $/h')+slider('sp-d','Driving time between stops','1','25','0.5','8',' min')+
 slider('sp-s','Time at each stop','1','30','0.5','6',' min')+slider('sp-f','First-attempt success','70','100','1','92','%')+
 '<p class="note">Defaults are examples. Failed stops still use time; their packages must be attempted again on another route.</p></div></div>');
 var pts=[],t0=performance.now(),N=0;function rnd(i){var x=Math.sin(i*99.1)*43758.5;return x-Math.floor(x)}
 function draw(){var H=n($('#sp-h',b).value),C=n($('#sp-c',b).value),D=n($('#sp-d',b).value),S=n($('#sp-s',b).value),F=n($('#sp-f',b).value)/100;
  N=Math.floor(H*60/(D+S));var ok=N*F,cost=H*C,cps=ok?cost/ok:0;var spread=Math.min(1,D/14);pts=[];
  for(var i=0;i<Math.min(N,90);i++){var a=i/Math.min(N,90)*Math.PI*2*1.6,r=30+i/Math.min(N,90)*(60+150*spread);pts.push([320+Math.cos(a)*r*1.5,130+Math.sin(a)*r*.55*(1+spread*.6)])}
  pts=pts.map(function(p){return[Math.max(16,Math.min(624,p[0])),Math.max(16,Math.min(244,p[1]))]});
  $('#sp-k',b).innerHTML=kpi('Stops attempted',N)+kpi('Successful',fmt(ok,0),'ok')+kpi('Route cost',money(cost))+kpi('Cost per successful stop',money(cps),cps>15?'bad':cps>8?'wn':'ok')}
 function frame(t){var s=$('#sp-svg',b);if(!s||!s.isConnected)return;var h='<rect x="300" y="110" width="40" height="40" rx="8" fill="var(--ink)"/><text x="320" y="135" text-anchor="middle" style="font:800 10px var(--font-ui);fill:#fff">DC</text>';
  if(pts.length){h+='<polyline points="320,130 '+pts.map(function(p){return p[0]+','+p[1]}).join(' ')+'" fill="none" stroke="var(--line2)" stroke-width="2" stroke-dasharray="4 4"/>';
   var F=n($('#sp-f',b).value)/100;pts.forEach(function(p,i){var fail=rnd(i+1)>F;h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="'+(fail?'var(--stop)':'var(--mod)')+'"/>'});
   var ph=RM?0:(Math.max(0,t-t0)/12000)%1,k=ph*(pts.length-1),i=Math.floor(k),f=k-i,a=pts[i],c=pts[Math.min(i+1,pts.length-1)],x=a[0]+(c[0]-a[0])*f,y=a[1]+(c[1]-a[1])*f;
   h+='<g transform="translate('+(x-11)+' '+(y-8)+')"><rect width="22" height="14" rx="3" fill="#d9d28a" stroke="var(--ink)" stroke-width="1.5"/><rect x="15" y="3" width="5" height="5" rx="1" fill="var(--ink)" opacity=".6"/></g>'}
  h+='<text x="16" y="252" style="font:700 11px var(--font-ui);fill:var(--muted)">Green: delivered · red: failed first attempt (shown up to 90 stops)</text>';s.innerHTML=h;requestAnimationFrame(frame)}
 bindSliders(b,draw);requestAnimationFrame(frame)};

/* ---- freight audit game ---- */
W.audit=function(el){var L=[['Line haul, Dallas TX to Atlanta GA','$2,450.00',0,'Matches the rate confirmation ($2,450 flat).'],
 ['Fuel surcharge (650 mi)','$457.60',1,'Wrong DOE week. The contract uses the pickup week ($5.695): (5.695 - 1.25) / 6 x 650 = $481.54. The carrier under-billed by $23.94.'],
 ['Detention, 3 hours at $50/h','$150.00',1,'Gate times show in 08:00, out 12:00 with 2 free hours: 2 billable hours = $100.'],
 ['Lumper (receipt #44817 attached)','$280.00',0,'Receipt attached and lumper approved on the rate con: payable as a reimbursement.'],
 ['Truck ordered not used (TONU)','$150.00',1,'The load was picked up and delivered; a TONU does not apply.'],
 ['Invoice number INV-2207','',1,'INV-2207 was already paid last week by the factor: duplicate billing.']];
 var b=shell(el,'Freight audit challenge','Click every line you would flag, then check your audit',
 '<div class="wg-grid"><div><div class="lg-inv" id="au-l">'+L.map(function(r,i){return '<button type="button" class="lg-il" data-i="'+i+'" aria-pressed="false"><span>'+r[0]+'</span><b>'+r[1]+'</b></button>'}).join('')+
 '<div class="lg-itot"><span>Invoice total</span><b>$3,487.60</b></div></div><div style="display:flex;gap:8px;margin-top:12px"><button class="ls-btn" type="button" id="au-c">Check my audit</button><button class="ls-btn sm" type="button" id="au-r">Reset</button></div><div class="kpis" id="au-k" style="margin-top:12px"></div></div>'+
 '<div><div class="lg-rc"><h5>Rate confirmation and evidence</h5><ul><li>Rate: <b>$2,450</b> flat, plus fuel</li><li>Fuel: DOE week of <b>pickup</b>, base <b>$1.25</b>, <b>6 MPG</b>, 650 miles</li><li>DOE: week of pickup $5.695 · week of delivery $5.474</li><li>Detention: <b>$50/h</b> after <b>2 free hours</b>; gate in 08:00, out 12:00</li><li>Lumper approved, reimbursed with receipt</li><li>Load picked up and delivered on time</li><li>Payment history: INV-2207 paid to factor last week</li></ul></div><div class="tdef" id="au-o">Pick the lines that fail the audit.</div></div></div>');
 $$('.lg-il',b).forEach(function(x){x.addEventListener('click',function(){if(b.classList.contains('done'))return;x.setAttribute('aria-pressed',x.getAttribute('aria-pressed')!=='true')})});
 $('#au-c',b).addEventListener('click',function(){var right=0,h='';b.classList.add('done');$$('.lg-il',b).forEach(function(x){var i=+x.getAttribute('data-i'),f=x.getAttribute('aria-pressed')==='true',bad=L[i][2]===1;
   x.classList.add(f===bad?'ok':'no');if(f===bad)right++;h+='<p style="margin:6px 0"><b>'+(bad?'Flag':'OK')+':</b> '+esc(L[i][0])+'. '+esc(L[i][3])+'</p>'});
  $('#au-o',b).innerHTML=h;$('#au-k',b).innerHTML=kpi('Your score',right+' / '+L.length,right===L.length?'ok':right>=4?'wn':'bad')+kpi('Correct payable','$2,830.00','ok')});
 $('#au-r',b).addEventListener('click',function(){b.classList.remove('done');$$('.lg-il',b).forEach(function(x){x.classList.remove('ok','no');x.setAttribute('aria-pressed','false')});$('#au-k',b).innerHTML='';$('#au-o',b).textContent='Pick the lines that fail the audit.'})};

/* ---- inventory simulator ---- */
W.inventory=function(el){var Z={'90':1.28,'95':1.65,'97.5':1.96,'99':2.33};
 var b=shell(el,'Inventory and reorder simulator','Safety stock, reorder point and EOQ over 90 simulated days',
 '<div class="seg" id="iv-z" style="margin-bottom:10px">'+Object.keys(Z).map(function(k){return '<button type="button" data-v="'+k+'" aria-pressed="'+(k==='95')+'">'+k+'% service</button>'}).join('')+'</div>'+
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 250" id="iv-svg"></svg><div class="kpis" id="iv-k"></div></div><div>'+
 slider('iv-d','Average daily demand','20','400','5','100',' units')+slider('iv-s','Daily demand variability (σ)','0','150','1','25',' units')+slider('iv-l','Lead time','1','30','1','5',' days')+
 slider('iv-o','Cost per order','10','500','5','120',' $')+slider('iv-h','Holding cost per unit per year','0.5','40','0.5','4',' $')+
 '<p class="note">Simulated with random daily demand (same seed each time). SS = z × σ × √LT; ROP = d × LT + SS; EOQ = √(2 × 365d × S / H).</p></div></div>');
 var zk='95';$$('#iv-z button',b).forEach(function(x){x.addEventListener('click',function(){zk=x.getAttribute('data-v');$$('#iv-z button',b).forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()})});
 function draw(){var d=n($('#iv-d',b).value),sg=n($('#iv-s',b).value),lt=n($('#iv-l',b).value),S=n($('#iv-o',b).value),Hc=n($('#iv-h',b).value),z=Z[zk];
  var ss=Math.round(z*sg*Math.sqrt(lt)),rop=Math.round(d*lt+ss),eoq=Math.max(1,Math.round(Math.sqrt(2*365*d*S/Hc)));
  var seed=7;function rn(){seed=(seed*16807)%2147483647;return seed/2147483647}function gauss(){var u=rn()||1e-9,v=rn();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
  var inv=rop+eoq,pipe=[],out=0,series=[];for(var t=0;t<90;t++){pipe.forEach(function(p){p.t--});pipe=pipe.filter(function(p){if(p.t<=0){inv+=p.q;return false}return true});
   var dem=Math.max(0,Math.round(d+sg*gauss()));if(dem>inv){out++;inv=0}else inv-=dem;var pos=inv+pipe.reduce(function(a,p){return a+p.q},0);if(pos<=rop)pipe.push({t:lt,q:eoq});series.push(inv)}
  var mx=Math.max.apply(null,series.concat([rop+eoq])),X=function(i){return 40+i*(590/89)},Y=function(v){return 220-v/mx*200};
  var h='<path d="M40 '+Y(rop)+'H630" stroke="var(--stop)" stroke-dasharray="6 5" stroke-width="2"/><text x="628" y="'+(Y(rop)-6)+'" text-anchor="end" style="font:800 10px var(--font-ui);fill:var(--stop)">Reorder point '+fmt(rop)+'</text>';
  h+='<path d="M40 '+Y(ss)+'H630" stroke="#d9d28a" stroke-dasharray="3 4" stroke-width="2"/><text x="628" y="'+(Y(ss)+14)+'" text-anchor="end" style="font:800 10px var(--font-ui);fill:var(--ink)">Safety stock '+fmt(ss)+'</text>';
  h+='<polyline class="iv-line" points="'+series.map(function(v,i){return X(i)+','+Y(v)}).join(' ')+'" fill="none" stroke="var(--mod)" stroke-width="2.5" stroke-linejoin="round"/>';
  series.forEach(function(v,i){if(v===0)h+='<circle cx="'+X(i)+'" cy="'+Y(0)+'" r="4" fill="var(--stop)"/>'});
  h+='<path d="M40 220H630" stroke="var(--line2)"/><text x="40" y="242" style="font:700 10px var(--font-ui);fill:var(--muted)">Day 1</text><text x="630" y="242" text-anchor="end" style="font:700 10px var(--font-ui);fill:var(--muted)">Day 90</text>';
  $('#iv-svg',b).innerHTML=h;var ln=$('.iv-line',b);if(ln&&!RM){var len=ln.getTotalLength();ln.style.strokeDasharray=len;ln.style.strokeDashoffset=len;ln.getBoundingClientRect();ln.style.transition='stroke-dashoffset 1.2s ease';ln.style.strokeDashoffset=0}
  $('#iv-k',b).innerHTML=kpi('Safety stock',fmt(ss))+kpi('Reorder point',fmt(rop))+kpi('EOQ',fmt(eoq))+kpi('Stock-out days (sim)',out,out?'bad':'ok')}
 bindSliders(b,draw)};

/* ---- routing guide waterfall ---- */
W.waterfall=function(el){var b=shell(el,'Routing guide waterfall','How tender rejections raise the real cost of a lane',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 250" id="wf-svg"></svg><div class="kpis" id="wf-k"></div></div><div>'+
 slider('wf-r1','Primary rate','1.5','4','0.01','2.40',' $/mi')+slider('wf-a1','Primary acceptance','0','100','1','85','%')+
 slider('wf-r2','Backup 1 rate','1.5','4.5','0.01','2.55',' $/mi')+slider('wf-a2','Backup 1 acceptance','0','100','1','60','%')+
 slider('wf-r3','Backup 2 rate','1.5','5','0.01','2.70',' $/mi')+slider('wf-a3','Backup 2 acceptance','0','100','1','50','%')+slider('wf-rs','Spot rate','1.5','6','0.01','3.10',' $/mi')+
 '<p class="note">Example rates. Each tender goes to the next carrier only if the previous one rejects it; whatever is left is bought on the spot market.</p></div></div>');
 var t0=performance.now(),P=[];
 function draw(){var r=[n($('#wf-r1',b).value),n($('#wf-r2',b).value),n($('#wf-r3',b).value),n($('#wf-rs',b).value)],a=[n($('#wf-a1',b).value)/100,n($('#wf-a2',b).value)/100,n($('#wf-a3',b).value)/100,1];
  var left=1,share=[];for(var i=0;i<4;i++){share.push(left*a[i]);left*=1-a[i]}var exp=share.reduce(function(s,v,i){return s+v*r[i]},0);P=share;
  $('#wf-k',b).innerHTML=kpi('Expected cost',  '$'+exp.toFixed(3)+'/mi','ok')+kpi('Versus primary rate','+'+((exp/r[0]-1)*100).toFixed(1)+'%',exp>r[0]*1.05?'bad':'wn')+kpi('Loads on primary',fmt(share[0]*100,0)+'%')+kpi('Loads on spot',fmt(share[3]*100,1)+'%',share[3]>.1?'bad':'')}
 function frame(t){var s=$('#wf-svg',b);if(!s||!s.isConnected)return;var names=['Primary','Backup 1','Backup 2','Spot'],cols=['var(--mod)','#1f56e0','#9d7bff','var(--stop)'],h='';
  names.forEach(function(nm,i){var x=40+i*150,w=Math.max(4,P[i]*120);h+='<rect x="'+x+'" y="40" width="120" height="30" rx="10" fill="var(--surface2)" stroke="var(--line2)"/><text x="'+(x+60)+'" y="60" text-anchor="middle" style="font:800 12px var(--font-ui);fill:var(--ink)">'+nm+'</text>'+
   '<rect x="'+x+'" y="200" width="120" height="14" rx="7" fill="var(--surface2)"/><rect x="'+x+'" y="200" width="'+w+'" height="14" rx="7" fill="'+cols[i]+'" style="transition:width .3s"/><text x="'+(x+60)+'" y="236" text-anchor="middle" style="font:800 12px var(--font-ui);fill:var(--ink)">'+fmt((P[i]||0)*100,0)+'% of loads</text>';
   if(i<3)h+='<path d="M'+(x+120)+' 55h30" stroke="var(--stop)" stroke-width="2" stroke-dasharray="4 4"/><text x="'+(x+135)+'" y="48" text-anchor="middle" style="font:700 9px var(--font-ui);fill:var(--stop)">reject</text>'});
  var ph=RM?0:(Math.max(0,t-t0)/1600);for(var k=0;k<14;k++){var u=(ph+k/14)%1,seed=Math.sin(k*12.9)*43758.5;seed-=Math.floor(seed);var cum=0,lane=3;for(var i=0;i<4;i++){cum+=P[i]||0;if(seed<cum){lane=i;break}}
   var x0=100,y=70+u*125,x=40+lane*150+60;var px=u<.25?x0+(x-x0)*(u/.25)*0+ (lane*150)*(u/.25):x;h+='<circle cx="'+(u<.25?100+lane*150*(u/.25):x)+'" cy="'+(u<.25?90:90+(u-.25)/.75*100)+'" r="5" fill="'+cols[lane]+'" opacity=".85"/>'}h='<path d="M100 90H550" stroke="var(--line)" stroke-width="2"/>'+h;
  s.innerHTML=h;requestAnimationFrame(frame)}
 bindSliders(b,draw);requestAnimationFrame(frame)};

/* ---- rail vs truck with transload ---- */
W.transload=function(el){var b=shell(el,'All-truck vs. rail plus transload','How many trucks a railcar replaces, and what each route costs',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 220" id="tl-svg"></svg><div class="kpis" id="tl-k"></div></div><div>'+
 slider('tl-t','Product to move','100','10000','100','2000',' tons')+slider('tl-c','Railcar load','50','115','1','100',' tons')+slider('tl-p','Truck payload','15','27','0.5','24',' tons')+
 slider('tl-lh','Long-haul truck rate per load','800','8000','50','3200',' $')+slider('tl-r','Rail rate per car','1500','15000','100','5500',' $')+slider('tl-f','Transload fee','2','30','0.5','8',' $/ton')+slider('tl-d','Final short-haul truck per load','150','1200','10','350',' $')+
 '<p class="note">All rates are examples to replace with real quotes. Add rail transit time, car supply and demurrage risk to the decision.</p></div></div>');
 function draw(){var T=n($('#tl-t',b).value),C=n($('#tl-c',b).value),P=n($('#tl-p',b).value),LH=n($('#tl-lh',b).value),R=n($('#tl-r',b).value),F=n($('#tl-f',b).value),D=n($('#tl-d',b).value);
  var cars=Math.ceil(T/C),trucks=Math.ceil(T/P),allTruck=trucks*LH,rail=cars*R+T*F+trucks*D,mx=Math.max(allTruck,rail,1),h='';
  [['All truck',allTruck,'var(--ink)'],['Rail + transload',rail,'var(--mod)']].forEach(function(r,i){var w=r[1]/mx*360,y=30+i*60;h+='<text x="16" y="'+(y+24)+'" style="font:800 13px var(--font-ui);fill:var(--ink)">'+r[0]+'</text><rect x="170" y="'+y+'" width="'+w+'" height="36" rx="10" fill="'+r[2]+'" style="transition:width .4s"/><text x="'+(178+w)+'" y="'+(y+24)+'" style="font:800 13px var(--font-ui);fill:var(--ink)">'+'$'+fmt(r[1])+'</text>'});
  var per=C/P;h+='<text x="16" y="172" style="font:800 12px var(--font-ui);fill:var(--ink)">1 railcar ≈ '+per.toFixed(1)+' truckloads</text>';
  for(var i=0;i<Math.min(8,Math.ceil(per));i++)h+='<rect x="'+(220+i*48)+'" y="182" width="40" height="18" rx="4" fill="'+(i<Math.floor(per)?'#d9d28a':'var(--line2)')+'" style="'+(RM?'':'animation:fxin .3s ease '+(i*.05)+'s both')+'"/>';
  $('#tl-svg',b).innerHTML=h;$('#tl-k',b).innerHTML=kpi('Railcars',cars)+kpi('Truckloads',trucks)+kpi('Cheaper option',rail<allTruck?'Rail + transload':'All truck','ok')+kpi('Difference','$'+fmt(Math.abs(allTruck-rail)))}
 bindSliders(b,draw)};

/* ---- out-of-gauge equipment selector ---- */
W.oog=function(el){var EQ=[['20 ft standard',5.89,2.35,2.39,28.2,0],['40 ft standard',12.03,2.35,2.39,26.7,0],['40 ft high cube',12.03,2.35,2.69,26.5,0],['40 ft open top',12.03,2.35,2.35,26.6,1],['40 ft flat rack',12.06,2.40,1.95,40,2],['Breakbulk / heavy-lift',99,99,99,999,3]];
 var b=shell(el,'Out-of-gauge equipment selector','Typical inside dimensions and payloads; always confirm with the carrier',
 '<div class="wg-grid"><div><svg class="st" viewBox="0 0 640 230" id="og-svg"></svg><div id="og-list" class="lg-eq"></div></div><div>'+
 slider('og-l','Cargo length','0.5','20','0.05','6.5',' m')+slider('og-w','Cargo width','0.5','6','0.05','2.8',' m')+slider('og-h','Cargo height','0.5','6','0.05','2.2',' m')+slider('og-t','Cargo weight','0.5','80','0.5','18',' t')+
 '<p class="note">Open tops can take over-height cargo and flat racks over-width and over-height cargo, both with extra charges and lost slots on the ship. Breakbulk and heavy-lift handle the rest.</p></div></div>');
 function draw(){var l=n($('#og-l',b).value),w=n($('#og-w',b).value),h=n($('#og-h',b).value),t=n($('#og-t',b).value),best=null,rows='';
  EQ.forEach(function(e){var ok,why;if(e[5]===3){ok=true;why='No container limits; vessel and crane capacity decide'}else{var lenOk=l<=e[1],wOk=e[5]===2?true:w<=e[2],hOk=e[5]>=1?true:h<=e[3],tOk=t<=e[4];ok=lenOk&&wOk&&hOk&&tOk;
    why=ok?(e[5]===2&&(w>e[2]||h>e[3])?'Fits as out-of-gauge (over-width/height)':e[5]===1&&h>e[3]?'Fits as over-height':'Fits inside'):(!lenOk?'Too long':!wOk?'Too wide':!hOk?'Too tall':'Too heavy')}
   if(ok&&!best)best=e;rows+='<div class="lg-eqr '+(ok?'ok':'no')+(best===e?' best':'')+'"><b>'+e[0]+'</b><span>'+why+'</span></div>'});
  $('#og-list',b).innerHTML=rows;var e=best,sc=Math.min(40,500/Math.max(l,e[1]>50?l:e[1])),H=Math.min(e[3]>50?h:Math.max(e[3],h),5.5);
  var s='<path d="M20 200H620" stroke="var(--line2)" stroke-width="3"/>';
  if(e[5]!==3){var cw=e[1]*sc,ch=(e[5]===2?.3:e[3])*sc;s+=(e[5]===2?'<rect x="40" y="'+(200-14)+'" width="'+cw+'" height="14" rx="2" fill="var(--ink)"/><rect x="40" y="'+(200-e[3]*sc)+'" width="10" height="'+(e[3]*sc)+'" fill="var(--ink)"/><rect x="'+(30+cw)+'" y="'+(200-e[3]*sc)+'" width="10" height="'+(e[3]*sc)+'" fill="var(--ink)"/>':
   '<rect x="40" y="'+(200-e[3]*sc)+'" width="'+cw+'" height="'+(e[3]*sc)+'" rx="3" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="'+(e[5]===1?'0':'0')+'"/>'+(e[5]===1?'<path d="M40 '+(200-e[3]*sc)+'h'+cw+'" stroke="var(--surface)" stroke-width="5"/>':''))}
  var cx=40+Math.max(0,((e[5]===3?l:e[1])-l)*sc/2);s+='<rect x="'+cx+'" y="'+(200-Math.min(h,5.5)*sc)+'" width="'+l*sc+'" height="'+Math.min(h,5.5)*sc+'" rx="4" fill="var(--mod)" opacity=".85" style="transition:all .3s"/>';
  s+='<text x="'+(cx+l*sc/2)+'" y="'+(195-Math.min(h,5.5)*sc)+'" text-anchor="middle" style="font:800 12px var(--font-ui);fill:var(--ink)">'+l.toFixed(2)+' × '+w.toFixed(2)+' × '+h.toFixed(2)+' m · '+t+' t</text>';
  s+='<text x="20" y="222" style="font:800 12px var(--font-ui);fill:var(--mod)">Best fit: '+e[0]+'</text>';$('#og-svg',b).innerHTML=s}
 bindSliders(b,draw)};

/* ---- site-wide motion: reveal on scroll, counters, tilt, spotlight, hero parallax ---- */
(function(){if(RM||!('IntersectionObserver' in window))return;
 var sel='.wcard,.flowx,.case>div,.tbox,.qc,.lg-col,.lg-steps li,.lg-stat,.lg-example,.keyrule,.caution,.tw,.mcard,.tcard,.c2,.path,.wg,.rule,.sec,.unit,.sect-h,.cards2>a';
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target,d=+el.getAttribute('data-rvd')||0;setTimeout(function(){el.classList.add('in')},d);io.unobserve(el)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
 var groups=new Map();
 $$(sel).forEach(function(el){if(el.closest('.rv'))return;var r=el.getBoundingClientRect();if(r.top<innerHeight*.92)return;el.classList.add('rv');var p=el.parentElement,k=groups.get(p)||0;groups.set(p,k+1);el.setAttribute('data-rvd',Math.min(k,6)*70);io.observe(el)});
})();
(function(){var nums=$$('.stats b,.lg-stat b,.kpi b');if(RM)return;
 var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target)}})},{threshold:.5}):null;
 function run(el){var m=/^(\$?)([\d,]+(?:\.\d+)?)(.*)$/.exec(el.textContent.trim());if(!m||el.getAttribute('data-cu'))return;el.setAttribute('data-cu',1);
  var tgt=parseFloat(m[2].replace(/,/g,'')),dp=(m[2].split('.')[1]||'').length,t0=performance.now(),dur=1100;if(!isFinite(tgt)||tgt===0)return;
  function f(t){var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=m[1]+(m[2].indexOf(',')>-1?fmt(tgt*e,dp):(tgt*e).toFixed(dp))+m[3];if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
 $$('.stats b,.lg-stat b').forEach(function(el){if(io)io.observe(el)});})();
(function(){if(RM||matchMedia('(hover:none)').matches)return;
 $$('.mcard,.tcard,.c2,.wcard,.path,.lg-col,.rule,.ls-pn a,.rotd,.dom-link').forEach(function(c){c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');if(c.matches('.mcard,.tcard'))c.style.transform='perspective(900px) rotateX('+((.5-y)*5)+'deg) rotateY('+((x-.5)*6)+'deg) translateY(-4px)'});
  c.addEventListener('mouseleave',function(){c.style.transform=''})});
 var hs=$$('.fh,.home-hero');if(hs.length){var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;var y=scrollY;hs.forEach(function(h){h.style.setProperty('--py',(y*.18)+'px')})})},{passive:true})}})();

$$('.wg[data-w]').forEach(function(el){var f=W[el.getAttribute('data-w')];if(f){try{f(el)}catch(e){el.innerHTML='<div class="wg-b note">This lab could not start: '+esc(e.message)+'</div>';if(window.console)console.error(e)}}});
})();
