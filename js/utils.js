/* 今晚逛夜市 — 小工具：DOM、toast、clamp、rand */
"use strict";

/* ================= 小工具 ================= */
function $(id){return document.getElementById(id);}
function toast(msg){
  var t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove("show");},2200);
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function rand(a,b){return a+Math.random()*(b-a);}
