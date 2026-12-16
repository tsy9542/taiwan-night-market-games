/* 今晚逛夜市 — 啟動：靜音開關、buildStreet、顯示主街 */
"use strict";

/* 靜音 */
$("muteBtn").onclick=function(){
  state.muted=!state.muted;
  this.textContent="音效："+(state.muted?"關":"開");
  if(!state.muted)sfx("click");
};

/* 啟動 */
buildStreet();
showView("street");
