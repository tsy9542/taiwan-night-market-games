/* 今晚逛夜市 — 釣蝦（factory：update / draw / down / up / move） */
"use strict";

/* 6 釣蝦 */
FACTORIES.shrimp=function(){
  var chances=5,caught=0,reactions=[],phase="wait",timer=rand(1.1,2.8),sinkStart=0,msg="盯著浮標……",bobY=0;
  function hud(){setHud(["機會 "+chances+" 次","釣到 "+caught+" 隻"]);}
  hud();
  function nextChance(){
    if(chances<=0){
      var avg=reactions.length?Math.round(reactions.reduce(function(a,b){return a+b;},0)/reactions.length):0;
      finishGame(caught,caught?"平均反應 "+avg+" 毫秒":"");
      return;
    }
    phase="wait";timer=rand(1.1,3.0);msg="盯著浮標……";
  }
  return {
    update:function(dt){
      bobY=Math.sin(performance.now()/480)*4;
      if(phase==="wait"){
        timer-=dt;
        if(timer<=0){phase="sink";sinkStart=performance.now();msg="沉下去了！拉竿！";sfx("pop");}
      }else if(phase==="sink"){
        if(performance.now()-sinkStart>680){
          chances--;phase="pause";timer=1.0;msg="太慢了，蝦跑掉";sfx("bad");hud();
        }
      }else if(phase==="pause"){
        timer-=dt;if(timer<=0)nextChance();
      }
    },
    down:function(){
      if(phase==="wait"){
        chances--;phase="pause";timer=1.0;msg="太早拉，蝦被嚇跑了";sfx("bad");hud();
      }else if(phase==="sink"){
        var ms=Math.round(performance.now()-sinkStart);
        caught++;reactions.push(ms);chances--;
        phase="pause";timer=1.1;msg="釣到了！反應 "+ms+" 毫秒";sfx("good");hud();
      }
    },
    draw:function(c){
      bg(c,"#17304d","#1d4d5c");
      c.fillStyle="rgba(90,190,220,.28)";c.fillRect(0,300,W,H-300);
      c.strokeStyle="rgba(180,230,255,.55)";c.lineWidth=2;
      for(var i=0;i<4;i++){
        c.beginPath();
        for(var x=0;x<=W;x+=14)c.lineTo(x,308+i*52+Math.sin(x/38+performance.now()/700+i)*4);
        c.stroke();
      }
      txt(c,"釣蝦池",W/2,44,21,"#ffd98a");
      /* 竿與線 */
      c.strokeStyle="#8a5a33";c.lineWidth=6;
      c.beginPath();c.moveTo(52,H-60);c.lineTo(300,120);c.stroke();
      var fy=phase==="sink"?322:296+bobY;
      c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=2;
      c.beginPath();c.moveTo(300,120);c.lineTo(300,fy);c.stroke();
      /* 浮標 */
      c.fillStyle="#ff6b6b";c.beginPath();c.ellipse(300,fy,11,17,0,0,7);c.fill();
      c.fillStyle="#fff7e8";c.fillRect(289,fy-4,22,7);
      if(phase==="sink"){
        c.strokeStyle="#ffd98a";c.lineWidth=3;
        c.beginPath();c.ellipse(300,318,34,9,0,0,7);c.stroke();
        txt(c,"！",300,262,34,"#ffd98a");
      }
      /* 蝦影 */
      c.fillStyle="rgba(255,150,110,.75)";
      c.beginPath();c.ellipse(300,392+bobY,30,13,0.3,0,7);c.fill();
      txt(c,"蝦",300,393+bobY,15,"#7a2d12");
      txt(c,msg,W/2,180,21,phase==="sink"?"#ffd98a":"#e8dcff");
      txt(c,"浮標下沉的瞬間點按拉竿",W/2,H-30,14,"rgba(255,247,232,.75)");
    }
  };
};
