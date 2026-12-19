/* 今晚逛夜市 — 啟動與字體載入重繪 */
"use strict";

function refreshSound(){
  $("muteBtn").setAttribute("aria-pressed",String(!state.muted));
  $("muteBtn").title=state.muted?"開啟音效":"關閉音效";
}
refreshSound();
$("muteBtn").onclick=function(){
  state.muted=!state.muted;
  refreshSound();saveProgress();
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

/* Safari 在遊戲操作區收到雙指手勢時也維持原比例。
   一般文字區保留瀏覽器縮放。觸控連點仍交給攤位本身判定。 */
function guardPlaySurface(e){
  if(e.target.closest("#streetView,#intro,#stage,#actionBtn,#resumeBtn")&&e.cancelable)e.preventDefault();
}
document.addEventListener("gesturestart",guardPlaySurface,{passive:false});
document.addEventListener("gesturechange",guardPlaySurface,{passive:false});
document.addEventListener("touchmove",function(e){
  if(e.touches.length>1)guardPlaySurface(e);
},{passive:false});

/* 啟動 */
initStreet();
