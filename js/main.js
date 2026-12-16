/* 今晚逛夜市 — 啟動與字體載入重繪 */
"use strict";

/* 靜音 */
$("muteBtn").onclick=function(){
  state.muted=!state.muted;
  this.textContent="音效"+(state.muted?"關":"開");
  if(!state.muted)sfx("click");
};

/* 源泉圓體載入完成後重烤攤位 sprite，招牌/菜單字才會是圓體（不先用系統字烤進快取） */
if(document.fonts&&document.fonts.load){
  ["400","500","700","900"].forEach(function(wt){
    try{ document.fonts.load(wt+" 20px GenSenRoundedTW","夜市招牌菜單"); }catch(e){}
  });
  document.fonts.ready.then(function(){
    clearStallSprites();
    if(npcCur&&!$("npcView").classList.contains("hidden")) drawNpcPortrait(npcCur);
  });
}

/* 啟動 */
initStreet();
