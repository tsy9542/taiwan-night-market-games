/* 今晚逛夜市 — 射氣球（factory：update / draw / down / up / move） */
"use strict";

/* 3 射氣球 */
FACTORIES.balloon=function(){
  var COLORS=["#ff6b6b","#ffd166","#6bcb77","#4d96ff","#c94f7c","#ff9d5c"];
  var balloons=[],darts=10,score=0,pops=[];
  function spawn(b){
    b.r=rand(19,34);
    b.x=rand(44,W-44);b.y=rand(80,H-110);
    b.vx=rand(-46,46)||30;b.vy=rand(-30,30);
    b.color=COLORS[Math.floor(Math.random()*COLORS.length)];
    b.v=b.r<23?50:(b.r<29?30:20);
  }
  for(var i=0;i<8;i++){var b={};spawn(b);balloons.push(b);}
  function hud(){setHud(["鏢 "+darts+" 支","分數 "+score]);}
  hud();
  return {
    update:function(dt){
      balloons.forEach(function(b){
        b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.x<b.r+6||b.x>W-b.r-6)b.vx*=-1;
        if(b.y<b.r+36||b.y>H-70)b.vy*=-1;
        b.x=clamp(b.x,b.r+6,W-b.r-6);b.y=clamp(b.y,b.r+36,H-70);
      });
      pops=pops.filter(function(p){p.t+=dt;return p.t<0.45;});
    },
    down:function(p){
      if(darts<=0)return;
      darts--;
      var hit=null;
      balloons.forEach(function(b){ if(Math.hypot(b.x-p.x,b.y-p.y)<=b.r) hit=b; });
      if(hit){
        score+=hit.v;sfx("pop");
        pops.push({x:hit.x,y:hit.y,color:hit.color,t:0,v:hit.v});
        spawn(hit);
      }else sfx("bad");
      hud();
      if(darts<=0) finishGame(score);
    },
    draw:function(c){
      bg(c,"#3a1d4d","#5c2440","#c94f7c");
      /* 氣球牆背板 + 掛釘 + 獎品架 */
      c.fillStyle=linGrad(c,0,58,0,H-64,[[0,"rgba(74,36,80,.88)"],[1,"rgba(46,20,58,.92)"]]);
      rr(c,14,58,W-28,H-122,16);c.fill();
      ink(c,2.4,0.5);rr(c,14,58,W-28,H-122,16);c.stroke();
      c.strokeStyle="rgba(255,217,138,.4)";c.lineWidth=1.6;
      rr(c,22,66,W-44,H-138,12);c.stroke();
      c.fillStyle="rgba(255,217,138,.35)";
      for(var y=88;y<H-84;y+=46)for(var x=40;x<W-20;x+=46){c.beginPath();c.arc(x,y,2.6,0,7);c.fill();}
      txt(c,"射氣球",W/2,36,21,"#ffd98a");
      c.fillStyle=linGrad(c,0,H-64,0,H-30,[[0,"#a06a3a"],[1,"#6e4423"]]);
      rr(c,14,H-64,W-28,34,8);c.fill();
      ink(c,2,0.5);rr(c,14,H-64,W-28,34,8);c.stroke();
      plushBall(c,58,H-50,15,"#c98a5b");plushBall(c,116,H-50,13,"#f2c6d8");
      plushBall(c,304,H-50,13,"#a8c8ec");plushBall(c,362,H-50,15,"#ffd166");
      txt(c,"獎品",W/2,H-46,15,"#ffe9bd","center",900);
      balloons.forEach(function(b){
        var sway=Math.sin(performance.now()/620+b.x)*2.4;
        softShadow(c,b.x+6,b.y+b.r+8,b.r*0.7,5,0.3);
        var bgd=c.createRadialGradient(b.x-b.r*0.34+sway,b.y-b.r*0.42,b.r*0.16,b.x+sway,b.y,b.r*1.12);
        bgd.addColorStop(0,shade(b.color,0.58));bgd.addColorStop(0.55,b.color);
        bgd.addColorStop(1,shade(b.color,-0.38));
        c.fillStyle=bgd;
        c.beginPath();c.ellipse(b.x+sway,b.y,b.r*0.86,b.r,0,0,7);c.fill();
        ink(c,1.8,0.45);
        c.beginPath();c.ellipse(b.x+sway,b.y,b.r*0.86,b.r,0,0,7);c.stroke();
        c.fillStyle="rgba(255,255,255,.8)";
        c.beginPath();c.ellipse(b.x-b.r*0.32+sway,b.y-b.r*0.4,b.r*0.2,b.r*0.32,-0.5,0,7);c.fill();
        c.strokeStyle="rgba(255,217,138,.55)";c.lineWidth=2.2;c.lineCap="round";
        c.beginPath();c.ellipse(b.x+sway,b.y,b.r*0.8,b.r*0.94,0,Math.PI*0.12,Math.PI*0.5);c.stroke();
        /* 綁結 + 繩 + 分數牌 */
        c.fillStyle=shade(b.color,-0.3);
        poly(c,[[b.x+sway-5,b.y+b.r-1],[b.x+sway+5,b.y+b.r-1],[b.x+sway,b.y+b.r+8]]);c.fill();
        c.strokeStyle="rgba(255,243,214,.75)";c.lineWidth=1.6;
        c.beginPath();c.moveTo(b.x+sway,b.y+b.r+7);
        c.quadraticCurveTo(b.x+sway+8,b.y+b.r+18,b.x+sway-2,b.y+b.r+28);c.stroke();
        c.fillStyle="rgba(255,247,232,.95)";ell(c,b.x+sway,b.y+2,15,12);c.fill();
        ink(c,1.3,0.4);ell(c,b.x+sway,b.y+2,15,12);c.stroke();
        txt(c,b.v,b.x+sway,b.y+3,14,shade(b.color,-0.4),"center",900);
      });
      pops.forEach(function(p){
        c.strokeStyle=p.color;c.lineWidth=3;
        for(var i=0;i<8;i++){
          var a=i/8*Math.PI*2,r=10+p.t*70;
          c.beginPath();c.moveTo(p.x+Math.cos(a)*r*0.5,p.y+Math.sin(a)*r*0.5);
          c.lineTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);c.stroke();
        }
        txt(c,"+"+p.v,p.x,p.y-34-p.t*30,20,"#ffd98a");
      });
    }
  };
};
