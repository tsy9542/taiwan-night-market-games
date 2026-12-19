/* 今晚逛夜市 — 護照狀態 */
"use strict";

/* 限本遊戲的本機護照。私人瀏覽、儲存空間不足時仍能玩。 */
var motionPref=window.matchMedia("(prefers-reduced-motion: reduce)");
var storageKey="tw-night-market.passport.v2";
var state={best:{},stamps:{},npcDone:{},souvenirs:{},cats:{},radio:{},muted:false,still:false};
try{
  var saved=JSON.parse(localStorage.getItem(storageKey)||"{}");
  Object.keys(state).forEach(function(k){
    if(saved[k]!=null && typeof saved[k]===typeof state[k])state[k]=saved[k];
  });
}catch(e){}
function saveProgress(){
  try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(e){}
}
function quietStreet(){return motionPref.matches || state.still;}
function stampCount(){ return Object.keys(state.stamps).length; }
function titleFor(n){
  if(n>=10) return "夜市達人";
  if(n>=7) return "夜市老手";
  if(n>=4) return "夜市常客";
  if(n>=1) return "夜市新手上路";
  return "夜市新手";
}
