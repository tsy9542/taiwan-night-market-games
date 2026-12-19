/* 今晚逛夜市 — 遊戲框架 */
"use strict";

/* ================= 遊戲框架 ================= */
var W=420,H=540;
var canvas=$("stage"), ctx=canvas.getContext("2d");
ctx.setTransform(3,0,0,3,0,0); /* 3x 解析度繪製，座標仍為 420x540，Retina 不糊 */
var curGame=null, curId=null, rafId=null, lastT=0, gameOver=false;

var paused=false,resultTimer,activePointer=null,spaceDown=false,previousHud="";
function setHud(items){
  var next=items.join("|");
  if(next===previousHud)return;
  previousHud=next;
  $("hud").innerHTML=items.map(function(s){return "<span>"+s+"</span>";}).join("");
}
function openGame(id){
  stopGame();stopSong();
  selectStop(STREET.indexOf(id));
  curId=id; gameOver=false;
  var g=GAME_BY_ID[id];
  $("gameTitle").textContent=g.name;
  $("gameRule").textContent=g.rule;
  if(recording(id))$("gameRule").prepend(recordingGoal(id),"　");
  $("gameHint").textContent=g.hint;
  $("resultCard").classList.add("hidden");
  var ab=$("actionBtn");
  if(g.action){ ab.classList.remove("hidden"); ab.textContent=g.action; ab.disabled=false; }
  else ab.classList.add("hidden");
  showView("game");
  curGame=FACTORIES[id]();
  $("gameView").scrollTop=0;
  canvas.setAttribute("aria-label",g.name+"。"+g.rule);
  $("pauseBtn").disabled=false;
  paused=false;
  $("resumeBtn").classList.add("hidden");
  if(["treasure","pearls","shrimp"].includes(id)){
    ctx.save();curGame.draw(ctx);ctx.restore();
    pauseRound(true);
  }else{
    lastT=performance.now();
    rafId=requestAnimationFrame(loop);
  }
}
function pauseRound(fresh){
  if(!curGame||gameOver||paused)return;
  cancelAnimationFrame(rafId);cancelInput();paused=true;
  $("resumeBtn").textContent=fresh?"準備好了，開始":"繼續遊戲";
  $("resumeBtn").classList.remove("hidden");
  $("pauseBtn").disabled=true;
  ab.disabled=true;
}
$("pauseBtn").onclick=function(){pauseRound(false);};
$("resumeBtn").onclick=function(){
  if(!paused||gameOver||!curGame)return;
  this.classList.add("hidden");
  $("pauseBtn").disabled=false;ab.disabled=false;
  paused=false;lastT=performance.now();
  rafId=requestAnimationFrame(loop);
};
function stopGame(){
  clearTimeout(resultTimer);cancelAnimationFrame(rafId);
  activePointer=null;spaceDown=false;curGame=null;
}
function loop(t){
  if(!curGame) return;
  var dt=clamp((t-lastT)/1000,0,.05);lastT=t;
  if(document.hidden){rafId=requestAnimationFrame(loop);return;}
  if(!gameOver && curGame.update) curGame.update(dt);
  ctx.save();curGame.draw(ctx);ctx.restore();
  if(!gameOver)rafId=requestAnimationFrame(loop);
}
function finishGame(score, extra){
  if(gameOver) return;
  gameOver=true;
  var g=GAME_BY_ID[curId];
  var reward=NPCS.find(function(n){
    return n.game===curId&&state.npcDone[n.id]&&!earned(n)&&score>=n.target;
  });
  var isBest = state.best[curId]==null || score>state.best[curId];
  if(isBest) state.best[curId]=score;
  var firstStamp=!state.stamps[curId];
  state.stamps[curId]=true;
  saveProgress();sfx("stamp");
  $("actionBtn").disabled=true;$("pauseBtn").disabled=true;
  $("resultStamp").textContent=g.char+" 章";
  $("resultScore").textContent=g.fmt(score);
  $("resultComment").innerHTML=
    g.comment(score)+
    (extra?"<br>"+extra:"")+
    "<br><span style='color:#ffd98a;font-weight:800'>"+
    (firstStamp?"護照蓋上「"+g.name+"」章！":"最佳成績 "+g.fmt(state.best[curId]))+
    (isBest&&!firstStamp?"（新紀錄）":"")+"</span>"+
    (stampCount()===3&&firstStamp?"<br><span style='color:#ffcf5c;font-weight:900'>集滿三章！</span>":"")+(reward?"<br>收到"+reward.name+"送的「"+reward.gift+"」":"");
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
  radioResult(curId,score);
  $("resultCard").scrollTop=0;
  resultTimer=setTimeout(function(){$("resultCard").classList.remove("hidden");},motionPref.matches?0:350);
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
var ab=$("actionBtn");
function playing(){return curGame&&!paused&&!gameOver&&!document.hidden;}
function buttonDown(){curGame.down({x:W/2,y:H/2,btn:true});}
[canvas,ab].forEach(function(target){
  target.addEventListener("pointerdown",function(e){
    if(!playing()||e.button!==0||activePointer!==null||spaceDown||!e.isPrimary)return;
    e.preventDefault();activePointer=e.pointerId;target.setPointerCapture(e.pointerId);
    if(target===ab)buttonDown();else curGame.down(canvasPos(e));
  });
  target.addEventListener("pointerup",function(e){
    if(activePointer!==e.pointerId)return;
    activePointer=null;
    if(playing()&&curGame.up)curGame.up();
  });
  function cancel(e){if(activePointer===e.pointerId)cancelInput();}
  target.addEventListener("pointercancel",cancel);
  target.addEventListener("lostpointercapture",cancel);
});
function cancelInput(){
  activePointer=null;spaceDown=false;
  if(curGame&&curGame.cancel)curGame.cancel();
}
window.addEventListener("blur",cancelInput);
document.addEventListener("visibilitychange",function(){
  lastT=performance.now();cancelInput();if(document.hidden){stopSong();pauseRound(false);}
});
canvas.addEventListener("pointermove",function(e){
  if(playing()&&curGame.move&&(activePointer===e.pointerId||e.pointerType==="mouse"))curGame.move(canvasPos(e));
});
ab.addEventListener("click",function(e){
  if(playing()&&e.detail===0){buttonDown();if(curGame.up)curGame.up();}
});
window.addEventListener("keydown",function(e){
  if(paused&&curGame&&e.code==="Space"&&e.target!==$("gameBack")){
    e.preventDefault();if(!e.repeat)$("resumeBtn").click();return;
  }
  if(!playing()||e.target===$("gameBack")||e.target===$("pauseBtn"))return;
  if(curGame.key&&curGame.key(e.key)){e.preventDefault();return;}
  if(e.code==="Space"&&GAME_BY_ID[curId].action){
    e.preventDefault();
    if(!e.repeat&&activePointer===null&&!spaceDown){spaceDown=true;buttonDown();}
  }
});
window.addEventListener("keyup",function(e){
  if(e.code==="Space"&&spaceDown){
    spaceDown=false;if(playing()&&curGame.up)curGame.up();
  }
});

/* 畫圖小工具 */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function bg(c,top,bottom,accent){
  /* 遊戲背景分層：夜空漸層 → 遠景建築霓虹 → 燈籠串 → 攤位暖光 → 暗角 */
  var gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#0c2637");gr.addColorStop(.5,top);gr.addColorStop(1,bottom);
  c.fillStyle=gr;c.fillRect(0,0,W,H);
  if(accent) glow(c,GLOW_WARM,W/2,70,230,0.34);
  /* 遠景建築剪影 + 窗光 */
  c.fillStyle="rgba(13,9,36,.55)";
  [[6,64,54],[66,96,44],[318,88,50],[372,58,44]].forEach(function(b,bi){
    c.fillRect(b[0],118-b[1],b[2],b[1]);
    c.fillStyle="rgba(255,214,140,.65)";
    for(var wy=0;wy<4;wy++)for(var wx=0;wx<2;wx++)
      if((wx*3+wy*5+bi)%3!==0)c.fillRect(b[0]+8+wx*20,128-b[1]+wy*20,5,7);
    c.fillStyle="rgba(13,9,36,.55)";
  });
  /* 遠處的騎樓與窗光 */
  for(var k=0;k<10;k++){
    var ht=44+Math.cos(k*3.1)*23;
    c.fillStyle="rgba(5,20,35,.22)";c.fillRect(k*44,416-ht,43,ht+130);
    for(var a=0;a<4;a++){
      c.fillStyle="rgba(255,206,132,.27)";c.fillRect(k*44+a*8+5,424-ht,3,6);
    }
  }
  /* 星點 + bokeh */
  for(var i=0;i<30;i++){
    var lx=((i*0.6180339)%1)*W, ly=((i*0.7548777)%1)*170+10;
    c.fillStyle="rgba(255,243,214,"+(0.25+((i*37)%10)/22).toFixed(2)+")";
    c.beginPath();c.arc(lx,ly,i%5===0?3.4:1.9,0,7);c.fill();
  }
  /* 兩側燈籠（前景層） */
  lantern(c,34,52,17,22,1,performance.now());
  lantern(c,W-34,52,17,22,1,performance.now()+600);
  lantern(c,74,30,11,15,0.95,performance.now()+300);
  lantern(c,W-74,30,11,15,0.95,performance.now()+900);
  var vg=c.createRadialGradient(W/2,H*0.46,H*0.34,W/2,H*0.52,H*0.85);
  vg.addColorStop(0,"rgba(8,5,26,0)");vg.addColorStop(1,"rgba(8,5,26,.42)");
  c.fillStyle=vg;c.fillRect(0,0,W,H);
}
function txt(c,s,x,y,size,color,align,weight){
  c.fillStyle=color||"#fff7e8";c.font=(weight||800)+" "+size+"px 'GenSenRoundedTW','GenSenRounded TW','PingFang TC','Microsoft JhengHei',sans-serif";
  c.textAlign=align||"center";c.textBaseline="middle";c.fillText(s,x,y);
}
function chicken(c,x,y,w,h){
  chickenPiece(c,x+w/2,y+h/2,w,h,0);
}

/* ================= 十個遊戲 ================= */
var FACTORIES={};
