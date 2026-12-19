/* 今晚逛夜市 — dice */
"use strict";

/* 10 十八仔骰子 */
FACTORIES.dice=function(){
  var round=1,wins=0,phase="ready",you=[1,1,1],boss=[1,1,1],rollT=0,msg="點按擲骰，和老闆比大小";
  function hud(){setHud(["回合 "+Math.min(round,5)+" / 5","你贏 "+wins+" 回合"]);}
  hud();
  function sum(a){return a[0]+a[1]+a[2];}
  var reroll=-1;
  function start(){
    phase="rolling";rollT=.52;msg="擲骰中…";reroll=-1;
    $("actionBtn").textContent="擲骰中…";sfx("click");
  }
  function compare(){
    phase="shown";
    var ys=sum(you),bs=sum(boss);
    if(ys>bs){wins++;msg=ys+" 比 "+bs+"，你贏！";sfx("good");}
    else if(ys<bs){msg=ys+" 比 "+bs+"，老闆贏";sfx("bad");}
    else{msg="平手！都是 "+ys+" 點";sfx("pop");}
    $("actionBtn").textContent=round===5?"看成績":"下一回合";
    hud();
  }
  function changeDie(i){
    phase="rolling";reroll=i;rollT=.36;msg="重擲第 "+(i+1)+" 顆";
    $("actionBtn").textContent="擲骰中…";sfx("click");
  }
  return {
    update:function(dt){
      if(phase!=="rolling")return;
      rollT-=dt;
      for(var i=0;i<3;i++){
        if(reroll<0||reroll===i)you[i]=Math.floor(rand(1,7));
        if(reroll<0)boss[i]=Math.floor(rand(1,7));
      }
      if(rollT<=0){
        if(reroll>=0){compare();return;}
        phase="choose";msg="點一顆重擲，或直接比";
        $("actionBtn").textContent="直接比大小";
      }
    },
    down:function(p){
      if(phase==="ready"){start();return;}
      if(phase==="choose"){
        if(p.btn){compare();return;}
        var i=Math.round((p.x-96)/114);
        if(i>=0&&i<3&&Math.abs(96+114*i-p.x)<52&&Math.abs(350-p.y)<49)changeDie(i);
      }else if(phase==="shown"){
        if(round>=5)finishGame(wins);
        else{round++;hud();start();}
      }
    },
    key:function(key){
      if(phase!=="choose"||!["1","2","3"].includes(key))return false;
      changeDie(Number(key)-1);return true;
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
      function die(x,y,v,idx){
        var rolling=phase==="rolling"&&(reroll<0||reroll===idx);
        var shx=rolling&&!motionPref.matches?rand(-3,3):0, shy=rolling&&!motionPref.matches?rand(-3,3):0;
        softShadow(c,x+shx,y+36,36,8,0.4);
        /* 俯視骰面，只顯示計分的那一面。 */
        c.save();c.translate(x+shx,y+shy-6);
        c.fillStyle="#b9986f";rr(c,-32,-26,64,62,12);c.fill();
        c.fillStyle=linGrad(c,0,-32,0,32,[[0,"#fffdf5"],[1,"#f2dfbc"]]);
        rr(c,-32,-32,64,62,12);c.fill();
        c.strokeStyle="#fff6ea";c.lineWidth=2;rr(c,-29,-29,58,55,10);c.stroke();
        var patterns=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
        c.fillStyle=v===1||v===4?"#c4432b":"#20384a";
        patterns[v].forEach(function(n){
          var r=v===1?9:5.5;ell(c,(n%3-1)*16,(Math.floor(n/3)-1)*16-1,r,r);c.fill();
        });
        c.restore();
      }
      txt(c,"老闆",W/2,125,17,"#ffe9bd");
      boss.forEach(function(v,i){die(96+i*114,182,v);});
      txt(c,(phase==="shown"||phase==="choose")?"老闆 "+sum(boss)+" 點":"",W/2,240,16,"#ffe9bd");
      c.strokeStyle="rgba(255,217,138,.4)";c.setLineDash([6,7]);
      c.beginPath();c.moveTo(36,272);c.lineTo(W-36,272);c.stroke();c.setLineDash([]);
      txt(c,"你",W/2,296,16,"#ffd98a");
      you.forEach(function(v,i){
        if(phase==="choose"){
          c.strokeStyle="#ffda88";c.lineWidth=2.4;rr(c,52+i*114,308,88,88,16);c.stroke();
        }
        die(96+i*114,356,v,i);
      });
      txt(c,(phase==="shown"||phase==="choose")?"你 "+sum(you)+" 點":"",W/2,414,16,"#ffd98a");
      txt(c,msg,W/2,456,16,"#fff7e8");
      txt(c,phase==="choose"?"也可按數字鍵 1、2、3":"",W/2,500,14,"rgba(255,247,232,.75)");
    }
  };
};
