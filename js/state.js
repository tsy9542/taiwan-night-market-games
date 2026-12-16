/* 今晚逛夜市 — 護照狀態：state、stampCount、titleFor（本次開啟期間保存） */
"use strict";

/* ================= 狀態（本次開啟期間保存） ================= */
var state = { best:{}, stamps:{}, npcDone:{}, muted:false };
function stampCount(){ return Object.keys(state.stamps).length; }
function titleFor(n){
  if(n>=10) return "夜市達人";
  if(n>=7) return "夜市老手";
  if(n>=4) return "夜市常客";
  if(n>=1) return "夜市新手上路";
  return "夜市新手";
}
