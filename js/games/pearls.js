/* 今晚逛夜市 — 接珍珠（factory：update / draw / down / up / move） */
"use strict";

/* 5 接珍珠 */
FACTORIES.pearls=function(){
  var time=30,score=0,cupX=W/2,drops=[],spawnT=0,caught=0,msg="",msgT=0;
  function hud(){setHud(["時間 "+Math.ceil(time)+" 秒","分數 "+score,"珍珠 "+caught+" 顆"]);}
  hud();
  return {
    update:function(dt){
      time-=dt;msgT-=dt;
      if(time<=0){time=0;hud();finishGame(Math.max(0,score),"共接到 "+caught+" 顆珍珠");return;}
      hud();
      spawnT-=dt;
      if(spawnT<=0){
        spawnT=rand(0.34,0.62);
        drops.push({x:rand(30,W-30),y:-16,vy:rand(190,300),ice:Math.random()<0.24});
      }
      drops=drops.filter(function(d){
        d.y+=d.vy*dt;
        if(d.y>H-96&&d.y<H-52&&Math.abs(d.x-cupX)<44){
          if(d.ice){score-=15;msg="冰塊 −15";sfx("bad");}
          else{score+=10;caught++;msg="+10";sfx("pop");}
          msgT=0.7;hud();
          return false;
        }
        return d.y<H+20;
      });
    },
    down:function(p){cupX=clamp(p.x,48,W-48);},
    move:function(p){cupX=clamp(p.x,48,W-48);},
    draw:function(c){
      bg(c,"#2e1d52","#452a63");
      txt(c,"接珍珠",W/2,34,20,"#ffd98a");
      drops.forEach(function(d){
        if(d.ice){
          c.fillStyle="rgba(190,230,255,.9)";rr(c,d.x-13,d.y-13,26,26,6);c.fill();
          txt(c,"冰",d.x,d.y+1,13,"#2e5a7a");
        }else{
          c.fillStyle="#2b1a12";c.beginPath();c.arc(d.x,d.y,12,0,7);c.fill();
          c.fillStyle="rgba(255,255,255,.5)";c.beginPath();c.arc(d.x-4,d.y-4,3.5,0,7);c.fill();
        }
      });
      /* 杯子 */
      var top=H-96;
      c.fillStyle="rgba(255,240,210,.92)";
      c.beginPath();c.moveTo(cupX-46,top);c.lineTo(cupX+46,top);c.lineTo(cupX+34,H-34);c.lineTo(cupX-34,H-34);c.closePath();c.fill();
      var fill=clamp(caught/28,0,1);
      c.fillStyle="#d9a05b";
      var fy=H-38-fill*44;
      c.beginPath();c.moveTo(cupX-38+fill*4,fy);c.lineTo(cupX+38-fill*4,fy);c.lineTo(cupX+34,H-34);c.lineTo(cupX-34,H-34);c.closePath();c.fill();
      c.strokeStyle="#8a5a33";c.lineWidth=3;
      c.beginPath();c.moveTo(cupX-46,top);c.lineTo(cupX+46,top);c.lineTo(cupX+34,H-34);c.lineTo(cupX-34,H-34);c.closePath();c.stroke();
      c.strokeStyle="#ff6b6b";c.lineWidth=7;
      c.beginPath();c.moveTo(cupX+16,top-34);c.lineTo(cupX+4,top+8);c.stroke();
      if(msgT>0)txt(c,msg,cupX,top-52,19,msg.indexOf("冰")>=0?"#a8dcff":"#ffd98a");
    }
  };
};
