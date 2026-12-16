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
      bg(c,"#1d3320","#2a4d2e");
      txt(c,"十八仔骰子",W/2,42,21,"#ffd98a");
      txt(c,"各擲 3 顆比總和，大者贏回合",W/2,72,14,"rgba(255,247,232,.85)");
      function die(x,y,v,label){
        c.fillStyle="#fff7e8";rr(c,x-34,y-34,68,68,13);c.fill();
        c.strokeStyle="#c9b48a";c.lineWidth=2;rr(c,x-34,y-34,68,68,13);c.stroke();
        var P={1:[[0,0]],2:[[-16,-16],[16,16]],3:[[-16,-16],[0,0],[16,16]],
               4:[[-16,-16],[16,-16],[-16,16],[16,16]],
               5:[[-16,-16],[16,-16],[0,0],[-16,16],[16,16]],
               6:[[-16,-18],[16,-18],[-16,0],[16,0],[-16,18],[16,18]]};
        c.fillStyle=v===1?"#e04a4a":"#2b2b33";
        P[v].forEach(function(p){c.beginPath();c.arc(x+p[0],y+p[1],7.5,0,7);c.fill();});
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
