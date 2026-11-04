/* 手機出租檔期表：共用的行事曆排版與繪圖程式（客戶頁 index.html 與編輯頁 admin.html 共用） */
(function(){
"use strict";
var FONT_HREF='https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Fredoka:wght@500&family=Lora:wght@700&family=Nunito:wght@700&family=Quicksand:wght@500;600;700&display=swap';
var CJK='"PingFang TC","Microsoft JhengHei","Noto Sans TC","Heiti TC",sans-serif';
var MONTHS=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
var WD={en:['SUN','MON','TUE','WED','THU','FRI','SAT'],zh:['日','一','二','三','四','五','六']};
var MODES=[['fill','塗滿，蓋住日期'],['fillnum','塗滿，保留日期'],['ring','外框'],['slash','斜線劃掉'],['dot','角落圓點']];
var FONTS={
  lora:{label:'端正襯線',family:"'Lora', Georgia, serif",weight:700},
  dmserif:{label:'粗體襯線',family:"'DM Serif Display', Georgia, serif",weight:400},
  nunito:{label:'圓體',family:"'Nunito', system-ui, sans-serif",weight:700},
  fredoka:{label:'圓胖',family:"'Fredoka', system-ui, sans-serif",weight:500}
};

var CAL_CSS=[
'.cal{container-type:inline-size;background-color:var(--c-bg);border-radius:18px;overflow:hidden;box-shadow:0 1px 2px rgba(20,30,30,.06),0 10px 30px rgba(20,30,30,.10);color:var(--c-num);background-size:480px 480px}',
'.cal-in{padding:6.5cqi 5.5cqi 5.5cqi}',
'.cal-shop{text-align:center;font:600 max(11px,2.5cqi)/1.2 "Quicksand",'+CJK+';letter-spacing:.2em;color:var(--c-accent);opacity:.85;margin:0 0 1.6cqi}',
'.cal-title{margin:0 0 5cqi;text-align:center;font:700 7cqi/1 "Quicksand",'+CJK+';letter-spacing:.16em;padding-left:.16em;color:var(--c-accent);text-wrap:balance}',
'.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2.4cqi 2.5cqi}',
'.cal-wd{text-align:center;font:600 max(10px,2.6cqi)/1 "Quicksand",'+CJK+';letter-spacing:.12em;padding-left:.12em;color:var(--c-wk)}',
'.cal-cell{position:relative;aspect-ratio:1;border-radius:28%;background:var(--c-cell);display:grid;place-items:center;font-family:var(--c-numfont);font-weight:var(--c-numw);font-size:4.6cqi;line-height:1;color:var(--c-num);font-variant-numeric:lining-nums tabular-nums;font-feature-settings:"lnum" 1,"tnum" 1}',
'.cal-num{position:relative;display:block;top:.04em}',
'.cal-cell.pad{visibility:hidden}',
'@supports (text-box:trim-both cap alphabetic){.cal-num{top:0;text-box:trim-both cap alphabetic}}',
'.cal-cell.has-tag .cal-num{top:-.22em}',
'.cal-tag{position:absolute;left:0;right:0;bottom:11%;text-align:center;font:600 max(9px,1.75cqi)/1 '+CJK+';color:var(--mk);white-space:nowrap;overflow:hidden}',
'.m-fill,.m-fillnum{background:var(--mk)}',
'.m-fill .cal-num{visibility:hidden}',
'.m-fill .cal-tag{top:0;bottom:0;display:grid;place-items:center;font-size:max(10px,2.4cqi);color:var(--mk-ink)}',
'.m-fillnum{color:var(--mk-ink)}',
'.m-fillnum .cal-tag{color:var(--mk-ink)}',
'.m-ring{box-shadow:inset 0 0 0 .65cqi var(--mk);color:var(--mk)}',
'.m-slash::after{content:"";position:absolute;left:16%;right:16%;top:50%;height:9%;margin-top:-4.5%;background:var(--mk);border-radius:9px;transform:rotate(-38deg)}',
'.m-slash .cal-num{opacity:.45}',
'.m-dot::after{content:"";position:absolute;width:15%;height:15%;border-radius:50%;background:var(--mk);top:14%;right:14%}',
'.cal-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:1.6cqi 3.6cqi;margin-top:5cqi;font:500 max(12px,2.3cqi)/1.2 '+CJK+';color:var(--c-num)}',
'.lg{display:inline-flex;align-items:center;gap:1.2cqi}',
'.lg .cal-cell{width:max(18px,3.8cqi);aspect-ratio:1;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.06)}',
'.lg .cal-cell.m-ring{box-shadow:inset 0 0 0 max(2px,.5cqi) var(--mk)}',
'.cal-note{margin:2.6cqi auto 0;max-width:60em;text-align:center;font:500 max(12px,2.2cqi)/1.6 '+CJK+';color:var(--c-num);opacity:.82;white-space:pre-line}'
].join('\n');

/* ---------- helpers ---------- */
function clone(o){return JSON.parse(JSON.stringify(o))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hex(c,fb){return /^#[0-9a-fA-F]{6}$/.test(c||'')?c:(fb||'#888888')}
function inkFor(c){c=hex(c);var r=parseInt(c.slice(1,3),16)/255,g=parseInt(c.slice(3,5),16)/255,b=parseInt(c.slice(5,7),16)/255;
  function L(v){return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}var l=.2126*L(r)+.7152*L(g)+.0722*L(b);return l>.45?'#3A2C2C':'#FFFFFF'}
function pad2(n){return (n<10?'0':'')+n}
function ymd(y,m,d){return y+'-'+pad2(m+1)+'-'+pad2(d)}
function parseYmd(s){var p=String(s||'').split('-');if(p.length!==3)return null;var d=new Date(+p[0],+p[1]-1,+p[2]);return isNaN(d)?null:d}
function monthCells(y,m,ws){var first=new Date(y,m,1).getDay(),lead=(first-ws+7)%7,days=new Date(y,m+1,0).getDate(),total=Math.ceil((lead+days)/7)*7,out=[];
  for(var i=0;i<total;i++){var d=i-lead+1;out.push(d>=1&&d<=days?d:null)}return out}
function weekdays(S){var a=(WD[S.weekday]||WD.en).slice();return S.weekStart===1?a.slice(1).concat(a.slice(0,1)):a}
function titleText(S,y,m){switch(S.title){case 'enYear':return MONTHS[m]+' '+y;case 'zh':return (m+1)+' 月';case 'zhYear':return y+' 年 '+(m+1)+' 月';default:return MONTHS[m]}}
function statusMap(st){var o={};st.statuses.forEach(function(s){o[s.id]=s});return o}
function stateKey(s){var c=clone(s);delete c.savedAt;return JSON.stringify(c)}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function ssGet(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function ssSet(k,v){try{if(v==null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}}

/* ---------- confetti paper (deterministic tile) ---------- */
function makePaper(){
  var S=480,c=document.createElement('canvas');c.width=c.height=S;var x=c.getContext('2d');if(!x)return '';
  var seed=20241005;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  var offs=[-S,0,S];x.lineCap='round';
  for(var i=0;i<110;i++){var px=rnd()*S,py=rnd()*S,len=12+rnd()*46,a=rnd()*Math.PI*2,bend=(rnd()-.5)*20,al=.035+rnd()*.05,w=.6+rnd()*.9;
    offs.forEach(function(dx){offs.forEach(function(dy){x.strokeStyle='rgba(110,110,100,'+al+')';x.lineWidth=w;x.beginPath();var sx=px+dx,sy=py+dy,ex=sx+Math.cos(a)*len,ey=sy+Math.sin(a)*len;x.moveTo(sx,sy);x.quadraticCurveTo((sx+ex)/2+bend,(sy+ey)/2-bend,ex,ey);x.stroke()})})}
  var cols=['#E8505B','#3AA6D8','#F2C230','#2F8F6B','#5FB7C4','#F08A5D','#E8505B','#3AA6D8'];
  for(var j=0;j<40;j++){var cx=rnd()*S,cy=rnd()*S,r=1.1+rnd()*2.6,col=cols[Math.floor(rnd()*cols.length)],alpha=.5+rnd()*.45,n=4+Math.floor(rnd()*2),rot=rnd()*6.28,stretch=1+rnd()*1.6,pts=[];
    for(var k=0;k<n;k++){var t=rot+k/n*6.28+rnd()*.5,rr=r*(.7+rnd()*.5);pts.push([Math.cos(t)*rr*stretch,Math.sin(t)*rr])}
    offs.forEach(function(dx){offs.forEach(function(dy){x.save();x.translate(cx+dx,cy+dy);x.rotate(rot);x.globalAlpha=alpha;x.fillStyle=col;x.beginPath();pts.forEach(function(p,q){q?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.closePath();x.fill();x.restore()})})}
  return c.toDataURL('image/png');
}
var PAPER=makePaper();

/* ---------- calendar markup (shared by editor and customer page) ---------- */
function calVars(st){var S=st.style,F=FONTS[S.numFont]||FONTS.lora;
  return '--c-bg:'+hex(S.bgColor,'#F5F4F0')+';--c-accent:'+hex(S.accent,'#2C6E74')+';--c-wk:'+hex(S.weekColor,'#5E9CA2')+';--c-cell:'+hex(S.cell,'#FFFFFF')+';--c-num:'+hex(S.num,'#4B3A3A')+';--c-numfont:'+F.family+';--c-numw:'+F.weight}
function mkStyle(s){return ' style="--mk:'+hex(s.color)+';--mk-ink:'+inkFor(s.color)+'"'}
function renderCalendar(st,y,m,opt){
  opt=opt||{};var S=st.style,map=statusMap(st),h='';
  h+='<div class="cal'+(S.bg==='confetti'?' paper':'')+(opt.edit?' editing':'')+(opt.bare?' bare':'')+'" style="'+calVars(st)+'"><div class="cal-in">';
  if((st.shop.name||'').trim())h+='<div class="cal-shop">'+esc(st.shop.name.trim())+'</div>';
  h+='<h2 class="cal-title">'+esc(titleText(S,y,m))+'</h2><div class="cal-grid">';
  weekdays(S).forEach(function(w){h+='<div class="cal-wd">'+w+'</div>'});
  var cells=monthCells(y,m,S.weekStart);while(cells.length<42)cells.push('pad');
  cells.forEach(function(d){
    if(d==='pad'){h+='<div class="cal-cell blank pad" aria-hidden="true"></div>';return}
    if(d==null){h+='<div class="cal-cell blank" aria-hidden="true"></div>';return}
    var key=ymd(y,m,d),s=map[st.marks[key]],tag=s&&(s.text||'').trim();
    var cls='cal-cell'+(s?' m-'+s.mode:'')+(tag?' has-tag':'')+(opt.edit&&key===opt.today?' is-today':'');
    var label=(m+1)+'月'+d+'日'+(s?'，'+s.label:'');
    h+='<div class="'+cls+'"'+(s?mkStyle(s):'')+(opt.edit?' data-date="'+key+'" tabindex="0" role="button" aria-label="'+esc(label)+'"':' aria-label="'+esc(label)+'"')+'><span class="cal-num">'+d+'</span>'+(tag?'<span class="cal-tag">'+esc(tag)+'</span>':'')+'</div>';
  });
  h+='</div>';
  if(S.legend){var items='';
    st.statuses.forEach(function(s){items+='<span class="lg"><span class="cal-cell m-'+s.mode+'"'+mkStyle(s)+'></span>'+esc(s.label)+'</span>'});
    if((S.free||'').trim())items+='<span class="lg"><span class="cal-cell"></span>'+esc(S.free.trim())+'</span>';
    if(items)h+='<div class="cal-legend">'+items+'</div>'}
  if((st.shop.note||'').trim())h+='<p class="cal-note">'+esc(st.shop.note.trim())+'</p>';
  return h+'</div></div>';
}

/* ---------- export: PNG ---------- */
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function spaced(x,text,cx,y,sp){var chars=Array.from(text),ws=chars.map(function(c){return x.measureText(c).width}),tot=ws.reduce(function(a,b){return a+b},0)+sp*(chars.length-1),px=cx-tot/2;x.textAlign='left';chars.forEach(function(c,i){x.fillText(c,px,y);px+=ws[i]+sp})}
function wrapLines(x,text,maxW){var out=[];String(text||'').split('\n').forEach(function(par){var line='';Array.from(par).forEach(function(ch){if(x.measureText(line+ch).width>maxW&&line){out.push(line);line=ch}else line+=ch});out.push(line)});return out.filter(function(l,i,a){return l||a.length>1})}
function drawCell(x,X,Y,size,day,s,st){
  var S=st.style,F=FONTS[S.numFont]||FONTS.lora,r=size*.28,mk=s?hex(s.color):null,ink=s?inkFor(s.color):null,tag=s&&(s.text||'').trim();
  x.fillStyle=s&&(s.mode==='fill'||s.mode==='fillnum')?mk:hex(S.cell,'#FFFFFF');rr(x,X,Y,size,size,r);x.fill();
  if(s&&s.mode==='ring'){var lw=size*.065;x.lineWidth=lw;x.strokeStyle=mk;rr(x,X+lw/2,Y+lw/2,size-lw,size-lw,r-lw/2);x.stroke()}
  x.textAlign='center';
  if(day!=null&&!(s&&s.mode==='fill')){x.font=F.weight+' '+Math.round(size*.44)+'px '+F.family;x.textBaseline='alphabetic';var capH=x.measureText('0').actualBoundingBoxAscent||size*.31;
    x.fillStyle=s?(s.mode==='fillnum'?ink:s.mode==='ring'?mk:hex(S.num)):hex(S.num);x.globalAlpha=s&&s.mode==='slash'?.45:1;x.fillText(String(day),X+size/2,Y+size*(tag?.42:.5)+capH/2);x.globalAlpha=1}
  x.textBaseline='middle';
  if(s&&s.mode==='slash'){x.save();x.translate(X+size/2,Y+size/2);x.rotate(-38*Math.PI/180);x.strokeStyle=mk;x.lineWidth=size*.09;x.lineCap='round';x.beginPath();x.moveTo(-size*.3,0);x.lineTo(size*.3,0);x.stroke();x.restore()}
  if(s&&s.mode==='dot'){x.fillStyle=mk;x.beginPath();x.arc(X+size*.785,Y+size*.215,size*.075,0,Math.PI*2);x.fill()}
  if(tag&&day!=null){if(s.mode==='fill'){x.font='600 '+Math.round(size*.24)+'px '+CJK;x.fillStyle=ink;x.fillText(tag,X+size/2,Y+size/2)}else{x.font='600 '+Math.round(size*.17)+'px '+CJK;x.fillStyle=s.mode==='fillnum'?ink:mk;x.fillText(tag,X+size/2,Y+size*.82)}}
}
function makePNG(st,y,m){
  var S=st.style,F=FONTS[S.numFont]||FONTS.lora;
  var loads=[document.fonts.load('700 76px Quicksand'),document.fonts.load('600 30px Quicksand'),document.fonts.load(F.weight+' 60px '+F.family)];
  var paperImg=new Image();var paperReady=S.bg==='confetti'&&PAPER?new Promise(function(res){paperImg.onload=res;paperImg.onerror=res;paperImg.src=PAPER}):Promise.resolve();
  return Promise.all(loads.concat([paperReady])).catch(function(){}).then(function(){
    var W=1080,P=72,gx=26,gy=24,gridW=W-P*2,cell=(gridW-gx*6)/7,cells=monthCells(y,m,S.weekStart),rows=cells.length/7;
    var c=document.createElement('canvas');c.width=W;c.height=10;var x=c.getContext('2d');
    var name=(st.shop.name||'').trim(),items=[];
    if(S.legend){st.statuses.forEach(function(s){items.push({s:s,label:s.label})});if((S.free||'').trim())items.push({s:null,label:S.free.trim()})}
    x.font='500 28px '+CJK;var lines=[[]],lw=0,sw=40,igap=40;
    items.forEach(function(it){it.w=sw+12+x.measureText(it.label).width;if(lines[lines.length-1].length&&lw+igap+it.w>gridW){lines.push([]);lw=0}lw+=(lines[lines.length-1].length?igap:0)+it.w;lines[lines.length-1].push(it)});
    if(!items.length)lines=[];
    var noteLines=wrapLines(x,(st.shop.note||'').trim(),gridW);
    var H=P+(name?44:0)+80+54+30+24+rows*cell+(rows-1)*gy+(lines.length?52+lines.length*54-14:0)+(noteLines.length?30+noteLines.length*44:0)+P;
    c.height=Math.ceil(H);x=c.getContext('2d');
    x.fillStyle=hex(S.bgColor,'#F5F4F0');x.fillRect(0,0,W,c.height);
    if(S.bg==='confetti'&&paperImg.complete&&paperImg.naturalWidth){var pat=x.createPattern(paperImg,'repeat');if(pat){x.fillStyle=pat;x.fillRect(0,0,W,c.height)}}
    var yy=P;x.textBaseline='alphabetic';
    if(name){x.font='600 30px Quicksand,'+CJK;x.fillStyle=hex(S.accent);x.globalAlpha=.85;spaced(x,name,W/2,yy+28,6);x.globalAlpha=1;yy+=44}
    x.font='700 76px Quicksand,'+CJK;x.fillStyle=hex(S.accent);spaced(x,titleText(S,y,m),W/2,yy+70,12);yy+=80+54;
    x.font='600 28px Quicksand,'+CJK;x.fillStyle=hex(S.weekColor);weekdays(S).forEach(function(w,i){spaced(x,w,P+i*(cell+gx)+cell/2,yy+26,3.5)});yy+=30+24;
    var map=statusMap(st);
    cells.forEach(function(d,i){var r=Math.floor(i/7),col=i%7,X=P+col*(cell+gx),Y=yy+r*(cell+gy),s=d!=null?map[st.marks[ymd(y,m,d)]]:null;drawCell(x,X,Y,cell,d,s,st)});
    yy+=rows*cell+(rows-1)*gy;
    if(lines.length){yy+=52;lines.forEach(function(line){var tot=line.reduce(function(a,it){return a+it.w},0)+igap*(line.length-1),px=W/2-tot/2;
      line.forEach(function(it){drawCell(x,px,yy,sw,null,it.s,st);if(!it.s){x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=1.5;rr(x,px,yy,sw,sw,sw*.28);x.stroke()}
        x.font='500 28px '+CJK;x.fillStyle=hex(S.num);x.textAlign='left';x.textBaseline='middle';x.fillText(it.label,px+sw+12,yy+sw/2+1);px+=it.w+igap});yy+=54});yy-=14}
    if(noteLines.length){yy+=30;x.font='500 28px '+CJK;x.fillStyle=hex(S.num);x.globalAlpha=.82;x.textAlign='center';x.textBaseline='top';noteLines.forEach(function(l){x.fillText(l,W/2,yy);yy+=44});x.globalAlpha=1}
    return c;
  });
}


/* ---------- customer page ---------- */
function upcoming(n){var t=new Date(),out=[];for(var i=0;i<n;i++){var d=new Date(t.getFullYear(),t.getMonth()+i,1);out.push([d.getFullYear(),d.getMonth()])}return out}
function customerCss(st){
  var S=st.style,bg=hex(S.bgColor,'#F5F4F0'),acc=hex(S.accent,'#2C6E74'),cell=hex(S.cell,'#FFFFFF'),num=hex(S.num,'#4B3A3A');
  return 'html{scrollbar-gutter:stable both-edges}html,body{background-color:'+bg+'}body{margin:0;min-height:100vh;font-family:'+CJK+';color:'+num+';background-size:480px 480px}'+
    'main{max-width:760px;margin:0 auto;padding:20px max(10px,env(safe-area-inset-right,0px)) 36px max(10px,env(safe-area-inset-left,0px))}'+
    '.cal.bare{background:none!important;box-shadow:none;border-radius:0}'+
    '.cnav{display:grid;grid-template-columns:44px 9.5em 44px;justify-content:center;align-items:center;gap:12px;margin:4px auto}'+
    '.cnav button{position:relative;width:44px;height:44px;padding:0;margin:0;border-radius:50%;border:0;background:'+cell+';color:'+acc+';cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.14);-webkit-appearance:none;appearance:none}'+
    '.cnav button::before{content:"";position:absolute;left:50%;top:50%;width:10px;height:10px;border:solid currentColor;border-width:0 0 2.5px 2.5px;border-radius:1px}'+
    '.cnav .prev::before{transform:translate(-30%,-50%) rotate(45deg)}.cnav .next::before{transform:translate(-70%,-50%) rotate(-135deg)}'+
    '.cnav button:disabled{opacity:.3;cursor:default}.cnav button:focus-visible{outline:2px solid '+acc+';outline-offset:2px}'+
    '#l{font:700 16px/1 "Quicksand",'+CJK+';color:'+acc+';letter-spacing:.06em;text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums}'+
    '.upd{text-align:center;font-size:12px;opacity:.55;margin:8px 0 0}[hidden]{display:none!important}\n'+CAL_CSS;
}
function fmtDate(iso){var t=iso?new Date(iso):new Date();if(isNaN(t))t=new Date();return t.getFullYear()+'/'+pad2(t.getMonth()+1)+'/'+pad2(t.getDate())}
function customerBody(st,list){
  var secs=list.map(function(ym,i){return '<section class="pg" data-ym="'+ym[0]+'-'+ym[1]+'"'+(i?' hidden':'')+'>'+renderCalendar(st,ym[0],ym[1],{bare:true})+'</section>'}).join('');
  var nav=list.length>1?'<nav class="cnav"><button type="button" id="p" class="prev" aria-label="上個月"></button><span id="l"></span><button type="button" id="n" class="next" aria-label="下個月"></button></nav>':'';
  return nav+secs+'<p class="upd">更新日期 '+fmtDate(st.savedAt)+'</p>';
}
function wireNav(root){
  var s=[].slice.call(root.querySelectorAll('.pg')),p=root.querySelector('#p'),n=root.querySelector('#n'),l=root.querySelector('#l'),i=0;
  if(s.length<2)return;
  function go(j){i=Math.max(0,Math.min(s.length-1,j));s.forEach(function(e,x){e.hidden=x!==i});var a=s[i].getAttribute('data-ym').split('-');l.textContent=a[0]+' 年 '+(+a[1]+1)+' 月';p.disabled=i===0;n.disabled=i===s.length-1}
  p.onclick=function(){go(i-1)};n.onclick=function(){go(i+1)};go(0);
}

window.Cal={FONT_HREF:FONT_HREF,CJK:CJK,MONTHS:MONTHS,MODES:MODES,FONTS:FONTS,CAL_CSS:CAL_CSS,PAPER:PAPER,
  esc:esc,hex:hex,inkFor:inkFor,pad2:pad2,ymd:ymd,parseYmd:parseYmd,monthCells:monthCells,weekdays:weekdays,titleText:titleText,statusMap:statusMap,
  clone:clone,stateKey:stateKey,renderCalendar:renderCalendar,makePNG:makePNG,upcoming:upcoming,customerCss:customerCss,customerBody:customerBody,wireNav:wireNav,fmtDate:fmtDate};
})();
