/* الحوسبة الرقمية DC101 — الموجّه والصفحات والألعاب والمختبر (يعمل دون اتصال عبر file://) */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var E=window.DCEngine, H=E.H, shuffle=E.shuffle, esc=E.esc;
var app=function(){return $("#app");};
var NAV=[["#home","الرئيسية"],["#lessons","الدروس"],["#lab","المختبر الافتراضي"],["python.html","محرر بايثون"],["#games","الألعاب"],["#bank","بنك الأسئلة"],["#glossary","المصطلحات"],["#summaries","الملخصات"],["#plan","الخطة"],["#book","الكتاب"]];
var U=function(id){return DC.units.filter(function(u){return u.id===id;})[0];};
var LS=function(id){return DC.lessons.filter(function(l){return l.id===id;})[0];};
/* حجم الخط للسبورة الذكية */
var FS=[1,1.15,1.3,1.5,1.75], fsi=+(localStorage.getItem("dc-fs")||0)||0;
function applyFS(){document.documentElement.style.setProperty("--fs",FS[fsi]);try{localStorage.setItem("dc-fs",fsi);}catch(e){}}
function renderNav(active){
  $("#nav").innerHTML=NAV.map(function(n){var k=n[0].slice(1);return '<a href="'+n[0]+'" class="'+(active===k?"active":"")+'">'+n[1]+'</a>';}).join("")+
  '<span class="fs-ctl" title="حجم الخط"><button type="button" id="fsDn" aria-label="تصغير الخط">A−</button><button type="button" id="fsUp" aria-label="تكبير الخط">A+</button></span><button type="button" class="pill-btn'+(document.body.classList.contains("board")?" active":"")+'" id="boardBtn">وضع السبورة</button>';
  $("#fsUp").onclick=function(){fsi=Math.min(FS.length-1,fsi+1);applyFS();};
  $("#fsDn").onclick=function(){fsi=Math.max(0,fsi-1);applyFS();};
  $("#boardBtn").onclick=function(){document.body.classList.toggle("board");this.classList.toggle("active");};
}
function setH(){document.documentElement.style.setProperty("--H",(app().clientHeight||760)+"px");}
var homeOff=null;
function renderHome(){
  renderNav("home");
  var nB=DC.bank.length,nG=DC.glossary.length;
  app().innerHTML='<div class="ff home"><div class="ff-progress"><i></i></div><section class="home-hero"><span class="orb" data-p="-.15" style="width:260px;height:260px;background:radial-gradient(circle,#22d3ee55,transparent 70%);top:-60px;right:30%"></span><span class="orb" data-p=".2" style="width:340px;height:340px;background:radial-gradient(circle,#0e4d9233,transparent 70%);bottom:-120px;left:-60px"></span>'+
   '<div><div class="kick">DC101 · مرحلة تأسيسية مشتركة · نظام المسارات</div><h1>الحوسبة <span class="acc" style="color:var(--cyan)">الرقمية</span></h1><p class="sub">الأمن السيبراني وبرمجة Python والمنتجات الرقمية — دروس سردية تتحرك بالتمرير، ومختبر افتراضي، وألعاب، وبنك أسئلة، تعمل دون اتصال بعد فتح الموقع مرة واحدة (أما الأدوات الخارجية مثل PyCharm وDraw.io فتحتاج اتصالًا).</p><p class="meta">ثانوية سلوى — نظام المسارات · منطقة حولي التعليمية</p><div class="actions"><a class="btn" href="#lessons">ابدأ الدروس</a><a class="btn ghost" href="#lab">المختبر الافتراضي</a><a class="btn ghost" href="#games">الألعاب</a></div></div>'+
   '<div class="art" data-p=".12"><img src="assets/art/home.jpg" alt="رسم تقني مميز للحوسبة الرقمية"></div></section>'+
   H.stage("cyber",'ثلاث <span class="acc">وحدات</span>',DC.units.map(function(u){return u.title;}))+
   '<section class="band band-white"><div class="in">'+H.kick("محتوى المقرر")+H.h2('الوحدات و<span class="acc">الدروس</span>')+
   H.story("python",DC.units.map(function(u){var ls=DC.lessons.filter(function(l){return l.unit===u.id;});return {h:"الوحدة "+u.num+": "+u.title+' <span class="en">'+u.en+'</span>',t:u.title,p:"<ul>"+ls.map(function(l){return '<li><a href="#lessons/'+l.id+'">'+l.code+" "+l.title+"</a></li>";}).join("")+'</ul><p class="endnote">صفحات الكتاب '+u.pages[0]+' – '+u.pages[1]+'</p><a class="btn sm" href="#lessons?u='+u.id+'">دروس الوحدة</a>'};}))+'</div></section>'+
   '<section class="band band-cream"><div class="in">'+H.kick("كل ما تحتاجه")+H.h2('أدوات <span class="acc">التعلم</span>')+'<div class="home-tiles">'+
   [["#lessons","📘","الدروس",DC.lessons.length+" درساً سردياً"],["#lab","🧪","المختبر الافتراضي","8 أدوات ومحاكيات"],["python.html","🐍","محرر بايثون","أمثلة من الكتاب وتمارين بتصحيح تلقائي"],["#games","🎮","الألعاب","مطابقة · سحب وإفلات · ذاكرة · صح وخطأ"],["#bank","❓","بنك الأسئلة",nB+" سؤالاً من إعداد الموقع مبنية على الكتاب"],["#glossary","🔤","المفردات والمصطلحات",nG+" مصطلحاً"],["#summaries","📝","الملخصات","ملخص لكل درس"],["#plan","🗓️","خطة توزيع المنهج","2026 – 2027"],["#book","📖","الكتاب","164 صفحة"]].map(function(t,i){return '<a class="htile rv" style="transition-delay:'+(i*70)+'ms" href="'+t[0]+'"><span class="ic">'+t[1]+'</span><b>'+t[2]+'</b><span>'+t[3]+'</span></a>';}).join("")+'</div></div></section>'+
   '<section class="band band-dark"><div class="in">'+H.kick("الاعتمادات")+H.h2('ال<span class="acc">اعتمادات</span>')+'<div class="credits">'+
   '<div class="rv"><small>المدرسة</small><b>ثانوية سلوى — نظام المسارات</b><br>منطقة حولي التعليمية</div><div class="rv"><small>الإدارة</small><b>المديرة: أ. شريفة عبدالعزيز سعود الصقر</b><b><br>المديرات المساعدات: أ. إيمان عبدالوهاب جاسم عبدالله / أ. معالي عواد حربي الحيص</b></div><div class="rv"><small>الإعداد</small><b>تصميم وإعداد: أ. بروج شعيب</b></div></div>'+
   '<p class="endnote" style="color:#a5f3fc">المحتوى من كتاب «الحوسبة الرقمية – مقرر DC101» – وزارة التربية، دولة الكويت، الطبعة الثالثة 2026/2027م.</p></div></section></div>';
  mountMotion();
}
/* حركة الصفحات غير الدرسية (الرئيسية): rAF parallax + مسرح + قصة + ظهور */
function mountMotion(){
  var root=$(".ff",app()); if(!root) return; setH();
  var a=app(); var stages=$$(".lp-track",root), stories=$$("[data-story]",root), ps=$$("[data-p]",root), bar=$(".ff-progress i",root), tk=false;
  function r(){var st=a.scrollTop, ar=a.getBoundingClientRect(), Hh=a.clientHeight;
    if(!E.reduce) ps.forEach(function(el){el.style.transform="translate3d(0,"+(st*(+el.dataset.p)).toFixed(1)+"px,0)";});
    stages.forEach(function(t){var rr=t.getBoundingClientRect(),p=Math.min(1,Math.max(0,(ar.top-rr.top)/Math.max(1,t.offsetHeight-Hh)));var img=$(".art",t);img.style.clipPath="circle("+(12+p*80).toFixed(1)+"% at 50% 50%)";img.style.transform="scale("+(1.25-p*.25)+")";$$(".tags span",t).forEach(function(s,i){s.classList.toggle("on",p>.18+i*.18);});});
    stories.forEach(function(sv){var steps=$$(".st",sv),act=0;steps.forEach(function(s,i){if(s.getBoundingClientRect().top<ar.top+Hh*.5) act=i;});if(sv._a!==act){sv._a=act;steps.forEach(function(s,i){s.classList.toggle("on",i===act);});$(".n",sv).textContent="0"+(act+1);$(".t",sv).innerHTML=steps[act].dataset.t;$$(".dots i",sv).forEach(function(d,i){d.classList.toggle("on",i===act);});var im=$(".vis img",sv);if(!E.reduce) im.style.transform="scale("+(1.05+act*.06)+") translate("+(act*3-3)+"%,"+(act*2-2)+"%)";}});
    var m=a.scrollHeight-a.clientHeight; if(bar) bar.style.width=(m>0?st/m*100:0)+"%";}
  function on(){if(tk) return;tk=true;requestAnimationFrame(function(){tk=false;if(!document.body.contains(root)){a.removeEventListener("scroll",on);return;}r();});}
  a.addEventListener("scroll",on,{passive:true});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target);}});},{root:a,threshold:.08});
  $$(".rv",root).forEach(function(n){io.observe(n);}); r();
}
function renderLessons(id){
  renderNav("lessons");
  var q=new URLSearchParams(location.hash.split("?")[1]||""), uid=q.get("u");
  if(!id){
    var units=uid?DC.units.filter(function(u){return u.id===uid;}):DC.units;
    app().innerHTML='<div class="page-wrap"><div class="panel"><span class="kick">'+(uid?"وحدة واحدة":"كل الوحدات")+'</span><h1>الدروس</h1><p>'+DC.lessons.length+' درساً مرتبة حسب الكتاب، لكل درس صفحة سردية تتحرك بالتمرير مع «تأكد من فهمك».</p><div class="actions">'+DC.units.map(function(u){return '<a class="btn '+(uid===u.id?"":"ghost")+'" href="#lessons?u='+u.id+'">'+u.num+' '+u.title+'</a>';}).join("")+'<a class="btn '+(uid?"ghost":"")+'" href="#lessons">الكل</a></div>'+
    units.map(function(u){return '<section class="unit-block"><header class="unit-head"><span class="un">'+u.num+'</span><div><small>'+u.en+'</small><h2>'+u.title+'</h2></div><a class="btn ghost sm" href="#book/'+u.pdf+'">افتتاحية الوحدة في الكتاب</a></header><div class="grid-cards">'+
      DC.lessons.filter(function(l){return l.unit===u.id;}).map(function(l){return '<a class="card" href="#lessons/'+l.id+'"><img class="thumb" src="assets/art/'+l.art+'.jpg" alt="" loading="lazy" style="object-position:'+(30+(+l.code.split("-")[1])*8)+'% 50%"><span class="lcode">'+l.code+'</span><div class="b"><b>'+l.title+'</b><p>'+l.en+' · صفحة الكتاب '+l.page[0]+'</p></div></a>';}).join("")+'</div></section>';}).join("")+'</div></div>';
    return;
  }
  var L=LS(id)||DC.lessons[0], i=DC.lessons.indexOf(L);
  var nb=function(x){return x?{id:x.id,title:x.code+" "+x.title}:null;};
  E.mount(app(),L,{prev:nb(DC.lessons[i-1]),next:nb(DC.lessons[i+1])});
  var d=$("[data-idxdemo]"); if(d){var s="Free Kuwait";d.innerHTML=s.split("").map(function(c,k){return '<div><small>'+k+'</small><b>'+(c===" "?"␣":c)+'</b><small>'+(k-s.length)+'</small></div>';}).join("");}
}
function renderBank(){
  renderNav("bank");
  var q=new URLSearchParams(location.hash.split("?")[1]||""), lid=q.get("l")||"", mode=q.get("m")||"";
  var items=DC.bank.filter(function(b){return !lid||b.l===lid;});
  app().innerHTML='<div class="page-wrap"><div class="panel"><span class="kick">بنك الأسئلة</span><h1>بنك <span style="color:var(--cyan)">الأسئلة</span></h1><p>'+DC.bank.length+' سؤالاً من إعداد الموقع مبنية على محتوى الكتاب (ليست أسئلة الكتاب): اختيار من متعدد، صح أم خطأ، وأسئلة مقالية مع إجاباتها النموذجية.</p>'+
   '<div class="actions"><select class="search" style="max-width:420px" id="bl"><option value="">كل الدروس</option>'+DC.lessons.map(function(l){return '<option value="'+l.id+'" '+(l.id===lid?"selected":"")+'>'+l.code+' '+l.title+'</option>';}).join("")+'</select><a class="btn" href="#bank?m=quiz'+(lid?"&l="+lid:"")+'">اختبار قصير عشوائي (10 أسئلة)</a></div><div id="bscore"></div></div><div class="lp-qa" id="bq"></div></div>';
  $("#bl").onchange=function(){location.hash="#bank"+(this.value?"?l="+this.value:"");};
  var list=mode==="quiz"?shuffle(items.filter(function(b){return b.type!=="open";})).slice(0,10):items;
  var sc=0,done=0;
  list.forEach(function(it,k){var d=document.createElement("div");d.className="qa open";var L=LS(it.l);
    d.innerHTML='<div class="qa-h" style="cursor:default"><span class="qa-tag">'+(k+1)+' · '+(L?L.code:"")+'</span><span class="qa-q">'+it.q+'</span></div><div class="qa-p"></div>';
    $("#bq").appendChild(d); E.renderQ($(".qa-p",d),it,function(ok){done++;if(ok)sc++; $("#bscore").innerHTML='<span class="score">النتيجة: '+sc+' / '+done+'</span>';});});
}
function renderGlossary(){
  renderNav("glossary");
  app().innerHTML='<div class="page-wrap"><div class="panel"><span class="kick">المفردات والمصطلحات</span><h1>قاموس <span style="color:var(--cyan)">المصطلحات</span></h1><input class="search" id="gs" placeholder="ابحث بالعربية أو الإنجليزية…"></div><div class="gl-list" id="gl"></div></div>';
  function draw(f){f=(f||"").toLowerCase();$("#gl").innerHTML=DC.glossary.filter(function(g){return !f||(g[0]+g[1]+g[2]).toLowerCase().indexOf(f)>=0;}).map(function(g){var L=LS(g[3]);return '<div class="gl"><b>'+g[0]+'</b><span class="en">'+esc(g[1])+'</span><p>'+esc(g[2])+'</p><a class="endnote" href="#lessons/'+g[3]+'">'+(L?L.code+" "+L.title:"")+'</a></div>';}).join("");}
  $("#gs").oninput=function(){draw(this.value);}; draw("");
}
function renderSummaries(){
  renderNav("summaries");
  app().innerHTML='<div class="page-wrap"><div class="panel"><span class="kick">الملخصات</span><h1>ملخصات <span style="color:var(--cyan)">الدروس</span></h1><p>أهم أفكار كل درس من الكتاب في نقاط مختصرة.</p></div>'+DC.units.map(function(u){return '<h2 style="color:var(--cobalt)">الوحدة '+u.num+': '+u.title+'</h2><div class="sum">'+DC.lessons.filter(function(l){return l.unit===u.id;}).map(function(l){return '<div class="s"><h3>'+l.code+' '+l.title+'</h3><ul>'+(DC.summaries[l.id]||[]).map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+'</ul><a class="btn sm" href="#lessons/'+l.id+'">افتح الدرس</a></div>';}).join("")+'</div>';}).join("")+'</div>';
}
function renderPlan(){
  renderNav("plan");
  var lk=function(id,t){return id?'<a href="#lessons/'+id+'">'+t+'</a>':t;};
  app().innerHTML='<div class="page-wrap"><div class="panel"><span class="kick">التوجيه الفني · العام الدراسي 2026/2027 · الفصل الأول</span><h1>خطة توزيع <span style="color:var(--cyan)">المنهج</span></h1><p>مادة الحوسبة الرقمية (DC101) – مجال التكنولوجيا والذكاء الاصطناعي – مرحلة تأسيسية مشتركة – نظام المسارات. حصتان أسبوعياً، المجموع الكلي 24 حصة.</p>'+
   H.table(["الأسبوع","التاريخ","الأمن السيبراني / المنتجات الرقمية","برمجة Python","الملاحظات"],DC.plan.map(function(r){return ["<b>"+r[0]+"</b>",r[1],lk(r[4],r[2]),lk(r[5],r[3]),r[6]||""];}),"المصدر: خطة توزيع المنهج (التكنولوجيا والذكاء الاصطناعي) 2026-2027. الخطة قابلة للتعديل بحسب المستجدات والعطل والإجازات الرسمية.")+'</div></div>';
  $$(".rv",app()).forEach(function(n){n.classList.add("on");});
}
function renderBook(n){
  renderNav("book"); n=Math.max(1,Math.min(164,parseInt(n,10)||1));
  var pad=("00"+n).slice(-3);
  app().innerHTML='<div class="page-wrap"><div class="book"><div class="bar"><a class="btn" href="#book/'+Math.max(1,n-1)+'">› السابقة</a><span>صفحة الملف</span><input id="bp" type="number" min="1" max="164" value="'+n+'"><span>من 164 (الصفحة المطبوعة '+Math.max(0,n-3)+')</span><a class="btn" href="#book/'+Math.min(164,n+1)+'">التالية ‹</a></div><img src="assets/book/p-'+pad+'.jpg" alt="صفحة '+n+' من كتاب الحوسبة الرقمية"><div class="actions">'+DC.units.map(function(u){return '<a class="btn ghost sm" href="#book/'+u.pdf+'">الوحدة '+u.num+'</a>';}).join("")+'<a class="btn ghost sm" href="#book/16">الفهرس</a></div></div></div>';
  $("#bp").onchange=function(){location.hash="#book/"+this.value;};
}
/* ================= الألعاب ================= */
var GAMES=[["match","مطابقة المصطلحات"],["drag","سحب وإفلات (تصنيف)"],["memory","بطاقات الذاكرة"],["tf","صح أم خطأ السريع"],["quiz","اختبار قصير"],["order","رتّب الخطوات"],["output","ماذا سيطبع البرنامج؟"],["rps","حجر · ورقة · مقص"],["capitals","تحدي العواصم"],["guess","خمّن العدد"]];
function tabs(base,list,cur){return '<div class="tabs">'+list.map(function(g){return '<a class="'+(g[0]===cur?"active":"")+'" href="#'+base+'/'+g[0]+'">'+g[1]+'</a>';}).join("")+'</div>';}
function renderGames(g){
  renderNav("games"); g=g||"match";
  app().innerHTML='<div class="page-wrap"><div class="panel"><span class="kick">الألعاب التعليمية</span><h1>العب <span style="color:var(--cyan)">وتعلّم</span></h1>'+tabs("games",GAMES,g)+'<div class="gbox" id="gb"></div></div></div>';
  var gb=$("#gb"); (GM[g]||GM.match)(gb);
}
var SORTS=[{t:"صنّف عوامل المصادقة",bins:["ما تعرفه","ما تملكه","ما أنت عليه"],items:[["كلمات المرور",0],["OTP - PIN",0],["مفتاح الأمان المادي",1],["الكروت الذكية",1],["الأجهزة الذكية",1],["بصمة الأصابع",2],["بصمة الوجه",2],["بصمة العين",2]]},
{t:"صنّف أنواع البيانات",bins:["str","int","float","bool"],items:[["'Kuwait'",0],["'15 Beirut street'",0],["12",1],["1947",1],["1930.750",2],["50.00",2],["True",3],["False",3]]},
{t:"صنّف أنواع الأخطاء",bins:["Syntax Error","Runtime Error","Logical Error"],items:[["نسيان : بعد if",0],["whlie x < 10:",0],["print(5 / 0)",1],["int('abc')",1],["print('5' + 10)",1],["length + width للمساحة",2],["if score < 50: Successful",2]]},
{t:"صنّف محاور CIA",bins:["السرية","النزاهة","التوفر"],items:[["البطاقة البنكية + PIN",0],["حماية الصور الخاصة",0],["منع التلاعب بالمعلومات",1],["إبلاغ المستخدم بالعمليات المصرفية",1],["الخدمة متاحة على مدار الساعة",2],["الحماية من الانقطاعات",2]]}];
var GM={
 match:function(gb){var set=shuffle(DC.glossary).slice(0,6),sel=null,ok=0;
  gb.innerHTML='<p>اختر مصطلحاً ثم اختر تعريفه. <span class="score" id="ms">0 / 6</span> <button class="btn sm" id="mr">جولة جديدة</button></p><div class="match"><div class="col" id="ma"></div><div class="col" id="mb"></div></div>';
  $("#ma").innerHTML=set.map(function(g,i){return '<button class="mbtn" data-i="'+i+'"><b>'+g[0]+'</b> <span class="en">'+esc(g[1])+'</span></button>';}).join("");
  $("#mb").innerHTML=shuffle(set.map(function(g,i){return [g,i];})).map(function(x){return '<button class="mbtn" data-j="'+x[1]+'">'+esc(x[0][2])+'</button>';}).join("");
  $$("#ma .mbtn").forEach(function(b){b.onclick=function(){if(b.classList.contains("done"))return;$$("#ma .mbtn").forEach(function(x){x.classList.remove("sel");});b.classList.add("sel");sel=b;};});
  $$("#mb .mbtn").forEach(function(b){b.onclick=function(){if(!sel||b.classList.contains("done"))return; if(sel.dataset.i===b.dataset.j){sel.classList.remove("sel");sel.classList.add("done");b.classList.add("done");ok++;$("#ms").textContent=ok+" / 6";if(ok===6)$("#ms").textContent="أحسنت! 6 / 6";sel=null;}else{b.classList.add("bad");setTimeout(function(){b.classList.remove("bad");},400);}};});
  $("#mr").onclick=function(){GM.match(gb);};},
 drag:function(gb,k){k=k||0;var S=SORTS[k];
  gb.innerHTML='<div class="tabs">'+SORTS.map(function(s,i){return '<a href="javascript:void 0" data-k="'+i+'" class="'+(i===k?"active":"")+'">'+s.t+'</a>';}).join("")+'</div><p>اسحب كل بطاقة إلى الصندوق المناسب (أو اضغط البطاقة ثم الصندوق). <span class="score" id="ds">0 / '+S.items.length+'</span></p><div class="pool" id="pool">'+shuffle(S.items.map(function(x,i){return [x,i];})).map(function(x){return '<button class="chipd" data-b="'+x[0][1]+'">'+esc(x[0][0])+'</button>';}).join("")+'</div><div class="bins">'+S.bins.map(function(b,i){return '<div class="bin" data-b="'+i+'"><h4>'+esc(b)+'</h4><div class="in"></div></div>';}).join("")+'</div>';
  $$(".tabs a",gb).forEach(function(a){a.onclick=function(){GM.drag(gb,+a.dataset.k);};});
  var sel=null,ok=0;
  function drop(chip,bin){if(!bin||chip.classList.contains("ok"))return; if(chip.dataset.b===bin.dataset.b){chip.classList.remove("sel","bad");chip.classList.add("ok");$(".in",bin).appendChild(chip);ok++;$("#ds").textContent=ok+" / "+S.items.length+(ok===S.items.length?" — ممتاز!":"");}else{chip.classList.add("bad");setTimeout(function(){chip.classList.remove("bad");},500);}}
  $$(".chipd",gb).forEach(function(c){
    c.onclick=function(){if(c.classList.contains("ok"))return;$$(".chipd",gb).forEach(function(x){x.classList.remove("sel");});c.classList.add("sel");sel=c;};
    c.addEventListener("pointerdown",function(e){if(c.classList.contains("ok"))return;var sx=e.clientX,sy=e.clientY,moved=false,ghost=null;
      function mv(ev){if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return; if(!moved){moved=true;ghost=c.cloneNode(true);ghost.classList.add("dragging");document.body.appendChild(ghost);}
        ghost.style.left=(ev.clientX-40)+"px";ghost.style.top=(ev.clientY-20)+"px";$$(".bin",gb).forEach(function(b){var r=b.getBoundingClientRect();b.classList.toggle("hot",ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom);});}
      function up(ev){document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);if(ghost){ghost.remove();var t=$$(".bin",gb).filter(function(b){return b.classList.contains("hot");})[0];$$(".bin",gb).forEach(function(b){b.classList.remove("hot");});drop(c,t);}}
      document.addEventListener("pointermove",mv);document.addEventListener("pointerup",up);});
  });
  $$(".bin",gb).forEach(function(b){b.addEventListener("click",function(){if(sel){drop(sel,b);sel=null;}});});},
 memory:function(gb){var set=shuffle(DC.glossary).slice(0,6),cards=[];set.forEach(function(g,i){cards.push([i,g[0]]);cards.push([i,g[1]]);});cards=shuffle(cards);var open=[],moves=0,found=0;
  gb.innerHTML='<p>اقلب بطاقتين لتطابق المصطلح العربي مع الإنجليزي. <span class="score" id="mm">المحاولات: 0</span> <button class="btn sm" id="mr2">جولة جديدة</button></p><div class="mem">'+cards.map(function(c,i){return '<button class="mcard" data-k="'+c[0]+'"><span class="f">DC</span><span class="k">'+esc(c[1])+'</span></button>';}).join("")+'</div>';
  $("#mr2").onclick=function(){GM.memory(gb);};
  $$(".mcard",gb).forEach(function(c){c.onclick=function(){if(c.classList.contains("flip")||c.classList.contains("done")||open.length===2)return;c.classList.add("flip");open.push(c);
    if(open.length===2){moves++;$("#mm").textContent="المحاولات: "+moves;var a=open[0],b=open[1];if(a.dataset.k===b.dataset.k){setTimeout(function(){a.classList.add("done");b.classList.add("done");open=[];found++;if(found===6)$("#mm").textContent="أحسنت! أنهيت في "+moves+" محاولة";},350);}else setTimeout(function(){a.classList.remove("flip");b.classList.remove("flip");open=[];},900);}};});},
 tf:function(gb){var qs=shuffle(DC.bank.filter(function(b){return b.type==="tf";})),i=0,sc=0;
  function nx(){if(i>=qs.length){gb.innerHTML='<h2>انتهت الجولة: '+sc+' / '+qs.length+'</h2><button class="btn" id="ag">العب مرة أخرى</button>';$("#ag").onclick=function(){GM.tf(gb);};return;}
   var q=qs[i];gb.innerHTML='<p><span class="score">'+(i+1)+' / '+qs.length+' · النقاط '+sc+'</span></p><h2 style="color:var(--cobalt)">'+q.q+'</h2><div id="tq"></div><button class="btn" id="nx" style="display:none">التالي ←</button>';
   E.renderQ($("#tq"),q,function(ok){if(ok)sc++;$("#nx").style.display="";});$("#nx").onclick=function(){i++;nx();};}
  nx();},
 quiz:function(gb){var qs=shuffle(DC.bank.filter(function(b){return b.type==="mcq";})).slice(0,10),i=0,sc=0;
  function nx(){if(i>=qs.length){gb.innerHTML='<h2>نتيجتك: '+sc+' / 10</h2><button class="btn" id="ag">اختبار جديد</button>';$("#ag").onclick=function(){GM.quiz(gb);};return;}
   var q=qs[i],L=LS(q.l);gb.innerHTML='<p><span class="score">السؤال '+(i+1)+' / 10 · الصحيح '+sc+'</span> <small>'+(L?L.code+" "+L.title:"")+'</small></p><h2 style="color:var(--cobalt)">'+q.q+'</h2><div id="tq"></div><button class="btn" id="nx" style="display:none">التالي ←</button>';
   E.renderQ($("#tq"),q,function(ok){if(ok)sc++;$("#nx").style.display="";});$("#nx").onclick=function(){i++;nx();};}
  nx();},
 order:function(gb,k){var SETS=[["خطوات إنشاء البرنامج",["تحديد المشكلة","إعداد خطة الحل (الخوارزمية)","خرائط التدفق","كتابة البرنامج","اختبار البرنامج","إصدار البرنامج","توثيق البرنامج"]],["خطوات إعداد المشروع",["فكرة المشروع","إعداد بيئة العمل","إعداد هيكل المشروع","كتابة التعليمات البرمجية","اختبار المشروع","تطوير المشروع","توثيق المشروع","مشاركة المشروع","الاستمرار في التعلم"]],["أولويات العمليات الحسابية",["العمليات داخل الأقواس","رفع الأسس","الضرب والقسمة","الجمع والطرح"]],["دورة معالجة البيانات",["إدخال","تخزين","معالجة","إخراج"]]];
  k=k||0;var S=SETS[k],cur=shuffle(S[1]);
  gb.innerHTML='<div class="tabs">'+SETS.map(function(s,i){return '<a href="javascript:void 0" data-k="'+i+'" class="'+(i===k?"active":"")+'">'+s[0]+'</a>';}).join("")+'</div><p>استخدم الأسهم لترتيب الخطوات ثم اضغط «تحقق».</p><div class="order" id="ol"></div><button class="btn" id="ck">تحقق</button> <span id="om" class="score"></span>';
  $$(".tabs a",gb).forEach(function(a){a.onclick=function(){GM.order(gb,+a.dataset.k);};});
  function draw(){$("#ol").innerHTML=cur.map(function(t,i){return '<div class="it"><span class="n">'+(i+1)+'</span>'+t+'<span class="mv"><button data-u="'+i+'" aria-label="أعلى">▲</button><button data-d="'+i+'" aria-label="أسفل">▼</button></span></div>';}).join("");
   $$("#ol button").forEach(function(b){b.onclick=function(){var i=+(b.dataset.u||b.dataset.d),j=b.dataset.u!=null?i-1:i+1;if(j<0||j>=cur.length)return;var t=cur[i];cur[i]=cur[j];cur[j]=t;draw();};});}
  draw();$("#ck").onclick=function(){var c=0;$$("#ol .it").forEach(function(el,i){var g=cur[i]===S[1][i];if(g)c++;el.classList.toggle("ok",g);el.classList.toggle("bad",!g);});$("#om").textContent=c===cur.length?"ترتيب صحيح! أحسنت":c+" / "+cur.length+" في مكانها الصحيح";};},
 output:function(gb){var ks=shuffle(["arith","idx","concat2","rep","len","find","logic","order","wcont","fcont","energy","slice","upper","center"]).slice(0,6),i=0,sc=0;
  function nx(){if(i>=ks.length){gb.innerHTML='<h2>النتيجة: '+sc+' / '+ks.length+'</h2><button class="btn" id="ag">جولة جديدة</button>';$("#ag").onclick=function(){GM.output(gb);};return;}
   var c=DC.code[ks[i]],right=c[1];var others=shuffle(Object.keys(DC.code).filter(function(k){return k!==ks[i]&&DC.code[k][1];})).slice(0,3).map(function(k){return DC.code[k][1];});
   gb.innerHTML='<p><span class="score">'+(i+1)+' / '+ks.length+' · '+sc+'</span> ماذا سيطبع البرنامج التالي؟ (أمثلة الكتاب)</p>'+H.code(c[0],null,"مثال من الكتاب")+'<div id="tq"></div><button class="btn" id="nx" style="display:none">التالي ←</button>';
   $(".code",gb).classList.add("on");E.renderQ($("#tq"),{type:"mcq",opts:[right].concat(others).map(function(o){return '<pre style="direction:ltr;text-align:left;margin:0;font-family:Consolas,monospace;font-size:.8em;white-space:pre-wrap">'+esc(o)+'</pre>';})},function(ok){if(ok)sc++;$("#nx").style.display="";});$("#nx").onclick=function(){i++;nx();};}
  nx();},
 rps:function(gb){var O=[["حجر","🪨"],["ورقة","📄"],["مقص","✂️"]],me=0,pc=0;
  gb.innerHTML='<p>لعبة حجر، ورقة، مقص — من أمثلة المنتجات الرقمية في الكتاب (ص 151): يستقبل من اللاعب أحد الخيارات، ويختار الحاسوب عشوائياً، ثم يحدد الفائز.</p><div class="actions">'+O.map(function(o,i){return '<button class="btn" data-i="'+i+'" style="font-size:1.2em">'+o[1]+' '+o[0]+'</button>';}).join("")+'</div><h2 id="rr" style="color:var(--cobalt)"></h2><span class="score" id="rs">أنت 0 – الحاسوب 0</span>'+H.code("import random\noptions = ['rock', 'paper', 'scissors']\nplayer = input('rock, paper or scissors? ')\ncomputer = random.choice(options)\nif player == computer:\n    print('Draw')\nelif (player == 'rock' and computer == 'scissors') or (player == 'paper' and computer == 'rock') or (player == 'scissors' and computer == 'paper'):\n    print('You win')\nelse:\n    print('Computer wins')",null,"فكرة البرنامج بلغة Python (إثرائي)");
  $(".code",gb).classList.add("on");
  $$(".actions .btn",gb).forEach(function(b){b.onclick=function(){var p=+b.dataset.i,c=Math.floor(Math.random()*3),r=(p-c+3)%3;if(r===1)me++;if(r===2)pc++;$("#rr").textContent="أنت: "+O[p][1]+" "+O[p][0]+" — الحاسوب: "+O[c][1]+" "+O[c][0]+" ← "+(r===0?"تعادل":r===1?"فزت!":"فاز الحاسوب");$("#rs").textContent="أنت "+me+" – الحاسوب "+pc;};});},
 capitals:function(gb){var C=[["الكويت","الكويت"],["المملكة العربية السعودية","الرياض"],["مصر","القاهرة"],["الأردن","عمّان"],["قطر","الدوحة"],["البحرين","المنامة"],["سلطنة عمان","مسقط"],["الإمارات العربية المتحدة","أبوظبي"],["فرنسا","باريس"],["اليابان","طوكيو"],["المغرب","الرباط"],["تونس","تونس"]];var qs=shuffle(C).slice(0,5),i=0,pts=0;
  function nx(){if(i>=qs.length){gb.innerHTML='<h2>المجموع النهائي للنقاط: '+pts+' / 5</h2><button class="btn" id="ag">العب مرة أخرى</button>';$("#ag").onclick=function(){GM.capitals(gb);};return;}
   var q=qs[i];gb.innerHTML='<p>تحدي العواصم (ص 151): يعرض اسم دولة عشوائياً، وتزداد النقاط بمقدار واحد عند كل إجابة صحيحة. <span class="score">النقاط: '+pts+'</span></p><h2 style="color:var(--cobalt)">ما عاصمة '+q[0]+'؟</h2><div id="tq"></div><button class="btn" id="nx" style="display:none">التالي ←</button>';
   var wr=shuffle(C.filter(function(c){return c[1]!==q[1];})).slice(0,3).map(function(c){return c[1];});
   E.renderQ($("#tq"),{type:"mcq",opts:[q[1]].concat(wr)},function(ok){if(ok)pts++;$("#nx").style.display="";});$("#nx").onclick=function(){i++;nx();};}
  nx();},
 guess:function(gb){var n=1+Math.floor(Math.random()*30),t=0;
  gb.innerHTML='<p>ورقة عمل (13) – الإثرائي: يولّد البرنامج رقماً عشوائياً بين 1 و 30، وعليك تخمينه.</p><div class="field"><label>Enter a number between 1 and 30:</label><input id="gn" type="number" min="1" max="30" dir="ltr"></div><button class="btn" id="go">خمّن</button> <button class="btn ghost" id="nw">رقم جديد</button><div class="console" id="gc" style="margin-top:12px"></div>';
  var con=$("#gc");function out(s){con.textContent+=s+"\n";}
  $("#go").onclick=function(){var v=parseInt($("#gn").value,10);if(isNaN(v)){out("ValueError: invalid literal for int()");return;}t++;out("Enter a number between 1 and 30: "+v);
   if(v>30||v<1)out("Please enter a number between 1 and 30");else if(v<n)out("The number is low. Try again.");else if(v>n)out("The number is high. Try again.");else out("Congratulations! You guessed the correct number. ("+t+" tries)");};
  $("#nw").onclick=function(){GM.guess(gb);};}
};
window.DCGames=GM;
function route(){
  if(window.DCLab) DCLab.leave&&DCLab.leave(); E.leave();
  var h=location.hash||"#home", p=h.slice(1).split("?")[0].split("/");
  setH();
  try{
  if(p[0]==="lessons") renderLessons(p[1]);
  else if(p[0]==="bank") renderBank();
  else if(p[0]==="glossary") renderGlossary();
  else if(p[0]==="summaries") renderSummaries();
  else if(p[0]==="plan") renderPlan();
  else if(p[0]==="book") renderBook(p[1]);
  else if(p[0]==="games") renderGames(p[1]);
  else if(p[0]==="lab"){renderNav("lab"); DCLab.render(app(),p[1]);}
  else renderHome();
  }catch(e){console.error(e);app().innerHTML='<div class="page-wrap"><div class="panel"><h1>تعذّر عرض الصفحة</h1><a class="btn" href="#home">الرئيسية</a></div></div>';}
  if(p[0]!=="lessons"||!p[1]) app().scrollTop=0;
}
applyFS();
addEventListener("hashchange",route); addEventListener("resize",setH);
document.addEventListener("DOMContentLoaded",route);
})();
