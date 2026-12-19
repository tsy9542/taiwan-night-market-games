/* 今晚逛夜市 — 夜市護照 */
"use strict";

/* ================= 護照 ================= */
function renderPassport(){
  var n=stampCount(), npcN=NPCS.filter(known).length;
  $("passportTitle").textContent="稱號："+titleFor(n)+"（蓋章 "+n+"/10・人情味 "+npcN+"/4）";
  $("passportMission").innerHTML = n>=3
    ? "✦ 集滿三章。"+(n>=10?"十攤全制霸，今晚你就是夜市達人！":"還剩 "+(10-n)+" 攤沒蓋章，繼續逛。")
    : "集章任務：玩任意 3 攤（目前 "+n+"/3）";
  listAlbums();
  var grid=$("passGrid");grid.innerHTML="";
  GAMES.forEach(function(g){
    var got=!!state.stamps[g.id];
    var d=document.createElement("div");
    d.className="passItem"+(got?" got":"");
    d.innerHTML='<div class="pStamp">'+g.char+'章</div><div><div class="pName">'+g.name+'</div>'+
      '<div class="pBest">'+(state.best[g.id]!=null?"最佳 "+g.fmt(state.best[g.id]):"還沒玩過")+'</div></div>';
    grid.appendChild(d);
  });
  var list=$("passNpc");
  list.innerHTML="<b>攤主的收藏品 · "+NPCS.filter(earned).length+" / 4</b>";
  NPCS.forEach(function(npc){
    var d=document.createElement("div");
    var got=earned(npc),talked=state.npcDone[npc.id];
    d.textContent=npc.name+" ・ "+(talked?state.souvenirs[npc.id]+" ・ ":"")+
      (got?"已收下"+npc.gift:talked?"挑戰"+taskLabel(npc)+"，獲得"+npc.gift:known(npc)?"已結識，聊點別的可解鎖收藏":"去找"+npc.name+"聊聊");
    list.appendChild(d);
  });
  var found=Object.keys(state.cats).length;
  var cat=document.createElement("b");
  cat.textContent=found===3?"✦ 橘仔的肉球章 · 3 / 3":"摸摸橘仔 · "+found+" / 3　牠常在街口、蝦池和街尾出沒";
  list.appendChild(cat);
}
$("passportBtn").onclick=function(){cancelWalk();sfx("click");renderPassport();$("passportModal").showModal();};
$("passportClose").onclick=function(){$("passportModal").close();};
$("passportModal").addEventListener("click",function(e){if(e.target===this)this.close();});

function shareText(){
  var n=stampCount(), npcN=NPCS.filter(known).length;
  var lines=["今晚逛夜市，我蓋了 "+n+"/10 個章，稱號「"+titleFor(n)+"」"];
  if(tape.ending)lines.push("我在夜市電台錄了〈"+albumTitle(tape.ending)+"〉");
  GAMES.forEach(function(g){
    if(state.best[g.id]!=null)lines.push(g.name+"："+g.fmt(state.best[g.id]));
  });
  if(npcN)lines.push("還跟 "+npcN+" 位老闆聊了天，人情味滿滿");
  lines.push(n>=3?"集滿三章！":"");
  lines.push("你能蓋比我多章嗎？來逛夜市挑戰我");
  return lines.filter(Boolean).join("\n");
}
$("copyShare").onclick=function(){
  var text=shareText();
  function done(){toast("分享文案已複製，貼去 Threads 吧");sfx("good");}
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,function(){fallback();});
  }else fallback();
  function fallback(){
    var ta=document.createElement("textarea");
    ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done();}
    catch(e){toast("複製失敗，請手動複製");}
    ta.remove();
  }
};
$("downloadPassport").onclick=function(){
  var cv=document.createElement("canvas");cv.width=1080;cv.height=1350;
  var c=cv.getContext("2d");
  var gr=c.createLinearGradient(0,0,0,1350);
  gr.addColorStop(0,"#15394a");gr.addColorStop(1,"#0d2634");
  c.fillStyle=gr;c.fillRect(0,0,1080,1350);
  /* 燈籠 */
  for(var i=0;i<8;i++){
    var x=80+i*132,y=70+Math.sin(i*1.4)*22;
    c.strokeStyle="#0e0a26";c.lineWidth=4;
    c.beginPath();c.moveTo(x,0);c.lineTo(x,y-34);c.stroke();
    var lg=c.createRadialGradient(x,y,6,x,y,44);
    lg.addColorStop(0,"#ffe9a8");lg.addColorStop(0.65,"#ff9d5c");lg.addColorStop(1,"#e4572e");
    c.fillStyle=lg;c.beginPath();c.ellipse(x,y,34,42,0,0,7);c.fill();
  }
  function T(s,x,y,size,color,align,weight){
    c.fillStyle=color;c.font=(weight||800)+" "+size+"px 'GenSenRoundedTW','GenSenRounded TW','PingFang TC','Microsoft JhengHei',sans-serif";
    c.textAlign=align||"center";c.textBaseline="middle";c.fillText(s,x,y);
  }
  var n=stampCount(),npcN=NPCS.filter(known).length;
  T("今晚逛夜市",540,205,76,"#ffd98a","center",900);
  T("夜市護照・"+titleFor(n),540,282,42,"#ffe9bd");
  T("蓋章 "+n+" / 10"+(n>=3?"・集章任務完成":"")+"・人情味 "+npcN+" / 4",540,344,34,"#c7dedf");
  /* 十攤章 2 欄 */
  GAMES.forEach(function(g,i){
    var col=i%2,row=Math.floor(i/2);
    var x=90+col*470,y=420+row*150;
    var got=!!state.stamps[g.id];
    c.fillStyle="rgba(255,247,232,.08)";rr(c,x,y,430,128,20);c.fill();
    c.strokeStyle=got?"#ff8f8f":"rgba(255,217,138,.4)";c.lineWidth=4;
    if(!got)c.setLineDash([10,9]);
    c.beginPath();c.arc(x+72,y+64,48,0,7);c.stroke();c.setLineDash([]);
    T(g.char+"章",x+72,y+66,34,got?"#ff9d9d":"rgba(255,217,138,.55)","center",900);
    T(g.name,x+146,y+44,36,"#fff7e8","left",900);
    T(state.best[g.id]!=null?"最佳 "+g.fmt(state.best[g.id]):"還沒玩過",x+146,y+92,30,"#ffd98a","left");
  });
  T("攤主收藏 "+NPCS.filter(earned).length+" / 4　・　橘仔足跡 "+Object.keys(state.cats).length+" / 3",540,1252,38,"#ffd98a","center",900);
  var a=document.createElement("a");
  a.download="今晚逛夜市-護照.png";
  a.href=cv.toDataURL("image/png");
  a.click();
  toast("護照圖已下載");
  sfx("good");
};
