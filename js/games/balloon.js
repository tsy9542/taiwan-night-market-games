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
      bg(c,"#3a1d4d","#5c2440");
      c.fillStyle="rgba(255,217,138,.14)";
      for(var y=60;y<H-40;y+=54)for(var x=30;x<W;x+=54){c.beginPath();c.arc(x,y,3,0,7);c.fill();}
      txt(c,"射氣球",W/2,34,20,"#ffd98a");
      balloons.forEach(function(b){
        c.fillStyle=b.color;
        c.beginPath();c.ellipse(b.x,b.y,b.r*0.86,b.r,0,0,7);c.fill();
        c.fillStyle="rgba(255,255,255,.45)";
        c.beginPath();c.ellipse(b.x-b.r*0.3,b.y-b.r*0.35,b.r*0.22,b.r*0.34,-0.5,0,7);c.fill();
        txt(c,b.v,b.x,b.y+2,15,"#fff");
        c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=1.5;
        c.beginPath();c.moveTo(b.x,b.y+b.r);c.quadraticCurveTo(b.x+6,b.y+b.r+14,b.x,b.y+b.r+26);c.stroke();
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
