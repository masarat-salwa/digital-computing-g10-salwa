/* محرك الدروس السردية (scrollytelling) — نفس بنية موقع العلوم المتكاملة: شريط تقدم، بطل، أشرطة، ظهور تدريجي، مسرح مثبّت، قصة منقسمة، تأكد من فهمك */
(function(){
"use strict";
var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
var clamp=function(x,a,b){return Math.min(b,Math.max(a,x));};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function shuffle(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=b[i];b[i]=b[j];b[j]=t;}return b;}
var KW=["while","for","in","if","elif","else","try","except","finally","break","continue","and","or","not","import","True","False","as"];
function hl(line){
  var out="",i=0,s=line;
  var m=s.match(/^(\s*)(#.*)$/); if(m) return esc(m[1])+'<span class="cm">'+esc(m[2])+"</span>";
  var re=/(f?'''[^]*?'''|f?"[^"]*"|f?'[^']*'|#.*$|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g, last=0, t;
  while((t=re.exec(s))){ out+=esc(s.slice(last,t.index)); var w=t[0];
    if(/^f?['"]/.test(w)) out+='<span class="tk-s">'+esc(w)+"</span>";
    else if(w[0]==="#") out+='<span class="cm">'+esc(w)+"</span>";
    else if(/^\d/.test(w)) out+='<span class="nm">'+esc(w)+"</span>";
    else if(KW.indexOf(w)>=0) out+='<span class="kw">'+w+"</span>";
    else if(/^(print|input|int|float|str|type|len|range|exit|help|upper|lower|capitalize|find|replace|count|center|randint)$/.test(w)) out+='<span class="fn">'+w+"</span>";
    else out+=esc(w);
    last=t.index+w.length; }
  return out+esc(s.slice(last));
}
var H={
  co:function(type,tag,html,cls){return '<div class="co co-'+type+' rv '+(cls||"")+'"><span class="tag">'+tag+'</span>'+html+'</div>';},
  h2:function(s){return '<h2 class="h2 rv">'+s+'</h2>';},
  lead:function(s){return '<p class="lead rv">'+s+'</p>';},
  kick:function(s){return '<div class="kick rv">'+s+'</div>';},
  code:function(code,out,cap){var lines=code.replace(/\n$/,"").split("\n");
    return '<div class="code rv"><div class="bar"><i></i><i></i><i></i><span class="cap">'+(cap||"التعليمات البرمجية")+'</span>'+(out!=null?'<button type="button" data-run>▶ تشغيل</button>':"")+'</div><pre>'+lines.map(function(l){return '<span class="l">'+(hl(l)||" ")+'</span>';}).join("")+'</pre>'+(out!=null?'<div class="out"><b>Program output</b><pre>'+esc(out)+'</pre></div>':"")+'</div>';},
  table:function(head,rows,cap){return '<div class="tbl-x rv"><table class="tbl">'+(cap?'<caption>'+cap+'</caption>':"")+'<thead><tr>'+head.map(function(h){return "<th>"+h+"</th>";}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+c+"</td>";}).join("")+"</tr>";}).join("")+'</tbody></table></div>';},
  cards:function(id,cards,hint){return '<div class="hrow-wrap rv"><div class="hrow" id="'+id+'" tabindex="0">'+cards.map(function(c){return '<article class="hcard">'+(c.ic?'<div class="ic">'+c.ic+'</div>':"")+'<h3>'+c.h+'</h3>'+c.p+'</article>';}).join("")+'</div><div class="hnav"><button type="button" data-row="'+id+'" data-dir="-1" aria-label="السابق">›</button><span class="hint">'+(hint||(cards.length+" بطاقات — اسحب جانبياً"))+'</span><button type="button" data-row="'+id+'" data-dir="1" aria-label="التالي">‹</button></div></div>';},
  tiles:function(cls,arr){return '<div class="'+cls+'">'+arr.map(function(t,i){return '<div class="tile rv" style="transition-delay:'+(i*90)+'ms">'+(t.big?'<div class="big">'+t.big+'</div>':"")+'<h4>'+t.h+'</h4>'+t.p+'</div>';}).join("")+'</div>';},
  flow:function(shapes){return '<div class="flow" data-flow>'+shapes.map(function(s,i){return (i?'<div class="ar"></div>':"")+'<div class="fs '+s[0]+'"><span>'+s[1]+(s[2]?'<small>'+s[2]+'</small>':"")+'</span></div>';}).join("")+'</div>';},
  /* قصة منقسمة: لوحة مثبتة تتغير مع التمرير */
  story:function(art,steps){return '<div class="story" data-story><div class="vis"><img src="assets/art/'+art+'.jpg" alt="" loading="lazy"><div class="dots">'+steps.map(function(){return "<i></i>";}).join("")+'</div><div class="ov"><div class="n">01</div><div class="t"></div></div></div><div class="steps">'+steps.map(function(s,i){return '<div class="st" data-n="'+(i+1)+'" data-t="'+esc(s.t||s.h).replace(/"/g,"&quot;")+'"><h3>'+s.h+'</h3>'+s.p+'</div>';}).join("")+'</div></div>';},
  /* مسرح مثبت: كشف دائري للرسم مع الكلمات */
  stage:function(art,big,tags){return '<section class="lp-track" style="--len:2.2"><div class="lp-stage"><img class="art" src="assets/art/'+art+'.jpg" alt=""><div class="shade"></div><div class="words"><div class="big">'+big+'</div><div class="tags">'+tags.map(function(t){return "<span>"+t+"</span>";}).join("")+'</div></div></div></section>';},
  rev:function(html,label){return '<button class="lp-rev" type="button" aria-expanded="false">'+(label||"أظهر الإجابة")+'</button><div class="lp-sol">'+html+'</div>';}
};
function heroHTML(L,ctx){
  var words=L.title.split(" ").map(function(w,i){return '<span class="w" style="animation-delay:'+(0.15+i*0.09)+'s">'+w+'</span>';}).join(" ");
  var badges=(L.badges||[]).map(function(b,i){var pos=[[8,18],[24,62],[14,40],[30,8],[6,70]][i%5];return '<span class="fb" data-par="'+(0.25+i*0.12)+'" style="left:'+pos[0]+'%;top:'+pos[1]+'%">'+b+'</span>';}).join("");
  return '<section class="hero"><img class="bg" data-par="0.35" src="assets/art/'+L.art+'.jpg" alt=""><div class="float-badges">'+badges+'</div><div class="in">'+
   '<a class="back" href="#lessons?u='+L.unit+'">‹ الدروس</a><div class="kick">'+L.kick+'</div>'+
   '<h1 class="'+(L.title.length>22?"long":"")+'">'+words+(L.en?'<br><span class="acc" style="font-size:.42em;direction:ltr;display:inline-block">'+L.en+'</span>':"")+'</h1>'+
   '<p class="sub">'+L.sub+'</p><div class="hero-row"><div class="glass learn"><h3>نواتج التعلم</h3><ul>'+L.learn.map(function(x){return "<li>"+x+"</li>";}).join("")+'</ul></div>'+
   '<div class="chips">'+(L.chips||[]).map(function(c){return '<div class="glass chip"><span class="num"><b data-count="'+c.n+'">'+c.n+'</b><em>'+(c.u||"")+'</em></span><span class="l">'+c.l+'</span></div>';}).join("")+'</div></div>'+
   '<button class="cta" type="button" data-go="next">ابدأ الدرس ↓</button></div></section>';
}
function qaHTML(){return '<section class="band band-white"><div class="in"><div class="kick">تأكد من فهمك</div><h2 class="h2 rv">اختبر <span class="acc">فهمك</span></h2><p class="lead rv">اضغط <b>+</b> لفتح السؤال، ثم اختر إجابتك أو اكشف الحل.</p><div class="lp-qa"></div><p class="endnote" data-endnote></p><div class="pn" data-pn></div></div></section>';}
function buildQA(host,items){
  if(!host||!items) return;
  items.forEach(function(it){
    var d=document.createElement("div"); d.className="qa rv";
    d.innerHTML='<button class="qa-h" type="button" aria-expanded="false"><span class="qa-tag">'+(it.type==="mcq"?"اختيار من متعدد":it.type==="tf"?"صح أم خطأ":"سؤال مقالي")+'</span><span class="qa-q">'+it.q+'</span><span class="qa-plus">+</span></button><div class="qa-p"></div>';
    host.appendChild(d); var p=d.querySelector(".qa-p");
    renderQ(p,it);
    d.querySelector(".qa-h").onclick=function(){var o=d.classList.toggle("open");this.setAttribute("aria-expanded",o);};
  });
}
function renderQ(p,it,onDone){
  if(it.type==="mcq"){
    var opts=shuffle(it.opts.map(function(t,i){return {t:t,ok:i===0};}));
    p.innerHTML='<div class="choices">'+opts.map(function(o,i){return '<button type="button" data-i="'+i+'">'+o.t+'</button>';}).join("")+'</div><div class="ans">'+(it.ans||"")+'</div>';
    var done=false;
    p.querySelectorAll(".choices button").forEach(function(b){b.onclick=function(){ if(done) return; done=true; var o=opts[+b.dataset.i]; b.classList.add(o.ok?"ok":"bad");
      p.querySelectorAll(".choices button").forEach(function(x){if(opts[+x.dataset.i].ok) x.classList.add("ok");});
      if(it.ans) p.querySelector(".ans").classList.add("show"); if(onDone) onDone(o.ok); };});
  } else if(it.type==="tf"){
    p.innerHTML='<div class="tf"><div class="row"><span class="s">'+(it.s||"")+'</span><button type="button" data-v="1">✓ صح</button><button type="button" data-v="0">✗ خطأ</button></div><div class="ans">'+(it.ans||"")+'</div></div>';
    var dn=false;
    p.querySelectorAll(".tf button").forEach(function(b){b.onclick=function(){ if(dn) return; dn=true; var good=(b.dataset.v==="1")===!!it.ok; b.classList.add(good?"ok":"bad");
      if(!good) p.querySelector('button[data-v="'+(it.ok?1:0)+'"]').classList.add("ok"); p.querySelector(".ans").classList.add("show"); if(onDone) onDone(good);};});
  } else { p.innerHTML=(it.pre||"")+H.rev(it.ans); }
}
var off=null;
function mount(app,L,ctx){
  if(off) off();
  var body=L.html(H);
  app.innerHTML='<div class="ff lp" id="lp-'+L.id+'"><div class="ff-progress"><i></i></div>'+heroHTML(L,ctx)+body+qaHTML()+'</div>';
  app.scrollTop=0;
  var root=app.querySelector(".lp"), $=function(s){return root.querySelector(s);}, $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s));};
  buildQA($(".lp-qa"), (window.DC.bank||[]).filter(function(q){return q.l===L.id;}).slice(0,6));
  $("[data-endnote]").innerHTML='صفحات الدرس في الكتاب: <a href="#book/'+(L.page[0]+3)+'">ص '+L.page[0]+'</a> ← <a href="#book/'+(L.page[1]+3)+'">ص '+L.page[1]+'</a> · <a href="#bank?l='+L.id+'">بنك أسئلة الدرس</a> · <a href="#lessons?u='+L.unit+'">العودة إلى دروس الوحدة</a>';
  $("[data-pn]").innerHTML=(ctx.prev?'<a href="#lessons/'+ctx.prev.id+'"><small>الدرس السابق</small>'+ctx.prev.title+'</a>':"<span></span>")+(ctx.next?'<a href="#lessons/'+ctx.next.id+'" style="text-align:left"><small>الدرس التالي</small>'+ctx.next.title+'</a>':"");
  var bar=$(".ff-progress i");
  var Hh=app.clientHeight||760; function setH(){Hh=app.clientHeight||760; root.style.setProperty("--H",Hh+"px");} setH();
  $$("[data-go='next']").forEach(function(b){b.onclick=function(){var n=root.querySelector(".hero").nextElementSibling; if(n) app.scrollTo({top:n.offsetTop,behavior:reduce?"auto":"smooth"});};});
  root.addEventListener("click",function(e){
    var r=e.target.closest(".lp-rev"); if(r){var s=r.nextElementSibling;var o=s.classList.toggle("show");r.setAttribute("aria-expanded",o);r.dataset.l=r.dataset.l||r.textContent;r.textContent=o?"إخفاء":r.dataset.l;return;}
    var run=e.target.closest("[data-run]"); if(run){var out=run.closest(".code").querySelector(".out"); out.classList.toggle("show"); run.textContent=out.classList.contains("show")?"■ إخفاء":"▶ تشغيل"; return;}
    var n=e.target.closest("[data-row]"); if(n){var row=root.querySelector("#"+n.dataset.row);var w=row.firstElementChild.getBoundingClientRect().width+18;row.scrollBy({left:(+n.dataset.dir)*w*(-1),behavior:reduce?"auto":"smooth"});}
  });
  /* parallax + pinned stages (rAF, scroll-linked) */
  var pars=$$("[data-par]"), stages=$$(".lp-track"), stories=$$("[data-story]"), flows=$$("[data-flow]");
  var ticking=false;
  function render(){
    var st=app.scrollTop, ar=app.getBoundingClientRect();
    if(!reduce){
      pars.forEach(function(el){var r=el.getBoundingClientRect(); if(r.bottom<ar.top-200||r.top>ar.bottom+200) return; var k=+el.dataset.par||.3; el.style.transform="translate3d(0,"+(st*k*0.5).toFixed(1)+"px,0)"+(el.tagName==="IMG"?" scale(1.06)":"");});
    }
    stages.forEach(function(t){var r=t.getBoundingClientRect(); var span=Math.max(1,t.offsetHeight-Hh); var p=clamp((ar.top-r.top)/span,0,1);
      var img=t.querySelector(".art"); var rad=12+p*80; img.style.clipPath="circle("+rad.toFixed(1)+"% at 50% 50%)"; img.style.transform="scale("+(1.25-p*0.25).toFixed(3)+")";
      var tags=t.querySelectorAll(".tags span"); tags.forEach(function(s,i){s.classList.toggle("on",p>(0.18+i*0.16));});
      var big=t.querySelector(".big"); big.style.transform="translateY("+((0.5-p)*60).toFixed(1)+"px) scale("+(0.9+p*0.15).toFixed(3)+")"; big.style.opacity=(0.35+p*1.3).toFixed(2);
    });
    stories.forEach(function(sv){var steps=sv.querySelectorAll(".st"); var mid=ar.top+Hh*0.5, act=0;
      steps.forEach(function(s,i){var r=s.getBoundingClientRect(); if(r.top<mid) act=i;});
      if(sv._act!==act){sv._act=act; steps.forEach(function(s,i){s.classList.toggle("on",i===act);});
        var vis=sv.querySelector(".vis"); vis.querySelector(".n").textContent=(act+1<10?"0":"")+(act+1); vis.querySelector(".t").innerHTML=steps[act].dataset.t;
        vis.querySelectorAll(".dots i").forEach(function(d,i){d.classList.toggle("on",i===act);});
        var img=vis.querySelector("img"); var ang=[[0,0,1.05],[-4,3,1.15],[4,-3,1.12],[-3,-4,1.2],[3,4,1.1],[0,5,1.18],[-5,0,1.14]][act%7];
        if(!reduce) img.style.transform="translate("+ang[0]+"%,"+ang[1]+"%) scale("+ang[2]+")"; img.style.filter="hue-rotate("+((act%3)*6)+"deg) saturate("+(1+act*0.08)+")";}
    });
    flows.forEach(function(f){var r=f.getBoundingClientRect(); var p=clamp((ar.bottom-r.top)/(r.height+Hh*0.35),0,1); var sh=f.querySelectorAll(".fs"); var n=Math.ceil(p*sh.length*1.1); sh.forEach(function(s,i){s.classList.toggle("on",reduce||i<n);});});
    var maxS=app.scrollHeight-app.clientHeight; bar.style.width=(maxS>0?st/maxS*100:0).toFixed(1)+"%";
  }
  function onScroll(){ if(ticking) return; ticking=true; requestAnimationFrame(function(){ticking=false; if(!document.body.contains(root)){off&&off();return;} render();}); }
  var rT=0; function onResize(){clearTimeout(rT); rT=setTimeout(function(){setH();render();},80);}
  app.addEventListener("scroll",onScroll,{passive:true}); window.addEventListener("resize",onResize);
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target);}});},{root:app,threshold:0.08});
    $$(".rv").forEach(function(n){io.observe(n);});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){countUp(e.target);io2.unobserve(e.target);}});},{root:app,threshold:0.4});
    $$("[data-count]").forEach(function(n){io2.observe(n);});
  } else $$(".rv").forEach(function(n){n.classList.add("on");});
  off=function(){app.removeEventListener("scroll",onScroll);window.removeEventListener("resize",onResize);off=null;};
  render();
}
function countUp(el){var to=parseFloat(el.dataset.count); if(isNaN(to)) return; if(reduce){el.textContent=to;return;} var t0=performance.now(),D=1200;
  (function f(now){var k=clamp((now-t0)/D,0,1),e=1-Math.pow(1-k,3); el.textContent=Math.round(to*e); if(k<1) requestAnimationFrame(f);})(t0);}
function leave(){ if(off) off(); }
window.DCEngine={mount:mount,leave:leave,H:H,renderQ:renderQ,shuffle:shuffle,esc:esc,hl:hl,reduce:reduce,countUp:countUp};
})();
