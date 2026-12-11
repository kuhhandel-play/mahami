/* مهامي — استيراد المواعيد من رسالة ملزوقة.
   بيحمّل نفس ملف التطبيق الأصلي، ويضيف الميزة فوقه في المتصفح.
   لو ملف التطبيق اتغير ومفيش نقطة التركيب، بيشغل النسخة الأصلية زي ما هي. */
(function () {
  var CORE = '/mahami/assets/index-DGHx3LiK.js';
  var FEATURE = String.raw`/* ================= مهامي — استيراد مواعيد من رسالة ملزوقة ================= */
function apNorm(s){
  return String(s==null?"":s)
    .replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-1632)})
    .replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-1776)})
    .replace(/[\u064B-\u0652\u0670\u0640]/g,"")
    .replace(/[\u0622\u0623\u0625]/g,"\u0627")
    .replace(/\u0649/g,"\u064A")
    .replace(/\u0629/g,"\u0647")
    .replace(/[\u0624\u0626]/g,"\u0621")
    .replace(/[\u2013\u2014\u2212]/g,"-")
    .replace(/\u00A0/g," ")
    .replace(/\s+/g," ")
    .trim();
}
function apWords(s){
  return apNorm(s).replace(/[^\u0621-\u064AA-Za-z0-9\s]/g," ").replace(/\s+/g," ").trim();
}
var AP_DAYS={"الاحد":0,"الاثنين":1,"الاتنين":1,"الثلاثاء":2,"التلات":2,"الثلاث":2,"الاربعاء":3,"الاربع":3,"الخميس":4,"الجمعه":5,"السبت":6};
var AP_SPEC=[
  ["المخ والأعصاب",["مخ واعصاب","المخ والاعصاب","اعصاب","عصاب","مخ"]],
  ["أوعية دموية",["اوعيه دمويه","اوعيه","اوعية","دمويه","دموية","وعائيه"]],
  ["عيادة القلب",["عياده القلب","قلب","القلب"]],
  ["باطنة",["باطنه","باطني"]],
  ["أطفال",["اطفال","طفل"]],
  ["عيون",["عيون","رمد"]],
  ["أسنان",["اسنان","ضرس"]],
  ["جلدية",["جلديه"]],
  ["عظام",["عظام","مفاصل"]],
  ["أنف وأذن",["انف واذن","انف","اذن"]],
  ["مسالك",["مسالك","بوليه"]],
  ["نساء وتوليد",["نساء وتوليد","نساء","توليد"]],
  ["صدر",["صدر","صدريه"]],
  ["جهاز هضمي",["جهاز هضمي","هضمي","هضميه"]],
  ["كشف",["كشف عام","كشف"]]
];
var AP_STOP=/^(?:الاسم|اسم|العياده|عياده|التخصص|القسم|الكشف|التاريخ|تاريخ|اليوم|يوم|الشيفت|شيفت|الوقت|الساعه|الميعاد|وقت|كود|رقم|الحجز|الموعد|موعد|اتحجز|اتحجزت|محجوز|تم|كشف|استشاري|استشاريه|الاحد|الاثنين|الاتنين|التلات|الثلاث|الثلاثاء|الاربع|الاربعاء|الخميس|الجمعه|السبت|النهارده|بكره|التامين|الصحي|ده|الايصال|ايصال|من|الي|ل|في|فى|علي|على)$/;
function apPad(n){return String(n).padStart(2,"0")}
function apDateStr(d){return d.getFullYear()+"-"+apPad(d.getMonth()+1)+"-"+apPad(d.getDate())}
function apToday(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function apExtractDate(s){
  var str=apNorm(s);
  var m=str.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m){var dt=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));if(!isNaN(dt))return{date:apDateStr(dt),raw:m[0]}}
  m=str.match(/(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{2,4}))?/);
  if(m){
    var y=m[3]?Number(m[3]):new Date().getFullYear();
    if(y<100)y+=2000;
    var day=Number(m[1]),mo=Number(m[2]);
    if(mo>12&&day<=12){var tmp=day;day=mo;mo=tmp}
    var d2=new Date(y,mo-1,day);
    if(isNaN(d2)||mo<1||mo>12)return null;
    if(!m[3]){
      var diff=Math.round((d2.getTime()-apToday().getTime())/86400000);
      if(diff<-60)d2=new Date(y+1,mo-1,day);
    }
    return{date:apDateStr(d2),raw:m[0]};
  }
  return null;
}
function apExtractWeekday(s){
  var n=apWords(s);
  for(var k in AP_DAYS){if(new RegExp("(^|\\s)"+k+"(\\s|$)").test(n))return{idx:AP_DAYS[k],key:k}}
  return null;
}
function apExtractTime(s){
  var str=apNorm(s);
  var m=str.match(/(?:من\s*)?(\d{1,2})(?::(\d{2}))?\s*(?:ل|الي|to|-)\s*(\d{1,2})(?::(\d{2}))?/);
  if(!m)return null;
  var h1=Number(m[1]),mi1=m[2]?Number(m[2]):0,h2=Number(m[3]),mi2=m[4]?Number(m[4]):0;
  if(h1>23||h2>23)return null;
  var n=str,suffix="";
  if(/الضهر|ظهر|بعد الضهر|مساء|مسائ|(^|\s)م(\s|$)/.test(n))suffix="م";
  else if(/صباح|(^|\s)ص(\s|$)/.test(n))suffix="ص";
  else if(h1>=1&&h1<=6)suffix="م";
  else if(h1>=7&&h1<=12)suffix="ص";
  return{text:h1+":"+apPad(mi1)+" \u2013 "+h2+":"+apPad(mi2)+(suffix?" "+suffix:""),raw:m[0]};
}
function apExtractSpec(s){
  var n=apWords(s);
  for(var i=0;i<AP_SPEC.length;i++){
    var label=AP_SPEC[i][0],keys=AP_SPEC[i][1];
    for(var j=0;j<keys.length;j++){
      var k=apNorm(keys[j]);
      if(new RegExp("(^|\\s)"+k+"(\\s|$)").test(n))return{label:label,key:k,index:n.indexOf(k)};
    }
  }
  return null;
}
function apKnownName(line,ctx){
  var n=apWords(line),names=(ctx&&ctx.names)||[];
  for(var i=0;i<names.length;i++){
    var full=String(names[i]||""),f=apNorm(full);
    if(!f)continue;
    var first=f.split(" ")[0];
    if(first.length>1&&new RegExp("(^|\\s)"+first+"(\\s|$)").test(n))return full;
    if(f.length>2&&n.indexOf(f)>=0)return full;
  }
  return "";
}
function apNameWords(raw){
  var words=String(raw||"").replace(/[0-9\u0660-\u0669\u06F0-\u06F9]/g," ").split(/[\s,،.؛;:()\[\]\-–—_\/]+/);
  var keep=[],afterClinic=false;
  for(var i=0;i<words.length;i++){
    var w=words[i].replace(/[^\u0621-\u064A\u0660-\u0669]/g,"");
    if(w.length<2){afterClinic=false;continue}
    var nw=apNorm(w);
    var isClinic=nw==="عياده";
    if(afterClinic){afterClinic=isClinic;continue}
    afterClinic=isClinic;
    if(AP_STOP.test(nw))continue;
    var sp=apExtractSpec(w);
    if(sp)continue;
    keep.push(w);
  }
  return keep;
}
function apNameFromLine(rawLine,normLine,ctx,spec){
  var known=apKnownName(rawLine,ctx);
  if(known)return known;
  if(/\d/.test(normLine))return "";
  if(spec){
    var before=normLine.slice(0,spec.index);
    var bw=apNameWords(before);
    if(bw.length>=1&&bw.length<=4)return bw.join(" ");
    return "";
  }
  var ws=apNameWords(rawLine);
  if(ws.length<1||ws.length>4)return "";
  return ws.join(" ");
}
function apFromLine(line,ctx){
  var norm=apNorm(line);
  var res={who:"",what:"",date:"",time:"",code:""};
  var codeM=norm.match(/(?:كود|رقم)\s*(?:الحجز|الموعد)?\s*:?\s*([A-Za-z0-9][A-Za-z0-9\-\/]{2,})/);
  var work=norm;
  if(codeM){res.code=codeM[1];work=work.replace(codeM[0]," ")}
  var d=apExtractDate(work);
  if(d){res.date=d.date;work=work.replace(d.raw," ")}
  var t=apExtractTime(work);
  if(t){res.time=t.text;work=work.replace(t.raw," ")}
  var sp=apExtractSpec(work);
  if(sp){res.what=sp.label}
  if(!res.date){
    var wd=apExtractWeekday(work);
    if(wd){var base=apToday(),shift=(wd.idx-base.getDay()+7)%7;res.date=apDateStr(new Date(base.getFullYear(),base.getMonth(),base.getDate()+shift))}
  }
  res.who=apNameFromLine(line,norm,ctx,sp);
  return res;
}
function apLabel(rawLine,norm){
  var rules=[
    ["code",/^(?:كود الحجز|رقم الحجز|كود الموعد|رقم الموعد|كود|الكود)\s*:?\s*([A-Za-z0-9][A-Za-z0-9\-\/]{2,})$/],
    ["who",/^(?:الاسم|اسم المريض|اسم|المريض)\s*[:\-]?\s*(.+)$/],
    ["what",/^(?:العياده|عياده|التخصص|القسم|نوع الكشف|الكشف)\s*[:\-]?\s*(.+)$/],
    ["date",/^(?:التاريخ|تاريخ الحجز|تاريخ|اليوم|يوم)\s*[:\-]?\s*(.+)$/],
    ["time",/^(?:الشيفت|شيفت|الوقت|الساعه|الميعاد|وقت)\s*[:\-]?\s*(.+)$/]
  ];
  for(var i=0;i<rules.length;i++){
    var m=norm.match(rules[i][1]);
    if(!m)continue;
    var field=rules[i][0],value="";
    if(field==="code")value=m[1];
    else{
      var sep=rawLine.search(/[:：]/);
      if(sep>=0)value=rawLine.slice(sep+1).trim();
      else{
        var rm=rawLine.match(/^(?:الاسم|اسم المريض|اسم|المريض|العيادة|عياده|العياده|التخصص|القسم|نوع الكشف|الكشف|التاريخ|تاريخ الحجز|تاريخ|اليوم|يوم|الشيفت|شيفت|الوقت|الساعة|الساعه|الميعاد|وقت)\s*[:\-–]?\s*/);
        value=rm?rawLine.slice(rm[0].length).trim():m[1];
      }
    }
    if(!value)continue;
    return{field:field,value:value};
  }
  return null;
}
function apImportParse(raw,ctx){
  var out=[],cur=null;
  var flush=function(){if(cur&&(cur.who||cur.date))out.push(cur);cur=null};
  var ensure=function(){if(!cur)cur={who:"",what:"",date:"",time:"",code:""};return cur};
  var lines=String(raw||"").split(/\r?\n/);
  for(var i=0;i<lines.length;i++){
    var line=lines[i],norm=apNorm(line);
    if(!norm){flush();continue}
    if(/^(ده الايصال|الايصال|شكرا|تمام|اوك|نقدي|تامين)$/.test(norm))continue;
    var lab=apLabel(line,norm);
    if(lab){
      if(lab.field==="who"&&cur&&cur.who&&apNorm(cur.who)!==apNorm(lab.value))flush();
      var rec=ensure();
      if(lab.field==="who")rec.who=apKnownName(lab.value,ctx)||lab.value;
      else if(lab.field==="what"){var lsp=apExtractSpec(lab.value);rec.what=lsp?lsp.label:lab.value}
      else if(lab.field==="date"){var ld=apExtractDate(lab.value);rec.date=ld?ld.date:""}
      else if(lab.field==="time"){var lt=apExtractTime(lab.value);rec.time=lt?lt.text:lab.value}
      else if(lab.field==="code")rec.code=lab.value;
      continue;
    }
    var info=apFromLine(line,ctx);
    if(!info.who&&!info.what&&!info.date&&!info.time&&!info.code)continue;
    if(!cur&&!info.date&&!info.code&&!apKnownName(line,ctx))continue;
    if(cur&&((info.date&&cur.date&&info.date!==cur.date)||(info.who&&cur.who&&apNorm(info.who)!==apNorm(cur.who))))flush();
    var r2=ensure();
    if(info.who&&!r2.who)r2.who=info.who;
    if(info.what&&!r2.what)r2.what=info.what;
    if(info.date&&!r2.date)r2.date=info.date;
    if(info.time&&!r2.time)r2.time=info.time;
    if(info.code&&!r2.code)r2.code=info.code;
  }
  flush();
  return out.filter(function(r){return r.who||r.date});
}

function apImportSection(props){
  var appts=props.appts,setAppts=props.setAppts,ready=props.ready;
  var txtState=k.useState(""),txt=txtState[0],setTxt=txtState[1];
  var prevState=k.useState([]),preview=prevState[0],setPreview=prevState[1];
  var msgState=k.useState(""),msg=msgState[0],setMsg=msgState[1];
  var openState=k.useState(false),open=openState[0],setOpen=openState[1];
  var ctx={names:appts.items.map(function(it){return it.who}).filter(Boolean)};
  var convert=function(){
    if(!ready)return;
    var parsed=apImportParse(txt,ctx);
    if(!parsed.length){setPreview([]);setMsg("مقدرتش أطلع مواعيد من النص ده. خلي كل حاجة في سطر: الاسم، العيادة، التاريخ، الشيفت، كود الحجز.");return}
    setPreview(parsed.map(function(p,i){return{key:"p"+i+"-"+Date.now(),who:p.who,what:p.what,date:p.date,time:p.time,code:p.code}}));
    setMsg(parsed.length===1?"لقيت موعد واحد. راجعه وعدّل اللي ناقص.":"لقيت "+parsed.length+" مواعيد. راجعهم وعدّل اللي ناقص.");
  };
  var patchItem=function(key,field,value){
    setPreview(function(prev){return prev.map(function(p){if(p.key!==key)return p;var n={};for(var f in p)n[f]=p[f];n[field]=value;return n})});
  };
  var drop=function(key){setPreview(function(prev){return prev.filter(function(p){return p.key!==key})})};
  var save=function(){
    if(!ready||!preview.length)return;
    var base=Date.now();
    var items=preview.filter(function(p){return (p.who&&p.who.trim())||(p.what&&p.what.trim())}).map(function(p,i){
      var it={id:"ap-"+base+"-"+i,who:(p.who||"").trim(),what:(p.what||"").trim(),date:p.date||"",time:(p.time||"").trim()};
      if((p.code||"").trim())it.code=p.code.trim();
      return it;
    });
    if(!items.length){setMsg("مفيش بنود صالحة تتحفظ.");return}
    setAppts({items:appts.items.concat(items),status:appts.status,clinicName:appts.clinicName,clinicPhone:appts.clinicPhone});
    setPreview([]);setTxt("");setMsg("اتضاف "+items.length+(items.length===1?" موعد":" مواعيد")+" تحت. راجع التاريخ والساعة.");
  };
  var isDup=function(p){
    return appts.items.some(function(it){return apNorm(it.who)===apNorm(p.who)&&it.date===p.date});
  };
  var field=function(label,value,onChange,type,dir){
    var st=type==="date"?{fontSize:"14px",padding:"0 8px"}:undefined;
    return c.jsx(te,{label:label,children:c.jsx("input",{className:"sh-input",type:type||"text",dir:dir||undefined,style:st,value:value,onChange:function(e){onChange(e.target.value)}})});
  };
  return c.jsxs("div",{className:"sh-card sh-form",children:[
    c.jsxs("button",{className:"sh-disclosure",type:"button","aria-expanded":open,onClick:function(){setOpen(!open)},children:[
      c.jsx("span",{children:"لزق رسالة مواعيد"}),
      c.jsx("span",{"aria-hidden":"true",children:open?"\u2212":"+"})
    ]}),
    open?c.jsxs("div",{style:{marginTop:"12px"},children:[
      c.jsx("p",{className:"sh-help",children:"الصق رسالة المواعيد زي ما هي: الاسم، العيادة، التاريخ، الشيفت، كود الحجز. هحوّلها لبنود تراجعها قبل ما تتحفظ."}),
      c.jsx("textarea",{id:"ap-import-text",className:"sh-textarea",rows:6,dir:"auto",style:{fontFamily:"inherit",fontSize:"15px",lineHeight:"1.7",textAlign:"right"},placeholder:"الاسم: ...\nالعيادة: ...\nالتاريخ: ...\nالشيفت: ...\nكود الحجز: ...",value:txt,onChange:function(e){setTxt(e.target.value)}}),
      c.jsxs("div",{style:{marginTop:"12px",display:"flex",gap:"10px",flexWrap:"wrap"},children:[
        c.jsx("button",{id:"ap-import-convert",type:"button",className:"file-button","data-variant":"primary",onClick:convert,disabled:!ready||!txt.trim(),children:"حوّل لمواعيد"}),
        preview.length?c.jsx("button",{type:"button",className:"file-button","data-variant":"secondary",onClick:function(){setPreview([]);setMsg("")},children:"إلغاء"}):null
      ]}),
      msg?c.jsx("p",{className:"sh-help",children:msg}):null,
      preview.length?c.jsxs("div",{id:"ap-import-preview",style:{marginTop:"8px"},children:[
        c.jsx("p",{className:"sh-help",children:"راجع كل بند: عدّل أي خانة أو امسح البند اللي مش صح."}),
        preview.map(function(p){
          return c.jsxs("div",{className:"sh-card sh-appt ap-import-item",children:[
            c.jsxs("div",{className:"sh-appt-head",children:[
              c.jsxs("div",{children:[
                c.jsx("div",{className:"sh-appt-who",children:p.who||"من غير اسم"}),
                c.jsx("div",{className:"sh-appt-what",children:p.what||"من غير تخصص"})
              ]}),
              isDup(p)?c.jsx("span",{className:"sh-badge sh-badge-warn",children:"مكرر"}):null
            ]}),
            c.jsxs("div",{className:"sh-form-grid",style:{marginTop:"12px",marginBottom:0},children:[
              field("لمين",p.who,function(v){patchItem(p.key,"who",v)}),
              field("إيه",p.what,function(v){patchItem(p.key,"what",v)}),
              field("التاريخ",p.date,function(v){patchItem(p.key,"date",v)},"date","ltr"),
              field("الشيفت",p.time,function(v){patchItem(p.key,"time",v)}),
              field("كود الحجز",p.code,function(v){patchItem(p.key,"code",v)},"text","ltr")
            ]}),
            c.jsx("button",{className:"sh-x","data-ap-remove":"1",type:"button","aria-label":"امسح البند",onClick:function(){drop(p.key)},children:"\u00D7"})
          ]},p.key);
        }),
        c.jsx("button",{id:"ap-import-save",type:"button",className:"file-button","data-variant":"primary",onClick:save,disabled:!ready,children:"أضف "+preview.length+(preview.length===1?" موعد":" مواعيد")})
      ]}):null
    ]}):null
  ]});
}`;

  function patch(src, oldS, newS, label) {
    if (src.indexOf(oldS) === -1) { console.warn('ap-import: missing anchor ' + label); return null; }
    return src.replace(oldS, newS);
  }

  fetch(CORE, { cache: 'force-cache' })
    .then(function (r) { if (!r.ok) throw new Error('core ' + r.status); return r.text(); })
    .then(function (src) {
      var out = src;
      var steps = [
        ["time:typeof r.time==\"string\"?r.time:\"\"})", "time:typeof r.time==\"string\"?r.time:\"\",code:typeof r.code==\"string\"?r.code:\"\"})", 'code-field'],
        ["c.jsxs(\"div\",{className:\"sh-appt-when-text\",children:[w,e.clinicName?` · ${e.clinicName}`:\"\"]}),", "c.jsxs(\"div\",{className:\"sh-appt-when-text\",children:[w,e.clinicName?` · ${e.clinicName}`:\"\"]}),g.code?c.jsx(\"div\",{className:\"sh-meta\",children:[\"كود الحجز: \",c.jsx(\"span\",{dir:\"ltr\",children:g.code})]}):null,", 'code-line'],
        ["c.jsx(\"p\",{className:\"sh-lead\",children:\"مواعيد التأمين الصحي والكشف. الحالة بتتحفظ على جهازك.\"}),", "c.jsx(\"p\",{className:\"sh-lead\",children:\"مواعيد التأمين الصحي والكشف. الحالة بتتحفظ على جهازك.\"}),c.jsx(apImportSection,{appts:e,setAppts:t,ready:n}),", 'mount']
      ];
      for (var i = 0; i < steps.length; i++) {
        var next = patch(out, steps[i][0], steps[i][1], steps[i][2]);
        if (!next) { out = src; break; }
        out = next;
      }
      if (out !== src) out = out + '\n' + FEATURE;
      var url = URL.createObjectURL(new Blob([out], { type: 'text/javascript' }));
      return import(url).catch(function (e) {
        console.error('ap-import: patched bundle failed, loading the app as-is', e);
        return import(CORE);
      });
    })
    .catch(function (e) { console.error('ap-import: could not start', e); });
})();
