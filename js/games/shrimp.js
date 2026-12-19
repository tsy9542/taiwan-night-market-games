/* 今晚逛夜市 — shrimp */
"use strict";

/* 6 釣蝦 */
FACTORIES.shrimp=function(){
  var chances=5,caught=0,reactions=[],phase="wait",timer=rand(1.1,2.8),feint=true,sinkTime=0,msg="盯著浮標……",bobY=0;
  function hud(){setHud(["機會 "+chances+" 次","釣到 "+caught+" 隻"]);}
  hud();
  function nextChance(){
    if(chances<=0){
      var avg=reactions.length?Math.round(reactions.reduce(function(a,b){return a+b;},0)/reactions.length):0;
      finishGame(caught,caught?"平均反應 "+avg+" 毫秒":"");
      return;
    }
    phase="wait";timer=rand(1.2,3.0);feint=Math.random()<.6;msg="盯著浮標……";
  }
  return {
    update:function(dt){
      bobY=Math.sin(performance.now()/480)*4;
      if(phase==="wait"){
        timer-=dt;
        if(feint&&timer<.9&&timer>.47){
          bobY+=8*Math.abs(Math.sin(timer*17));msg="在試餌，先等等…";
        }else if(timer>0)msg="盯著浮標……";
        if(timer<=0){phase="sink";sinkTime=0;msg="沉下去了！拉竿！";sfx("pop");}
      }else if(phase==="sink"){
        sinkTime+=dt;
        if(sinkTime>.82-.04*caught){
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
        var ms=Math.round(sinkTime*1000);
        caught++;reactions.push(ms);chances--;
        phase="pause";timer=1.1;msg="釣到了！反應 "+ms+" 毫秒";sfx("good");hud();
      }
    },
    draw:function(c){
      bg(c,"#17304d","#1d4d5c","#d98a2b");
      /* 玻璃水槽：水體 / 水草 / 砂石 / 反光 */
      var twg=c.createLinearGradient(0,292,0,H-36);
      twg.addColorStop(0,"rgba(110,200,235,.42)");twg.addColorStop(1,"rgba(20,90,140,.68)");
      c.fillStyle=twg;rr(c,16,292,W-32,H-328,14);c.fill();
      var now2=performance.now();
      c.strokeStyle="rgba(90,190,120,.8)";c.lineWidth=5;c.lineCap="round";
      [52,78,348,374].forEach(function(gx,gi){
        c.beginPath();c.moveTo(gx,H-48);
        c.quadraticCurveTo(gx+(gi%2?14:-14),H-110,gx+(gi%2?-8:8),H-168);c.stroke();
        c.lineWidth=3.4;
        c.beginPath();c.moveTo(gx+10,H-48);
        c.quadraticCurveTo(gx+22,H-96,gx+6,H-140);c.stroke();
        c.lineWidth=5;
      });
      c.fillStyle="rgba(217,190,140,.85)";
      for(var gi2=0;gi2<26;gi2++){
        ell(c,30+((gi2*53)%360),H-44-((gi2*29)%12),5+(gi2%3)*2,3);c.fill();
      }
      c.strokeStyle="rgba(180,230,255,.5)";c.lineWidth=2.2;
      for(var i=0;i<4;i++){
        c.beginPath();
        for(var x=20;x<=W-20;x+=14)c.lineTo(x,308+i*48+Math.sin(x/38+now2/700+i)*4);
        c.stroke();
      }
      c.fillStyle="rgba(255,255,255,.13)";
      poly(c,[[70,292],[128,292],[76,H-36],[30,H-36]]);c.fill();
      poly(c,[[150,292],[178,292],[126,H-36],[104,H-36]]);c.fill();
      c.strokeStyle="rgba(220,245,255,.85)";c.lineWidth=3.4;
      rr(c,16,292,W-32,H-328,14);c.stroke();
      ink(c,1.6,0.35);rr(c,16,292,W-32,H-328,14);c.stroke();
      txt(c,"釣蝦池",W/2,44,21,"#ffd98a");
      /* 小椅子 + 水桶（釣到的蝦） */
      c.fillStyle="#c94f4f";rr(c,34,H-96,52,13,5);c.fill();
      ink(c,2,0.5);rr(c,34,H-96,52,13,5);c.stroke();
      c.strokeStyle="#8a5a33";c.lineWidth=6;c.lineCap="round";
      c.beginPath();c.moveTo(42,H-83);c.lineTo(38,H-40);
      c.moveTo(78,H-83);c.lineTo(82,H-40);c.stroke();
      c.fillStyle=linGrad(c,330,H-92,386,H-36,[[0,"#e6ecf3"],[1,"#8b9bb0"]]);
      poly(c,[[332,H-92],[384,H-92],[378,H-38],[338,H-38]]);c.fill();
      ink(c,2,0.5);poly(c,[[332,H-92],[384,H-92],[378,H-38],[338,H-38]]);c.stroke();
      c.fillStyle="rgba(110,200,235,.8)";ell(c,358,H-92,26,7);c.fill();
      for(var ci2=0;ci2<caught;ci2++)shrimpShape(c,344+ci2*13,H-96,9,1);
      /* 釣竿：握把 / 竿身 / 導環 / 線 */
      c.strokeStyle="rgba(58,36,24,.6)";c.lineWidth=9;c.lineCap="round";
      c.beginPath();c.moveTo(52,H-60);c.lineTo(300,120);c.stroke();
      c.strokeStyle="#a06a3a";c.lineWidth=6;
      c.beginPath();c.moveTo(52,H-60);c.lineTo(300,120);c.stroke();
      c.strokeStyle="#3a2418";c.lineWidth=11;
      c.beginPath();c.moveTo(52,H-60);c.lineTo(96,H-132);c.stroke();
      c.strokeStyle="#cfd6e4";c.lineWidth=2.4;
      [0.45,0.68,0.88].forEach(function(f){
        ell(c,52+(300-52)*f,(H-60)+(120-(H-60))*f,6,6);c.stroke();
      });
      var fy=phase==="sink"?322:296+bobY;
      c.strokeStyle="rgba(255,255,255,.85)";c.lineWidth=2;
      c.beginPath();c.moveTo(300,120);c.lineTo(300,fy);c.stroke();
      /* 浮標 + 漣漪 */
      var rip=(performance.now()%1400)/1400;
      c.strokeStyle="rgba(200,240,255,"+(0.65*(1-rip)).toFixed(2)+")";c.lineWidth=2.4;
      c.beginPath();c.ellipse(300,302,16+rip*30,4+rip*8,0,0,7);c.stroke();
      var fbg=c.createRadialGradient(296,fy-7,3,300,fy,19);
      fbg.addColorStop(0,"#ffb0a0");fbg.addColorStop(0.55,"#ff6b6b");fbg.addColorStop(1,"#c93a2e");
      c.fillStyle=fbg;c.beginPath();c.ellipse(300,fy,11,17,0,0,7);c.fill();
      ink(c,1.8,0.5);c.beginPath();c.ellipse(300,fy,11,17,0,0,7);c.stroke();
      c.fillStyle="#fff7e8";c.fillRect(289,fy-4,22,7);
      c.fillStyle="#ffd166";ell(c,300,fy-19,3.4,5);c.fill();
      if(phase==="sink"){
        c.strokeStyle="#ffd98a";c.lineWidth=3.4;
        c.beginPath();c.ellipse(300,318,38,10,0,0,7);c.stroke();
        c.beginPath();c.ellipse(300,318,54,14,0,0,7);c.stroke();
        txt(c,"！",300,258,38,"#ffd98a","center",900);
      }
      /* 水中蝦子（觸鬚 / 分節） */
      shrimpShape(c,272,392+bobY,30,1);
      shrimpShape(c,150,428-bobY,20,-1);
      shrimpShape(c,196,356+bobY*0.6,15,1);
      txt(c,msg,W/2,180,21,phase==="sink"?"#ffd98a":"#e8dcff");
      txt(c,"浮標下沉的瞬間點按拉竿",W/2,H-30,14,"rgba(255,247,232,.75)");
    }
  };
};
