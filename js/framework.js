/* 今晚逛夜市 — 遊戲框架：openGame、主迴圈、finishGame、輸入與繪圖工具 */
"use strict";

/* ================= 遊戲框架 ================= */
var W=420,H=540;
var canvas=$("stage"), ctx=canvas.getContext("2d");
var curGame=null, curId=null, rafId=null, lastT=0, gameOver=false;

function setHud(items){
  $("hud").innerHTML=items.map(function(s){return "<span>"+s+"</span>";}).join("");
}
function openGame(id){
  curId=id; gameOver=false;
  var g=GAME_BY_ID[id];
  $("gameTitle").textContent=g.name;
  $("gameRule").textContent=g.rule;
  $("gameHint").textContent=g.hint;
  $("resultCard").classList.add("hidden");
  var ab=$("actionBtn");
  if(g.action){ ab.classList.remove("hidden"); ab.textContent=g.action; ab.disabled=false; }
  else ab.classList.add("hidden");
  showView("game");
  curGame=FACTORIES[id]();
  lastT=performance.now();
  cancelAnimationFrame(rafId);
  rafId=requestAnimationFrame(loop);
}
function stopGame(){ cancelAnimationFrame(rafId); curGame=null; }
function loop(t){
  if(!curGame) return;
  var dt=Math.min(0.05,(t-lastT)/1000); lastT=t;
  if(!gameOver && curGame.update) curGame.update(dt);
  curGame.draw(ctx);
  rafId=requestAnimationFrame(loop);
}
function finishGame(score, extra){
  if(gameOver) return;
  gameOver=true;
  var g=GAME_BY_ID[curId];
  var isBest = state.best[curId]==null || score>state.best[curId];
  if(isBest) state.best[curId]=score;
  var firstStamp=!state.stamps[curId];
  state.stamps[curId]=true;
  sfx("stamp");
  $("resultStamp").textContent=g.char+" 章";
  $("resultScore").textContent=g.fmt(score);
  $("resultComment").innerHTML=
    g.comment(score)+
    (extra?"<br>"+extra:"")+
    "<br><span style='color:#ffd98a;font-weight:800'>"+
    (firstStamp?"護照蓋上「"+g.name+"」章！":"最佳成績 "+g.fmt(state.best[curId]))+
    (isBest&&!firstStamp?"（新紀錄）":"")+"</span>"+
    (stampCount()===3&&firstStamp?"<br><span style='color:#ffcf5c;font-weight:900'>今日任務完成，特殊章到手！</span>":"");
  /* 下一攤：優先未蓋章 */
  var next=null;
  var order=GAMES.map(function(x){return x.id;});
  var idx=order.indexOf(curId);
  for(var i=1;i<=order.length;i++){
    var cand=order[(idx+i)%order.length];
    if(!state.stamps[cand]){next=cand;break;}
  }
  if(!next) next=order[(idx+1)%order.length];
  $("resultNext").textContent="下一攤："+GAME_BY_ID[next].name+" →";
  $("resultNext").onclick=function(){sfx("click");openGame(next);};
  setTimeout(function(){$("resultCard").classList.remove("hidden");},450);
  updateTop();
}
$("resultAgain").onclick=function(){sfx("click");openGame(curId);};
$("resultStreet").onclick=function(){sfx("click");goStreet();};
$("gameBack").onclick=function(){sfx("click");goStreet();};

/* 輸入：畫面 + 按鈕 + 空白鍵 */
function canvasPos(e){
  var r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)/r.width*W, y:(e.clientY-r.top)/r.height*H};
}
canvas.addEventListener("pointerdown",function(e){
  e.preventDefault();
  if(curGame&&!gameOver&&curGame.down) curGame.down(canvasPos(e));
});
canvas.addEventListener("pointermove",function(e){
  if(curGame&&!gameOver&&curGame.move) curGame.move(canvasPos(e));
});
window.addEventListener("pointerup",function(){
  if(curGame&&!gameOver&&curGame.up) curGame.up();
});
var ab=$("actionBtn");
ab.addEventListener("pointerdown",function(e){e.preventDefault();if(curGame&&!gameOver&&curGame.down)curGame.down({x:W/2,y:H/2,btn:true});});
ab.addEventListener("pointerup",function(){if(curGame&&!gameOver&&curGame.up)curGame.up();});
window.addEventListener("keydown",function(e){
  if(e.code==="Space"&&curGame&&!gameOver){
    e.preventDefault();
    if(!e.repeat&&curGame.down)curGame.down({x:W/2,y:H/2,btn:true});
  }
});
window.addEventListener("keyup",function(e){
  if(e.code==="Space"&&curGame&&!gameOver&&curGame.up)curGame.up();
});

/* 畫圖小工具 */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function bg(c,top,bottom){
  var gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,top);gr.addColorStop(1,bottom);
  c.fillStyle=gr;c.fillRect(0,0,W,H);
}
function txt(c,s,x,y,size,color,align,weight){
  c.fillStyle=color||"#fff7e8";c.font=(weight||800)+" "+size+"px 'PingFang TC','Microsoft JhengHei',sans-serif";
  c.textAlign=align||"center";c.textBaseline="middle";c.fillText(s,x,y);
}
function chicken(c,x,y,w,h){
  c.fillStyle="#c97b2d";rr(c,x,y,w,h,10);c.fill();
  c.fillStyle="#e09a45";rr(c,x+3,y+3,w-6,h-9,8);c.fill();
  c.fillStyle="rgba(120,60,10,.55)";
  for(var i=0;i<Math.max(2,w/26);i++){
    c.beginPath();c.arc(x+12+i*24,y+h/2+((i%2)?-4:4),3,0,7);c.fill();
  }
  c.strokeStyle="#8a4d14";c.lineWidth=2;rr(c,x,y,w,h,10);c.stroke();
}

/* 十個遊戲的 factory 註冊表，各攤在 js/games/*.js 註冊 */
var FACTORIES = {};
