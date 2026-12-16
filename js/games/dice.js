/* 今晚逛夜市 — 十八仔骰子（factory：update / draw / down / up / move） */
"use strict";

/* 10 十八仔骰子 */
FACTORIES.dice=function(){
  var round=1,wins=0,phase="ready",you=[1,1,1],boss=[1,1,1],rollT=0,msg="點按擲骰，和老闆比大小";
  function hud(){setHud(["回合 "+Math.min(round,5)+" / 5","你贏 "+wins+" 回合"]);}
  hud();
  function sum(a){return a[0]+a[1]+a[2];}
  return {
    update:function(dt){
      if(phase==="rolling"){
        rollT-=dt;
        you=you.map(function(){return 1+Math.floor(Math.random()*6);});
        boss=boss.map(function(){return 1+Math.floor(Math.random()*6);});
        if(rollT<=0){
          phase="shown";
          var ys=sum(you),bs=sum(boss);
          if(ys>bs){wins++;msg="你 "+ys+" 點贏老闆 "+bs+" 點！";sfx("good");}
          else if(ys<bs){msg="老闆 "+bs+" 點贏你 "+ys+" 點";sfx("bad");}
          else{msg="平手！都是 "+ys+" 點";sfx("pop");}
          hud();
        }
      }
    },
    down:function(){
      if(phase==="ready"){phase="rolling";rollT=0.75;msg="骰子滾動中……";sfx("click");}
      else if(phase==="shown"){
        if(round>=5){finishGame(wins);}
        else{round++;phase="ready";msg="第 "+round+" 回合，點按擲骰";hud();}
      }
    },
    draw:function(c){
      bg(c,"#1d3320","#2a4d2e","#5b7a2e");
      /* 桌布 + 花紋 + 碗公 + 籌碼 */
      c.fillStyle=linGrad(c,0,96,0,H-24,[[0,"rgba(122,44,44,.92)"],[1,"rgba(92,30,34,.96)"]]);
      rr(c,18,96,W-36,H-122,18);c.fill();
      ink(c,2.6,0.55);rr(c,18,96,W-36,H-122,18);c.stroke();
      c.strokeStyle="rgba(255,217,138,.55)";c.lineWidth=2;
      rr(c,28,106,W-56,H-142,13);c.stroke();
      c.fillStyle="rgba(255,217,138,.5)";
      for(var py3=0;py3<7;py3++)for(var px4=0;px4<6;px4++){
        ell(c,52+px4*64+(py3%2)*30,128+py3*56,3,3);c.fill();
      }
      /* 中央碗公 */
      softShadow(c,W/2,286,58,10,0.4);
      c.fillStyle=linGrad(c,W/2-56,248,W/2+56,292,[[0,"#f4f6f8"],[1,"#aeb9c9"]]);
      c.beginPath();c.ellipse(W/2,264,56,19,0,0,Math.PI);c.fill();
      ink(c,2.2,0.5);c.beginPath();c.ellipse(W/2,264,56,19,0,0,Math.PI);c.stroke();
      c.fillStyle="#31456b";ell(c,W/2,264,56,19);c.fill();
      c.fillStyle="#e9eef5";ell(c,W/2,262,47,15);c.fill();
      c.strokeStyle="#c94f4f";c.lineWidth=3;
      c.beginPath();c.ellipse(W/2,278,44,13,0,Math.PI*0.1,Math.PI*0.9);c.stroke();
      /* 籌碼堆 */
      [[52,486],[368,486]].forEach(function(cp){
        for(var chi=0;chi<4;chi++){
          c.fillStyle=chi%2?"#ffd166":"#e04a4a";
          ell(c,cp[0],cp[1]-chi*8,21,8);c.fill();
          ink(c,1.6,0.45);ell(c,cp[0],cp[1]-chi*8,21,8);c.stroke();
          c.fillStyle="rgba(255,247,232,.9)";
          ell(c,cp[0],cp[1]-chi*8,11,4.2);c.fill();
        }
      });
      txt(c,"十八仔骰子",W/2,42,21,"#ffd98a");
      txt(c,"各擲 3 顆比總和，大者贏回合",W/2,72,14,"rgba(255,247,232,.85)");
      function die(x,y,v,label){
        var shx=phase==="rolling"?rand(-4,4):0, shy=phase==="rolling"?rand(-4,4):0;
        softShadow(c,x+shx,y+36,36,8,0.4);
        dieCube(c,x+shx,y+shy-6,34,v);
      }
      txt(c,"老闆",W/2,128,17,"#ffe9bd");
      boss.forEach(function(v,i){die(96+i*114,182,v);});
      txt(c,phase==="shown"?"老闆 "+sum(boss)+" 點":"",W/2,240,16,"#ffe9bd");
      c.strokeStyle="rgba(255,217,138,.4)";c.setLineDash([6,7]);
      c.beginPath();c.moveTo(36,272);c.lineTo(W-36,272);c.stroke();c.setLineDash([]);
      txt(c,"你",W/2,302,17,"#ffd98a");
      you.forEach(function(v,i){die(96+i*114,356,v);});
      txt(c,phase==="shown"?"你 "+sum(you)+" 點":"",W/2,414,16,"#ffd98a");
      txt(c,msg,W/2,466,17,"#fff7e8");
      txt(c,phase==="shown"?(round>=5?"點按看結算":"點按下一回合"):"",W/2,500,14,"rgba(255,247,232,.75)");
    }
  };
};
