/* A checkbox on every box, section, graph and question, plus progress bars. */
(function(){
const K="econ2-ticks", S="econ2-tonight-saved-at", TK="econ2-tonight";
const SEL="main h2, main h3, main div.box, main div.q, main div.lc, main div.drill, main div.setup, main figure";
const load=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")}catch(e){return{}}};
const done=(st,p)=>Object.values(st[p]||{}).filter(Boolean).length;
const page=location.pathname.split("/").pop()||"index.html";
if(!document.querySelector("main"))return;
const skip=e=>e.closest("header,.toc,.next,.learnlink,#tkbar,details.ans,.plan,.blockhead,.box.key.learnlink")||e.matches(".keyhead,h3.lt,main>h1");
let items=[...document.querySelectorAll(SEL)].filter(e=>!skip(e));
items=items.filter(e=>!items.some(o=>o!==e&&o.contains(e)));
const css=document.createElement("style");
css.textContent=`.tk{float:right;display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:.85rem;font-style:normal;letter-spacing:0;text-transform:none;cursor:pointer;border:2px solid #2f7d4f;color:#2f7d4f;border-radius:8px;padding:3px 9px;background:var(--panel,#fff);margin:0 0 6px 10px;user-select:none;position:relative;z-index:2}
.tk input{width:17px;height:17px;accent-color:#2f7d4f;margin:0}
.isdone{outline:2px solid #2f7d4f;outline-offset:3px;border-radius:6px;background-color:rgba(47,125,79,.07)}
.isdone>.tk,h2.isdone .tk,h3.isdone .tk{background:#2f7d4f;color:#fff}
figure{overflow:visible}
#tkbar{position:sticky;top:0;z-index:50;background:var(--bg,#fff);color:var(--ink,#111);border-bottom:2px solid #2f7d4f;padding:8px 14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-weight:600;font-size:.95rem}
#tkbar .tr{flex:1;min-width:120px;height:12px;background:var(--rule,#e6e6e6);border-radius:6px;overflow:hidden}#tkbar .tr i{display:block;height:100%;background:#2f7d4f;transition:width .3s}
#tkbar #tkb{color:#2f7d4f;font-weight:700}#tkbar a{color:var(--accent,#7a5c3e)}#tkbar .sv{font-weight:400;color:var(--mute,#666);font-size:.82rem}`;
document.head.appendChild(css);
const bar=document.createElement("div");bar.id="tkbar";
bar.innerHTML=`<span id="tkp">This page: 0%</span><div class="tr"><i id="tkpf"></i></div><span id="tkb"></span><span class="sv" id="tksv"></span>`;
const hdr=document.querySelector("header.bar");(hdr?hdr.after(bar):document.body.prepend(bar));
const N=items.length;
const heads=[...document.querySelectorAll(".blockhead h2")];
function upd(){const st=load(),n=done(st,page),p=Math.round(100*n/N);
  document.getElementById("tkp").textContent=(page==="run.html"?"6-hour run: ":"This page: ")+`${n} of ${N} ticked (${p}%)`;document.getElementById("tkpf").style.width=p+"%";
  const t=localStorage.getItem(S);document.getElementById("tksv").textContent=t?"Saved "+new Date(+t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}):"";}
function where(){if(!heads.length)return;let cur=heads[0];for(const h of heads){if(h.getBoundingClientRect().top<140)cur=h;}document.getElementById("tkb").textContent=cur.textContent.replace(/ \(.*\)$/,"");}
if(heads.length){addEventListener("scroll",where,{passive:true});where();}
items.forEach((el,i)=>{const id=el.id?("#"+el.id):("i"+i);el.dataset.tkid=id;const lab=document.createElement("label");lab.className="tk";
  const isQ=el.matches("div.q,div.drill");lab.innerHTML=`<input type="checkbox"> ${isQ?"Done":"Got it"}`;const cb=lab.querySelector("input");
  cb.checked=!!(load()[page]||{})[id];el.classList.toggle("isdone",cb.checked);
  cb.addEventListener("change",()=>{const s=load();s[page]=s[page]||{};if(cb.checked)s[page][id]=true;else delete s[page][id];localStorage.setItem(K,JSON.stringify(s));localStorage.setItem(S,Date.now());el.classList.toggle("isdone",cb.checked);upd();});
  if(el.tagName==="FIGURE"||el.matches("h2,h3"))el.prepend(lab);else el.prepend(lab);});

if(page==="run.html"){
  const TKEY="econ2-run-timer",FULL=6*3600*1000;
  const tw=document.createElement("span");tw.style.cssText="display:inline-flex;gap:8px;align-items:center";
  tw.innerHTML='<span id="t6" style="font-variant-numeric:tabular-nums;font-size:1.15rem;font-weight:800;color:#c23b3b">6:00:00</span><button id="t6b" type="button" style="font-weight:700;border:2px solid #c23b3b;color:#c23b3b;background:transparent;border-radius:8px;padding:2px 10px;cursor:pointer">Start 6-hour timer</button><button id="t6r" type="button" style="font-size:.8rem;border:1px solid var(--rule,#ccc);background:transparent;color:var(--mute,#666);border-radius:6px;padding:2px 8px;cursor:pointer">Reset</button>';
  bar.prepend(tw);
  const get=()=>{try{return JSON.parse(localStorage.getItem(TKEY))||{left:FULL,end:0,run:false}}catch(e){return{left:FULL,end:0,run:false}}};
  const put=o=>localStorage.setItem(TKEY,JSON.stringify(o));
  const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/3600)+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");};
  function draw(){const o=get();const left=o.run?o.end-Date.now():o.left;const el=document.getElementById("t6");
    if(left<=0){el.textContent="Time is up";document.getElementById("t6b").textContent="Done";return;}
    el.textContent=fmt(left)+(o.run||o.left>=FULL?"":" (paused)");document.getElementById("t6b").textContent=o.run?"Pause":(o.left<FULL?"Resume":"Start 6-hour timer");}
  document.getElementById("t6b").onclick=()=>{const o=get();if(o.run){o.left=o.end-Date.now();o.run=false;}else{o.end=Date.now()+o.left;o.run=true;}put(o);draw();};
  document.getElementById("t6r").onclick=()=>{if(confirm("Reset the 6-hour timer to 6:00:00?")){put({left:FULL,end:0,run:false});draw();}};
  setInterval(draw,1000);draw();
}

/* "Missed it" flag on every question, with a review list in the top bar */
const MK="econ2-missed";
const getM=()=>{try{return JSON.parse(localStorage.getItem(MK)||"{}")}catch(e){return{}}};
const mcss=document.createElement("style");mcss.textContent=`.mk{float:right;display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:.85rem;cursor:pointer;border:2px solid #c23b3b;color:#c23b3b;border-radius:8px;padding:3px 9px;background:var(--panel,#fff);margin:0 0 6px 8px;user-select:none;position:relative;z-index:2}
.mk input{width:17px;height:17px;accent-color:#c23b3b;margin:0}.ismissed{box-shadow:inset 5px 0 0 #c23b3b}.ismissed .mk{background:#c23b3b;color:#fff}
#mklist{position:relative}#mklist summary{cursor:pointer;color:#c23b3b;font-weight:700;list-style:none}#mklist div{position:absolute;right:0;top:26px;background:var(--panel,#fff);border:2px solid #c23b3b;border-radius:8px;padding:8px 12px;max-height:60vh;overflow:auto;min-width:240px;z-index:60}
#mklist a{display:block;padding:2px 0}`;document.head.appendChild(mcss);
const ml=document.createElement("details");ml.id="mklist";ml.innerHTML='<summary>Missed: 0</summary><div></div>';bar.appendChild(ml);
const qs=items.filter(e=>e.matches("div.q"));
function updM(){const m=getM()[page]||{};const ids=Object.keys(m).filter(k=>m[k]);
  ml.querySelector("summary").textContent="Missed: "+ids.length+(ids.length?" (review list)":"");
  ml.querySelector("div").innerHTML=ids.length?ids.map(id=>{const el=document.querySelector('[data-tkid="'+id+'"]');const t=el?(el.querySelector(".qn")||{}).textContent||"Question":"Question";const blk=el&&el.closest("main")?([...document.querySelectorAll(".blockhead")].filter(b=>b.compareDocumentPosition(el)&4).pop()||{}).id:"";return '<a href="#'+(el&&el.id||"")+'">'+(blk?blk.replace("b","Block ")+": ":"")+t+'</a>';}).join(""):"Nothing marked yet.";}
qs.forEach(el=>{const id=el.dataset.tkid;const lab=document.createElement("label");lab.className="mk";lab.innerHTML='<input type="checkbox"> Missed it';const cb=lab.querySelector("input");
  cb.checked=!!(getM()[page]||{})[id];el.classList.toggle("ismissed",cb.checked);
  cb.addEventListener("change",()=>{const m=getM();m[page]=m[page]||{};if(cb.checked)m[page][id]=true;else delete m[page][id];localStorage.setItem(MK,JSON.stringify(m));el.classList.toggle("ismissed",cb.checked);updM();});
  const tk=el.querySelector(":scope>.tk");tk?tk.after(lab):el.prepend(lab);});
updM();
upd();
})();
