/* 今晚逛夜市 — pearls */
"use strict";

/* 5 接珍珠 */
FACTORIES.pearls=function(){
  var shield=false,dropNumber=0,saves=0;
  var time=30,score=0,cupX=W/2,drops=[],spawnT=0,caught=0,msg="",msgT=0;
  function hud(){setHud(["時間 "+Math.ceil(time)+" 秒","分數 "+score,shield?"金珠保護中":"珍珠 "+caught+" 顆"]);}
  hud();
  return {
    update:function(dt){
      time-=dt;msgT-=dt;
      if(time<=0){time=0;hud();finishGame(Math.max(0,score),"共接到 "+caught+" 顆珍珠，擋下 "+saves+" 次冰塊");return;}
      hud();
      spawnT-=dt;
      if(spawnT<=0){
        spawnT=rand(.42,.65)-(30-time)*.004;dropNumber++;
        drops.push({x:rand(30,W-30),y:-16,vy:rand(175,245)+(30-time)*2.8,gold:dropNumber%8===0,ice:dropNumber%8!==0&&Math.random()<.23});
      }
      drops=drops.filter(function(d){
        d.y+=d.vy*dt;
        if(d.y>H-115&&d.y<H-82&&Math.abs(d.x-cupX)<44){
          if(d.gold){shield=true;score+=20;caught++;msg="金珠 +20";sfx("good");}
          else if(d.ice&&shield){shield=false;saves++;msg="擋下冰塊";sfx("good");}
          else if(d.ice){score=Math.max(0,score-15);msg=score===0?"接到冰塊":"冰塊 −15";sfx("bad");}
          else{score+=10;caught++;msg="+10";sfx("pop");}
          msgT=0.7;hud();
          return false;
        }
        return d.y<H+20;
      });
    },
    key:function(key){
      if(key!=="ArrowLeft"&&key!=="ArrowRight")return false;
      cupX=clamp(cupX+(key==="ArrowLeft"?-28:28),48,W-48);return true;
    },
    down:function(p){cupX=clamp(p.x,48,W-48);},
    move:function(p){cupX=clamp(p.x,48,W-48);},
    draw:function(c){
      bg(c,"#204958","#326159","#8e5bb5");
      txt(c,"接珍珠",W/2,34,20,"#ffd98a");
      /* 菜單牌 + 櫃台 */
      c.fillStyle="rgba(255,247,232,.94)";rr(c,W-104,64,84,74,9);c.fill();
      ink(c,2,0.5);rr(c,W-104,64,84,74,9);c.stroke();
      txt(c,"菜單",W-62,82,15,"#8e5bb5","center",900);
      c.fillStyle="#c9b48a";
      for(var mi=0;mi<3;mi++)c.fillRect(W-92,96+mi*14,60,5);
      c.fillStyle=linGrad(c,0,H-34,0,H,[[0,"#8a5a33"],[1,"#57351e"]]);
      c.fillRect(0,H-34,W,34);
      drops.forEach(function(d){
        if(d.ice){
          softShadow(c,d.x+3,d.y+15,12,4,0.25);
          var ig=c.createLinearGradient(d.x-13,d.y-13,d.x+13,d.y+13);
          ig.addColorStop(0,"rgba(230,248,255,.97)");ig.addColorStop(0.55,"rgba(170,220,250,.92)");
          ig.addColorStop(1,"rgba(110,175,225,.95)");
          c.fillStyle=ig;rr(c,d.x-13,d.y-13,26,26,6);c.fill();
          ink(c,1.6,0.4);rr(c,d.x-13,d.y-13,26,26,6);c.stroke();
          c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=1.8;c.lineCap="round";
          c.beginPath();c.moveTo(d.x-8,d.y+6);c.lineTo(d.x-1,d.y-8);c.lineTo(d.x+7,d.y+2);c.stroke();
          txt(c,"冰",d.x,d.y+3,12,"#2e5a7a","center",900);
        }else{
          if(d.gold)glow(c,GLOW_WARM,d.x,d.y,36,.8);
          c.strokeStyle=d.gold?"#ffe097":"#e7c49c";c.lineWidth=2;
          ell(c,d.x,d.y,12,12);c.stroke();
          celBall(c,d.x,d.y,11,d.gold?"#ffbe3a":"#5a3420");
        }
      });
      /* 珍奶杯：杯身 / 茶湯 / 珍珠沉底 / 封膜 / 吸管 */
      var top=H-108;
      softShadow(c,cupX,H-30,52,9,0.4);
      c.fillStyle=linGrad(c,cupX-46,top,cupX+46,H-34,
        [[0,"rgba(255,248,232,.97)"],[0.5,"rgba(255,240,210,.94)"],[1,"rgba(232,208,170,.95)"]]);
      c.beginPath();c.moveTo(cupX-46,top);c.lineTo(cupX+46,top);c.lineTo(cupX+34,H-34);c.lineTo(cupX-34,H-34);c.closePath();c.fill();
      var fill=clamp(caught/28,0,1);
      var fy=H-40-(0.34+fill*0.66)*48;
      c.fillStyle=linGrad(c,cupX,fy,cupX,H-34,[[0,"#eec088"],[0.6,"#d9a05b"],[1,"#b97f3c"]]);
      c.beginPath();
      c.moveTo(cupX-40+fill*5,fy);
      c.quadraticCurveTo(cupX,fy-5,cupX+40-fill*5,fy);
      c.lineTo(cupX+34,H-34);c.lineTo(cupX-34,H-34);c.closePath();c.fill();
      /* 杯底珍珠（接到越多越滿） */
      var pearlN=Math.min(16,4+caught);
      for(var pi2=0;pi2<pearlN;pi2++){
        var px2=cupX-26+(pi2%6)*10.4, py2=H-44-Math.floor(pi2/6)*10;
        celBall(c,px2,py2,5.6,"#3a2418");
      }
      /* 杯身反光 + 描邊 + logo */
      c.fillStyle="rgba(255,255,255,.42)";
      poly(c,[[cupX-36,top+8],[cupX-22,top+8],[cupX-27,H-42],[cupX-34,H-42]]);c.fill();
      ink(c,3,0.55);
      c.beginPath();c.moveTo(cupX-46,top);c.lineTo(cupX+46,top);c.lineTo(cupX+34,H-34);c.lineTo(cupX-34,H-34);c.closePath();c.stroke();
      c.fillStyle="rgba(142,91,181,.9)";ell(c,cupX,top+34,17,17);c.fill();
      txt(c,"珠",cupX,top+35,17,"#fff3d6","center",900);
      /* 封膜 + 粗吸管 */
      c.fillStyle="#fff7e8";ell(c,cupX,top,47,11);c.fill();
      ink(c,2.2,0.5);ell(c,cupX,top,47,11);c.stroke();
      c.strokeStyle="rgba(142,91,181,.65)";c.lineWidth=1.8;
      ell(c,cupX,top,36,7.5);c.stroke();
      c.save();c.translate(cupX+17,top-2);c.rotate(0.3);
      c.fillStyle="#e04a6b";rr(c,-6,-52,12,58,5);c.fill();
      ink(c,1.8,0.45);rr(c,-6,-52,12,58,5);c.stroke();
      c.fillStyle="rgba(255,255,255,.8)";
      for(var sj2=0;sj2<3;sj2++)c.fillRect(-6,-44+sj2*15,12,5);
      c.restore();
      if(shield){
        c.strokeStyle="#ffda72";c.lineWidth=3;ell(c,cupX,top,51,15);c.stroke();
        sparkle(c,cupX-40,top-10,8,1);
      }
      if(msgT>0){
        c.strokeStyle="rgba(255,217,138,"+(msgT).toFixed(2)+")";c.lineWidth=3;
        ell(c,cupX,top-4,52+(0.7-msgT)*36,13+(0.7-msgT)*9);c.stroke();
      }
      if(msgT>0)txt(c,msg,clamp(cupX,60,W-60),top-52,19,msg.indexOf("冰")>=0?"#a8dcff":"#ffd98a");
    }
  };
};
