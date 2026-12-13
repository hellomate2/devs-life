// Math 52 study site: everything you enter autosaves in this browser (localStorage, keys start with "m52s27-").
(function(){
  var P='m52s27-',page=document.body.getAttribute('data-page')||'';
  function get(k,d){try{var v=localStorage.getItem(P+k);return v?JSON.parse(v):d}catch(e){return d}}
  function put(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}}
  var done=get('done',{}),redo=get('redo',{}),ans=get('ans',{}),mc=get('mc',{}),score=get('score',{}),saved=get('saved',{});
  var savedEl=document.getElementById('saved');
  function fmt(t){var d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+', '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}
  function showSaved(){if(!savedEl)return;var t=saved[page];savedEl.textContent=t?'Last saved '+fmt(t):(document.querySelector('.q[id]')?'Nothing saved yet':'')}
  function stamp(){saved[page]=Date.now();put('saved',saved);showSaved()}
  function bar(el,n,t){if(el)el.style.width=(t?Math.round(100*n/t):0)+'%'}
  var title=document.title.split(' | ')[0];
  document.querySelectorAll('.q[id]').forEach(function(q){
    var id=q.id;
    var cb=q.querySelector('input.done'),rb=q.querySelector('input.redo');
    if(rb){if(redo[id]){rb.checked=true;q.classList.add('star')}
      rb.addEventListener('change',function(){if(rb.checked)redo[id]={u:page+'.html',t:title,n:(q.querySelector('.qn')||{}).textContent||''};else delete redo[id];
        q.classList.toggle('star',rb.checked);put('redo',redo);stamp()})}
    if(cb){if(done[id]){cb.checked=true;q.classList.add('done')}
      cb.addEventListener('change',function(){if(cb.checked)done[id]=1;else delete done[id];q.classList.toggle('done',cb.checked);put('done',done);stamp();upd()})}
    var ta=q.querySelector('textarea.ans');
    if(ta){if(ans[id])ta.value=ans[id];
      var grow=function(){ta.style.height='auto';ta.style.height=Math.max(ta.scrollHeight,70)+'px'};
      var tm;ta.addEventListener('input',function(){grow();clearTimeout(tm);tm=setTimeout(function(){if(ta.value)ans[id]=ta.value;else delete ans[id];put('ans',ans);stamp()},300)});
      ta.addEventListener('blur',function(){if(ta.value)ans[id]=ta.value;else delete ans[id];put('ans',ans)});
      if(ta.value)setTimeout(grow,0)}
    var sc=q.querySelector('input.score');
    if(sc){if(score[id]!=null)sc.value=score[id];
      sc.addEventListener('input',function(){var v=sc.value;if(v==='')delete score[id];else score[id]=Math.max(0,Math.min(+sc.max,+v));put('score',score);stamp()})}
    q.querySelectorAll('ol.mc').forEach(function(ol,k){
      var key=id+(k?'-'+k:''),right=+ol.getAttribute('data-ans'),lis=ol.querySelectorAll(':scope>li');
      var fb=document.createElement('div');fb.className='mcfb';ol.after(fb);
      function show(i){lis.forEach(function(li,j){li.classList.toggle('picked',j===i);li.classList.toggle('right',j===i&&i+1===right);li.classList.toggle('wrongpick',j===i&&i+1!==right)});
        fb.textContent=i==null?'':(i+1===right?'Correct.':'Not this one. Try another choice or open the solution.');fb.className='mcfb '+(i==null?'':(i+1===right?'ok':'no'))}
      lis.forEach(function(li,j){li.tabIndex=0;li.setAttribute('role','button');
        var pick=function(){mc[key]=j;put('mc',mc);stamp();show(j)};
        li.addEventListener('click',pick);li.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})});
      if(mc[key]!=null)show(mc[key]);
    });
  });
  function upd(){
    var qs=document.querySelectorAll('.q[id]'),n=0;qs.forEach(function(q){if(done[q.id])n++});
    bar(document.querySelector('#pagebar i'),n,qs.length);
    var c=document.getElementById('pagecount');if(c&&qs.length)c.textContent=n+' of '+qs.length+' done';
    document.querySelectorAll('[data-unit]').forEach(function(card){
      var u=card.getAttribute('data-unit'),t=+card.getAttribute('data-total'),k=0;
      for(var id in done)if(id.indexOf(u+'-q')===0)k++;
      bar(card.querySelector('.bar i'),k,t);var s=card.querySelector('.cnt');if(s)s.textContent=k+' of '+t+' problems done';
    });
  }
  upd();showSaved();
  // mock exams: timer and score log
  document.querySelectorAll('.mockbar').forEach(function(mb){
    var lv=mb.getAttribute('data-level'),first=+mb.getAttribute('data-first'),last=+mb.getAttribute('data-last'),max=+mb.getAttribute('data-max');
    function ids(){var a=[];for(var i=first;i<=last;i++)a.push(page+'-q'+(i<10?'0':'')+i);return a}
    var tb=mb.querySelector('.timer'),clk=mb.querySelector('.clock');
    if(tb){var tk='timer-'+page+'-'+lv,timers=get('timers',{}),iv;
      function tick(){var s=Math.floor((Date.now()-timers[tk])/1000);clk.textContent=Math.floor(s/60)+' min '+(s%60<10?'0':'')+s%60+' s'}
      function run(){tb.textContent='Stop timer';tick();iv=setInterval(tick,1000)}
      if(timers[tk])run();
      tb.addEventListener('click',function(){timers=get('timers',{});if(timers[tk]){clearInterval(iv);delete timers[tk];tb.textContent='Start timer';clk.textContent=''}else{timers[tk]=Date.now();run()}put('timers',timers)})}
    var fin=mb.querySelector('.finish'),res=mb.querySelector('.mockres');
    if(fin)fin.addEventListener('click',function(){
      var tot=0,missing=0;ids().forEach(function(id){if(score[id]==null)missing++;else tot+=score[id]});
      if(missing&&!confirm(missing+' problem(s) have no points entered and will count as 0. Log this attempt anyway?'))return;
      var timers=get('timers',{}),tk='timer-'+page+'-'+lv,mins=timers[tk]?Math.round((Date.now()-timers[tk])/60000):null;
      var at=get('attempts',[]);at.push({page:page,level:lv,name:mb.getAttribute('data-name'),title:title,score:tot,max:max,date:Date.now(),mins:mins});put('attempts',at);stamp();
      res.textContent='Logged: '+tot+' out of '+max+' ('+Math.round(100*tot/max)+'%). See the Progress page.';
    });
  });
  // clear this page
  var cl=document.getElementById('clearPage');
  if(cl)cl.addEventListener('click',function(){
    if(!confirm('Erase everything you entered on this page (answers, choices, points, done and redo marks)? Your mock exam attempt log is kept.'))return;
    document.querySelectorAll('.q[id]').forEach(function(q){var id=q.id;delete done[id];delete redo[id];delete ans[id];delete score[id];
      for(var k in mc)if(k===id||k.indexOf(id+'-')===0)delete mc[k]});
    var timers=get('timers',{});for(var k in timers)if(k.indexOf('timer-'+page+'-')===0)delete timers[k];put('timers',timers);
    put('done',done);put('redo',redo);put('ans',ans);put('score',score);put('mc',mc);delete saved[page];put('saved',saved);location.reload();
  });
  var ca=document.getElementById('clearAll');
  if(ca)ca.addEventListener('click',function(){if(!confirm('Erase all saved work on this site, including the mock exam log?'))return;
    Object.keys(localStorage).forEach(function(k){if(k.indexOf(P)===0)localStorage.removeItem(k)});location.reload()});
  // progress page
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var ae=document.getElementById('attempts');
  if(ae){var at=get('attempts',[]);
    ae.innerHTML=at.length?'<table class="t"><tr><th>Date</th><th>Exam</th><th>Score</th><th>Percent</th><th>Time</th><th></th></tr>'+at.map(function(a,i){return '<tr><td>'+fmt(a.date)+'</td><td><a href="'+esc(a.page)+'.html#'+esc(a.level)+'">'+esc(a.name)+'</a></td><td>'+a.score+' / '+a.max+'</td><td>'+Math.round(100*a.score/a.max)+'%</td><td>'+(a.mins!=null?a.mins+' min':'')+'</td><td><button class="tog del" data-i="'+i+'">Delete</button></td></tr>'}).reverse().join('')+'</table>'
      :'<p class="sub">No attempts yet. Take a mock exam (Midterm 1, Midterm 2 or Final page), enter the points you earned on each problem, and press "Finish attempt and log my score".</p>';
    ae.querySelectorAll('button.del').forEach(function(b){b.addEventListener('click',function(){if(!confirm('Delete this attempt from the log?'))return;var a=get('attempts',[]);a.splice(+b.getAttribute('data-i'),1);put('attempts',a);location.reload()})})}
  var rl=document.getElementById('redolist');
  if(rl){var ks=Object.keys(redo).sort();rl.innerHTML=ks.length?'<ul>'+ks.map(function(k){var r=redo[k];return '<li><a href="'+esc(r.u)+'#'+esc(k)+'">'+esc(r.t)+': '+esc(r.n)+'</a></li>'}).join('')+'</ul>':'<p class="sub">Nothing marked yet. Tick "redo later" on any problem you got wrong, and it will be listed here.</p>'}
  if(location.hash){var hq=document.getElementById(location.hash.slice(1));if(hq&&hq.scrollIntoView)setTimeout(function(){hq.scrollIntoView()},400)}
  var tg=document.getElementById('toggleAll');
  if(tg)tg.addEventListener('click',function(){var open=tg.getAttribute('data-open')!=='1';
    document.querySelectorAll('details.sol').forEach(function(d){d.open=open});tg.setAttribute('data-open',open?'1':'0');
    tg.textContent=open?'Hide all solutions':'Show all solutions'});
  // plots
  function plot(el){
    var W=440,H=320,m=28,xr=(el.dataset.x||'-5,5').split(',').map(Number),yr=(el.dataset.y||'-5,5').split(',').map(Number);
    var sx=function(x){return m+(x-xr[0])/(xr[1]-xr[0])*(W-2*m)},sy=function(y){return H-m-(y-yr[0])/(yr[1]-yr[0])*(H-2*m)};
    var s='<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="11">';
    function step(r){var raw=(r[1]-r[0])/8,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p}
    var tx=step(xr),ty=step(yr),x,y;
    for(x=Math.ceil(xr[0]/tx)*tx;x<=xr[1]+1e-9;x+=tx){s+='<line x1="'+sx(x)+'" y1="'+m+'" x2="'+sx(x)+'" y2="'+(H-m)+'" stroke="currentColor" opacity=".1"/>';
      if(Math.abs(x)>1e-9)s+='<text x="'+sx(x)+'" y="'+Math.min(H-m+13,Math.max(m+12,sy(0)+13))+'" text-anchor="middle" fill="currentColor" opacity=".7">'+(+x.toFixed(6))+'</text>'}
    for(y=Math.ceil(yr[0]/ty)*ty;y<=yr[1]+1e-9;y+=ty){s+='<line x1="'+m+'" y1="'+sy(y)+'" x2="'+(W-m)+'" y2="'+sy(y)+'" stroke="currentColor" opacity=".1"/>';
      if(Math.abs(y)>1e-9)s+='<text x="'+Math.max(m-4,Math.min(W-m,sx(0)-5))+'" y="'+(sy(y)+4)+'" text-anchor="end" fill="currentColor" opacity=".7">'+(+y.toFixed(6))+'</text>'}
    if(yr[0]<=0&&yr[1]>=0)s+='<line x1="'+m+'" y1="'+sy(0)+'" x2="'+(W-m)+'" y2="'+sy(0)+'" stroke="currentColor" stroke-width="1.3"/>';
    if(xr[0]<=0&&xr[1]>=0)s+='<line x1="'+sx(0)+'" y1="'+m+'" x2="'+sx(0)+'" y2="'+(H-m)+'" stroke="currentColor" stroke-width="1.3"/>';
    (el.dataset.v||'').split(',').filter(String).forEach(function(v){s+='<line x1="'+sx(+v)+'" y1="'+m+'" x2="'+sx(+v)+'" y2="'+(H-m)+'" stroke="#c8372d" stroke-dasharray="5 4"/>'});
    (el.dataset.h||'').split(',').filter(String).forEach(function(v){s+='<line x1="'+m+'" y1="'+sy(+v)+'" x2="'+(W-m)+'" y2="'+sy(+v)+'" stroke="#c8372d" stroke-dasharray="5 4"/>'});
    var cols=['#1f5ad1','#2c7d3a','#6f3bb0'];
    (el.dataset.f||'').split(';;').filter(String).forEach(function(expr,i){
      // JavaScript rejects a unary minus right before ** (as in -x**3), so rewrite unary minus as -1*
      expr=expr.replace(/(^|[(,+\-*\/?:])\s*-/g,'$1-1*');
      var f;try{f=new Function('x','return ('+expr+')')}catch(e){return}
      var d='',pen=false,N=600,py=null;
      for(var k=0;k<=N;k++){var xx=xr[0]+(xr[1]-xr[0])*k/N,yy;try{yy=f(xx)}catch(e){yy=NaN}
        var ok=isFinite(yy)&&yy>=yr[0]-(yr[1]-yr[0])&&yy<=yr[1]+(yr[1]-yr[0]);
        if(ok&&py!==null&&Math.abs(yy-py)>(yr[1]-yr[0])*0.9)pen=false;
        if(ok){d+=(pen?'L':'M')+sx(xx).toFixed(1)+' '+sy(yy).toFixed(1);pen=true;py=yy}else{pen=false;py=null}}
      s+='<clipPath id="c'+(++plot.n)+'"><rect x="'+m+'" y="'+m+'" width="'+(W-2*m)+'" height="'+(H-2*m)+'"/></clipPath><path d="'+d+'" fill="none" stroke="'+cols[i%3]+'" stroke-width="2.2" clip-path="url(#c'+plot.n+')"/>'});
    (el.dataset.pts||'').split('|').filter(String).forEach(function(p){var a=p.split(','),px=+a[0],py=+a[1],lab=a.slice(2).join(',');
      var right=sx(px)<W*0.62;
      s+='<circle cx="'+sx(px)+'" cy="'+sy(py)+'" r="4" fill="#c8372d"/><text x="'+(sx(px)+(right?7:-7))+'" y="'+(sy(py)-7)+'" text-anchor="'+(right?'start':'end')+'" fill="currentColor" font-weight="600">'+lab.replace(/</g,'&lt;')+'</text>'});
    s+='</svg>'; if(el.dataset.cap)s+='<div class="cap">'+el.dataset.cap.replace(/</g,'&lt;')+'</div>';
    el.innerHTML=s;
  }
  plot.n=0; document.querySelectorAll('.plot').forEach(plot);
  if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});
})();
