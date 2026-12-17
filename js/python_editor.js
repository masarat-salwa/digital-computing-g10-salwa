/* محرر بايثون — DC101: CodeMirror 5 + Skulpt (محليان، يعملان دون اتصال) */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function shuffle(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=b[i];b[i]=b[j];b[j]=t;}return b;}
var D=window.PYED, EX=D.examples, XS=D.exercises;
var TIME_LIMIT=6000, OUT_LIMIT=20000;

/* ---------- المحرر ---------- */
var cm=CodeMirror($("#cmHost"),{value:EX[0].code,mode:"python",lineNumbers:true,indentUnit:4,tabSize:4,indentWithTabs:false,
  extraKeys:{Tab:function(c){ if(c.somethingSelected()) c.indentSelection("add"); else c.replaceSelection("    ","end"); },
             "Shift-Tab":function(c){c.indentSelection("subtract");}},
  direction:"ltr", lineWrapping:false, viewportMargin:Infinity, inputStyle:"textarea"});
var cmWrap=cm.getWrapperElement(); cmWrap.setAttribute("dir","ltr");

/* ---------- المخرجات ---------- */
var out=$("#out"), outText="";
function setOut(s){outText=s; renderOut();}
function appendOut(s){outText+=s; if(outText.length>OUT_LIMIT+2000) outText=outText.slice(0,OUT_LIMIT+2000); renderOut();}
function renderOut(){ out.textContent=outText; out.scrollTop=out.scrollHeight; }
function status(msg,cls){var s=$("#status"); s.textContent=msg||""; s.className="py-status "+(cls||"");}

/* ---------- نافذة الإدخال ---------- */
var dlg=$("#inDlg"), dlgInput=$("#inVal"), dlgPrompt=$("#inPrompt"), pendingInput=null;
function askInput(prompt){
  return new Promise(function(resolve,reject){
    dlgPrompt.textContent=prompt||"أدخل قيمة:";
    dlgInput.value=""; dlg.hidden=false;
    setTimeout(function(){dlgInput.focus();},30);
    pendingInput={resolve:resolve,reject:reject,t:Date.now()};
  });
}
function closeInput(ok){
  if(!pendingInput) return; var p=pendingInput; pendingInput=null; dlg.hidden=true;
  Sk.execStart=(Sk.execStart||Date.now())+(Date.now()-p.t); /* لا يُحسب وقت انتظار المستخدم ضمن مهلة التنفيذ */
  if(ok) p.resolve(dlgInput.value); else p.reject(new Error("__INPUT_CANCELLED__"));
  setTimeout(function(){cm.focus();},30);
}
$("#inOk").onclick=function(){closeInput(true);};
$("#inCancel").onclick=function(){closeInput(false);};
dlgInput.addEventListener("keydown",function(e){ if(e.key==="Enter"){e.preventDefault();closeInput(true);} else if(e.key==="Escape"){e.preventDefault();closeInput(false);} });

/* ---------- تشغيل بايثون ---------- */
var running=false, runToken=0;
function builtinRead(x){ if(Sk.builtinFiles===undefined||Sk.builtinFiles["files"][x]===undefined) throw "File not found: '"+x+"'"; return Sk.builtinFiles["files"][x]; }
function pyErrorText(e){
  var msg=(e&&e.toString)?e.toString():String(e);
  var ar="";
  if(/TimeLimitError/.test(msg)) ar="توقف البرنامج لأنه استغرق وقتاً طويلاً. تحقق من عدم وجود حلقة تكرار لا تنتهي (مثل while True بدون break).";
  else if(/__OUTPUT_LIMIT__/.test(msg)) ar="توقف البرنامج لأنه طبع كمية كبيرة جداً من المخرجات. تحقق من حلقة التكرار.";
  else if(/__INPUT_CANCELLED__/.test(msg)) ar="أُلغي الإدخال، فتوقف البرنامج.";
  else if(/__NO_MORE_INPUT__/.test(msg)) ar="طلب البرنامج مدخلات أكثر من المتوقع في هذا التمرين.";
  else if(/SyntaxError|ParseError|TokenError|IndentationError/.test(msg)) ar="خطأ في كتابة التعليمات: تحقق من الأقواس وعلامات الاقتباس والنقطتين الرأسيتين والمسافة البادئة.";
  else if(/NameError/.test(msg)) ar="اسم غير معرّف: تحقق من كتابة اسم المتغير أو الدالة بشكل صحيح (الأحرف الكبيرة والصغيرة مهمة).";
  else if(/ZeroDivisionError/.test(msg)) ar="قسمة على صفر.";
  else if(/ValueError/.test(msg)) ar="قيمة غير مناسبة، مثل تحويل نص غير رقمي إلى عدد.";
  else if(/TypeError/.test(msg)) ar="نوع بيانات غير مناسب للعملية، مثل جمع نص مع عدد.";
  else if(/IndexError/.test(msg)) ar="فهرس خارج حدود السلسلة النصية.";
  return {msg:msg.replace(/__OUTPUT_LIMIT__|__INPUT_CANCELLED__|__NO_MORE_INPUT__/g,"").trim(), ar:ar};
}
/* opts: inputs = مصفوفة مدخلات جاهزة (للتصحيح التلقائي) أو null للإدخال التفاعلي */
function runPy(code, opts){
  opts=opts||{};
  return new Promise(function(resolve){
    var output="", queue=opts.inputs?opts.inputs.slice():null, err=null;
    Sk.configure({
      output:function(t){ output+=t; if(output.length>OUT_LIMIT) throw new Error("__OUTPUT_LIMIT__"); if(!opts.silent) appendOut(t); },
      read:builtinRead, __future__:Sk.python3,
      inputfun:function(prompt){
        prompt=prompt==null?"":String(prompt);
        if(queue){
          if(!queue.length) throw new Error("__NO_MORE_INPUT__");
          var v=String(queue.shift()); output+=prompt+v+"\n"; if(!opts.silent) appendOut(prompt+v+"\n"); return v;
        }
        output+=prompt; appendOut(prompt);
        return askInput(prompt).then(function(v){ output+=v+"\n"; appendOut(v+"\n"); return v; });
      },
      inputfunTakesPrompt:true,
      execLimit:TIME_LIMIT
    });
    Sk.execLimit=TIME_LIMIT; Sk.execStart=Date.now();
    var myToken=++runToken;
    var guard=setTimeout(function(){ if(myToken===runToken && pendingInput){ /* لا شيء */ } },0);
    Sk.misceval.asyncToPromise(function(){ return Sk.importMainWithBody("<stdin>",false,code,true); }).then(function(){
      resolve({output:output,error:null});
    },function(e){ resolve({output:output,error:e}); });
  });
}
function setBusy(b){ running=b; $("#runBtn").disabled=b; $("#checkBtn").disabled=b; $("#runBtn").textContent=b?"… جارٍ التشغيل":"▶ تشغيل"; }

function doRun(){
  if(running) return;
  setOut(""); status(""); setBusy(true);
  runPy(cm.getValue()).then(function(r){
    setBusy(false);
    if(r.error){ var t=pyErrorText(r.error); appendOut((outText&&!/\n$/.test(outText)?"\n":"")+"⚠ "+(t.ar?t.ar+"\n":"")+t.msg+"\n"); status("انتهى التشغيل مع خطأ","bad"); $("#out").classList.add("has-err"); }
    else { if(!outText) appendOut("(لا توجد مخرجات)\n"); status("تم التشغيل بنجاح","ok"); $("#out").classList.remove("has-err"); }
  });
}
$("#runBtn").onclick=doRun;
$("#clearBtn").onclick=function(){ if(running) return; cm.setValue(""); setOut(""); status(""); $("#fb").hidden=true; cm.focus(); };
$("#resetBtn").onclick=function(){ if(running) return; cm.setValue(current.kind==="ex"?current.item.code:(current.item.starter||"")); setOut(""); status(""); $("#fb").hidden=true; };

/* ---------- القوائم ---------- */
var current={kind:"ex", item:EX[0]};
function renderLists(){
  $("#exList").innerHTML=EX.map(function(x,i){return '<button type="button" class="py-item" data-ex="'+i+'"><span class="n">'+(i+1)+'</span><span class="t"><b>'+esc(x.title)+'</b><small>'+esc(x.lesson)+'</small></span><span class="pg">ص '+x.page+'</span></button>';}).join("");
  $("#xsList").innerHTML=XS.map(function(x,i){return '<button type="button" class="py-item" data-xs="'+i+'"><span class="n">'+(i+1)+'</span><span class="t"><b>'+esc(x.title)+'</b><small>'+esc(x.topic)+(x.type==="mcq"?" · اختيار من متعدد":"")+'</small></span><span class="pg">ص '+x.page+'</span><span class="done" aria-hidden="true"></span></button>';}).join("");
}
function markDone(){ XS.forEach(function(x,i){ var b=$('[data-xs="'+i+'"]'); if(b) b.classList.toggle("solved", !!solved[x.id]); }); var n=XS.filter(function(x){return solved[x.id];}).length; $("#score").textContent="التمارين المحلولة: "+n+" / "+XS.length; }
var solved={};

function selectExample(i){
  var x=EX[i]; current={kind:"ex",item:x};
  $$(".py-item").forEach(function(b){b.classList.remove("active");}); $('[data-ex="'+i+'"]').classList.add("active");
  $("#taskBox").innerHTML='<div class="py-task-h"><span class="kind">مثال من الكتاب</span><b>'+esc(x.title)+'</b><span class="pg">صفحة الكتاب '+x.page+'</span></div><p>'+esc(x.desc)+'</p>';
  $("#editorPane").classList.remove("mcq-mode");
  cm.setValue(x.code); setOut(""); status(""); $("#fb").hidden=true; setTimeout(function(){cm.refresh();},20);
  $("#resetBtn").textContent="↺ إعادة المثال"; $("#checkBtn").hidden=true;
  $("#fileName").textContent="example_"+(i+1)+".py";
  showTab("ex");
}
var mcqOrder={};
function selectExercise(i){
  var x=XS[i]; current={kind:"xs",item:x};
  $$(".py-item").forEach(function(b){b.classList.remove("active");}); $('[data-xs="'+i+'"]').classList.add("active");
  var h='<div class="py-task-h"><span class="kind xs">تمرين '+(i+1)+'</span><b>'+esc(x.title)+'</b><span class="pg">صفحة الكتاب '+x.page+'</span></div><p>'+esc(x.task)+(x.expectText?' <code class="inl" dir="ltr">'+esc(x.expectText)+'</code>':"")+'</p>';
  if(x.type==="mcq"){
    if(!mcqOrder[x.id]) mcqOrder[x.id]=shuffle(x.options);
    h+='<pre class="py-qcode" dir="ltr">'+esc(x.code)+'</pre><div class="py-opts" id="opts">'+mcqOrder[x.id].map(function(o,k){return '<button type="button" class="py-opt" data-opt="'+k+'"><span class="ltr-out" dir="ltr">'+esc(o)+'</span></button>';}).join("")+'</div>';
  } else {
    h+='<p class="py-tests">بيانات التصحيح: '+x.tests.map(function(t){return t.inputs.length?'مدخلات <code class="inl" dir="ltr">'+esc(t.inputs.join(" , "))+'</code>':'بدون إدخال';}).join(" · ")+'</p>';
  }
  $("#taskBox").innerHTML=h;
  $("#fb").hidden=true;
  if(x.type==="mcq"){
    $("#editorPane").classList.add("mcq-mode");
    $$("#opts .py-opt").forEach(function(b){ b.onclick=function(){ checkMcq(x, mcqOrder[x.id][+b.dataset.opt], b); }; });
  } else {
    $("#editorPane").classList.remove("mcq-mode");
    cm.setValue(x.starter||""); setOut(""); status("");
    setTimeout(function(){cm.refresh();},20);
  }
  $("#resetBtn").textContent="↺ إعادة التمرين"; $("#checkBtn").hidden=(x.type==="mcq");
  $("#fileName").textContent="exercise_"+(i+1)+".py";
  showTab("xs");
}
function showTab(k){ $$(".py-tab").forEach(function(b){var on=b.dataset.tab===k; b.classList.toggle("active",on); b.setAttribute("aria-selected",on);}); $("#exList").hidden=(k!=="ex"); $("#xsList").hidden=(k!=="xs"); }
$$(".py-tab").forEach(function(b){ b.onclick=function(){ showTab(b.dataset.tab); }; });
document.addEventListener("click",function(e){ var b=e.target.closest(".py-item"); if(!b) return; if(running) return; if(b.dataset.ex!=null) selectExample(+b.dataset.ex); else selectExercise(+b.dataset.xs); });

/* ---------- التصحيح ---------- */
function norm(s){ return String(s).replace(/\r/g,"").split("\n").map(function(l){return l.replace(/\s+$/,"");}).join("\n").replace(/^\n+|\n+$/g,""); }
function feedback(ok, html){ var f=$("#fb"); f.hidden=false; f.className="py-fb "+(ok?"ok":"bad"); f.innerHTML=html; }
function checkMcq(x, val, btn){
  var ok = val===x.answer;
  $$("#opts .py-opt").forEach(function(b){ b.classList.remove("right","wrong"); });
  btn.classList.add(ok?"right":"wrong");
  if(ok){ solved[x.id]=true; $$("#opts .py-opt").forEach(function(b){ if(b.textContent===x.answer) b.classList.add("right"); }); feedback(true,"<b>✔ إجابة صحيحة! أحسنت.</b>"); }
  else feedback(false,"<b>✘ إجابة غير صحيحة.</b> حاول مرة أخرى. <details><summary>تلميح</summary>"+esc(x.hint)+"</details>");
  markDone();
}
$("#checkBtn").onclick=function(){
  if(running || current.kind!=="xs" || current.item.type==="mcq") return;
  var x=current.item, code=cm.getValue();
  if(!code.replace(/#[^\n]*/g,"").trim() || norm(code)===norm(x.starter||"")){ feedback(false,"<b>اكتب الحل أولاً</b> ثم اضغط «تحقق من الحل»."); return; }
  setBusy(true); setOut(""); status("");
  var results=[], k=0;
  (function next(){
    if(k>=x.tests.length){ finish(); return; }
    var t=x.tests[k++];
    runPy(code,{inputs:t.inputs, silent:true}).then(function(r){ results.push({t:t,r:r,ok:!r.error && norm(r.output)===norm(t.expect)}); next(); });
  })();
  function finish(){
    setBusy(false);
    var all=results.every(function(q){return q.ok;});
    var html=results.map(function(q,j){
      var e=q.r.error?pyErrorText(q.r.error):null;
      return '<div class="py-case '+(q.ok?"ok":"bad")+'"><div class="ch">'+(q.ok?"✔":"✘")+' المحاولة '+(j+1)+(q.t.inputs.length?' — المدخلات: <code dir="ltr">'+esc(q.t.inputs.join(" , "))+'</code>':"")+'</div>'+
        '<div class="cmp"><div><small>المخرجات المتوقعة</small><pre dir="ltr">'+esc(q.t.expect)+'</pre></div><div><small>مخرجات برنامجك</small><pre dir="ltr">'+esc(q.r.output.replace(/\n$/,""))+(e?'<span class="err">⚠ '+esc((e.ar?e.ar+" ":"")+e.msg)+'</span>':(!q.r.output?"(لا توجد مخرجات)":""))+'</pre></div></div></div>';
    }).join("");
    if(all){ solved[x.id]=true; feedback(true,"<b>✔ أحسنت! الحل صحيح.</b> تطابقت المخرجات مع المتوقع."+html); }
    else feedback(false,"<b>✘ الحل غير صحيح بعد.</b> قارن مخرجات برنامجك بالمخرجات المتوقعة وعدّل الكود. <details><summary>تلميح</summary>"+esc(x.hint)+"</details>"+html);
    markDone();
  }
};

/* ---------- بدء ---------- */
renderLists(); markDone();
var q=new URLSearchParams(location.search);
if(q.get("x") && +q.get("x")>=1 && +q.get("x")<=XS.length) selectExercise(+q.get("x")-1); else selectExample(0);
window.PYED_DEBUG={cm:cm, runPy:runPy};
})();
