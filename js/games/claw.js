/* 今晚逛夜市 — claw */
"use strict";

/* 7 夾娃娃機 */
FACTORIES.claw=function(){
  var plush=[
    {x:76,v:300,name:"大熊",color:"#c98a5b",r:34},
    {x:158,v:150,name:"兔子",color:"#f2c6d8",r:28},
    {x:238,v:200,name:"貓咪",color:"#a8c8ec",r:30},
    {x:322,v:100,name:"小鴨",color:"#ffd166",r:25}
  ];
  for(var i=plush.length-1;i>0;i--){
    var j=Math.floor(rand(0,i+1)),swap=plush[i].x;
    plush[i].x=plush[j].x;plush[j].x=swap;
  }
  function nearest(){
    return plush.find(function(p){return !p.taken&&Math.abs(clawX-p.x)<=24;});
  }
  var tries=3,score=0,clawX=60,dir=1,phase="move",clawY=96,held=null,msg="";
  function hud(){setHud(["機會 "+tries+" 次","戰利品 $"+score]);}
  hud();
  return {
    update:function(dt){
      if(phase==="move"){
        clawX+=dir*165*dt;
        if(clawX<46){clawX=46;dir=1;}
        if(clawX>W-46){clawX=W-46;dir=-1;}
      }else if(phase==="down"){
        clawY+=300*dt;
        if(clawY>=H-196){
          phase="up";
          var best=nearest();
          held=best?{p:best,bonus:Math.abs(best.x-clawX)<=9?50:0}:null;
        }
      }else if(phase==="up"){
        clawY-=315*dt;
        if(clawY<=96){
          clawY=96;phase="move";tries--;
          if(held){
            held.p.taken=true;
            var total=held.p.v+held.bonus;
            score+=total;msg=(held.bonus?"正中！":"")+held.p.name+" +$"+total;
            sfx("good");held=null;
          }else{msg="差一點！";sfx("bad");}
          hud();
          if(tries<=0)finishGame(score);
          setTimeout(function(){msg="";},1400);
        }
      }
    },
    down:function(){ if(phase==="move"&&tries>0){phase="down";msg="";sfx("click");} },
    draw:function(c){
      bg(c,"#241a52","#33205e","#4a6fd4");
      /* 機台外框 + 跑馬燈 */
      c.fillStyle=linGrad(c,16,26,W-16,H-26,[[0,"#45788a"],[0.5,"#2b596e"],[1,"#193849"]]);
      rr(c,16,26,W-32,H-52,18);c.fill();
      ink(c,3,0.55);rr(c,16,26,W-32,H-52,18);c.stroke();
      c.fillStyle=linGrad(c,0,84,0,H-96,[[0,"rgba(190,225,255,.34)"],[1,"rgba(110,160,225,.14)"]]);
      rr(c,28,84,W-56,H-168,12);c.fill();
      for(var li=0;li<9;li++){
        var lon=(Math.floor((motionPref.matches?0:performance.now())/620)+li)%2===0;
        if(lon)glow(c,GLOW_WARM,52+li*40,44,20,0.8);
        c.fillStyle=lon?"#ffd166":"#8a6a2e";
        ell(c,52+li*40,44,7,7);c.fill();
        ink(c,1.4,0.45);ell(c,52+li*40,44,7,7);c.stroke();
      }
      txt(c,"夾娃娃機",W/2,70,19,"#ffd98a");
      /* 軌道與夾爪 */
      c.fillStyle="#4a3a7a";c.fillRect(30,80,W-60,8);
      c.strokeStyle="#cfd6e4";c.lineWidth=3;
      c.beginPath();c.moveTo(clawX,84);c.lineTo(clawX,clawY);c.stroke();
      c.fillStyle="#cfd6e4";rr(c,clawX-17,clawY,34,16,5);c.fill();
      var spread=phase==="down"?20:13;
      c.strokeStyle="rgba(58,36,24,.5)";c.lineWidth=6.4;c.lineCap="round";
      c.beginPath();c.moveTo(clawX-13,clawY+14);c.quadraticCurveTo(clawX-spread-6,clawY+38,clawX-spread+4,clawY+52);c.stroke();
      c.beginPath();c.moveTo(clawX+13,clawY+14);c.quadraticCurveTo(clawX+spread+6,clawY+38,clawX+spread-4,clawY+52);c.stroke();
      c.beginPath();c.moveTo(clawX,clawY+16);c.quadraticCurveTo(clawX,clawY+40,clawX,clawY+54);c.stroke();
      c.strokeStyle="#e6ecf3";c.lineWidth=4;
      c.beginPath();c.moveTo(clawX-13,clawY+14);c.quadraticCurveTo(clawX-spread-6,clawY+38,clawX-spread+4,clawY+52);c.stroke();
      c.beginPath();c.moveTo(clawX+13,clawY+14);c.quadraticCurveTo(clawX+spread+6,clawY+38,clawX+spread-4,clawY+52);c.stroke();
      c.beginPath();c.moveTo(clawX,clawY+16);c.quadraticCurveTo(clawX,clawY+40,clawX,clawY+54);c.stroke();
      celBall(c,clawX,clawY+8,8,"#aeb9c9");
      /* 內部獎品架（後牆層次） */
      c.fillStyle="rgba(20,28,64,.55)";rr(c,36,214,W-72,12,5);c.fill();
      plushBall(c,82,192,21,"#ffb7d9");plushBall(c,158,196,18,"#b5e3b8");
      plushBall(c,262,196,18,"#ffe08a");plushBall(c,338,192,21,"#c9b8f2");
      txt(c,"大獎區",W/2,196,14,"rgba(255,233,189,.9)","center",900);
      /* 後排娃娃堆層次 */
      plushBall(c,64,H-146,24,"#ffb7d9");plushBall(c,150,H-154,21,"#b5e3b8");
      plushBall(c,252,H-150,22,"#ffe08a");plushBall(c,352,H-144,24,"#c9b8f2");
      /* 主娃娃 */
      plush.forEach(function(p){
        if(p.taken)return;
        var py=H-124, px3=p.x;
        if(held&&held.p===p){py=clawY+52+p.r-8;px3=clawX;}
        softShadow(c,px3,H-88,p.r*0.85,7,0.35);
        plushBall(c,px3,py,p.r,p.color);
        c.fillStyle="#e04a4a";rr(c,px3-30,py+p.r-13,60,20,6);c.fill();
        ink(c,1.4,0.45);rr(c,px3-30,py+p.r-13,60,20,6);c.stroke();
        txt(c,p.name+" $"+p.v,px3,py+p.r-2,12,"#fff7e8","center",900);
      });
      if(phase==="move"&&tries>0){
        c.strokeStyle=nearest()?"#88ffd0":"#fdf8e4aa";c.lineWidth=2.5;c.setLineDash([5,5]);
        c.beginPath();c.moveTo(clawX,155);c.lineTo(clawX,H-154);c.stroke();c.setLineDash([]);
        c.fillStyle=c.strokeStyle;poly(c,[[clawX,H-150],[clawX-7,H-160],[clawX+7,H-160]]);c.fill();
      }
      /* 玻璃反光 */
      c.fillStyle="rgba(255,255,255,.14)";
      poly(c,[[58,84],[128,84],[66,H-84],[28,H-84]]);c.fill();
      poly(c,[[152,84],[182,84],[120,H-84],[98,H-84]]);c.fill();
      /* 操作台：搖桿紅球 / 按鈕 / 投幣口 */
      c.fillStyle=linGrad(c,0,H-84,0,H-26,[[0,"#2a3a78"],[1,"#1a2450"]]);
      rr(c,16,H-84,W-32,58,12);c.fill();
      ink(c,2.4,0.5);rr(c,16,H-84,W-32,58,12);c.stroke();
      c.strokeStyle="#cfd6e4";c.lineWidth=5;c.lineCap="round";
      c.beginPath();c.moveTo(66,H-34);c.lineTo(58,H-62);c.stroke();
      celBall(c,57,H-68,12,"#e04a4a");
      celBall(c,122,H-55,14,"#ffd166");
      celBall(c,164,H-55,14,"#6bcb77");
      c.fillStyle="#141a33";rr(c,W-92,H-76,54,40,8);c.fill();
      c.strokeStyle="#ffd98a";c.lineWidth=2;rr(c,W-92,H-76,54,40,8);c.stroke();
      c.fillStyle="#ffd166";c.fillRect(W-67,H-69,5,20);
      txt(c,"投幣",W-65,H-42,11,"#ffd98a","center",900);
      txt(c,msg||"對準下爪",W/2+38,H-55,13,msg?"#ffd98a":"rgba(255,247,232,.85)");
    }
  };
};
