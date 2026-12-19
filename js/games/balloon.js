/* 今晚逛夜市 — balloon */
"use strict";

/* 3 射氣球 */
FACTORIES.balloon=function(){
  var COLORS=["#ff6b6b","#ffd166","#6bcb77","#4d96ff","#c94f7c","#ff9d5c"];
  var balloons=[],darts=10,score=0,pops=[],streak=0,peak=0,marked=Math.floor(rand(0,8)),clock=0;
  function spawn(b){
    b.r=rand(21,34);
    /* 每顆保有自己的活動範圍，手指不必猜重疊時會射中哪一顆。 */
    b.cx=77+((b.i%3)*132)+(b.i>=6?64:0);b.cy=130+Math.floor(b.i/3)*129;
    b.x=b.cx;b.y=b.cy;b.phase=rand(0,6.28);
    b.rate=rand(1.4,2.2);
    b.color=COLORS[Math.floor(Math.random()*COLORS.length)];
    b.v=b.r<25?50:(b.r<29?30:20);
  }
  for(var i=0;i<8;i++){var b={i:i};spawn(b);balloons.push(b);}
  function hud(){setHud(["鏢 "+darts+" 支","分數 "+score,"連擊 "+streak]);}
  hud();
  return {
    update:function(dt){
      clock+=dt*(1+(10-darts)*.08);
      balloons.forEach(function(b){
        b.x=b.cx+24*Math.sin(clock*b.rate+b.phase);
        b.y=b.cy+22*Math.cos(clock*b.rate*.7+b.phase);
      });
      pops=pops.filter(function(p){p.t+=dt;return p.t<0.45;});
    },
    down:function(p){
      if(darts<=0)return;
      darts--;
      var hit=null;
      balloons.forEach(function(b){ if(Math.hypot(b.x-p.x,b.y-p.y)<=b.r+4) hit=b; });
      if(hit){
        streak++;peak=Math.max(peak,streak);
        var total=hit.v+(hit.i===marked?30:0)+Math.min(4,streak-1)*5;
        score+=total;sfx(hit.i===marked?"good":"pop");
        pops.push({x:hit.x,y:hit.y,color:hit.color,t:0,v:total});
        spawn(hit);
      }else{streak=0;sfx("bad");}
      marked=(marked+Math.floor(rand(1,8)))%8;
      hud();
      if(darts<=0) finishGame(score,"最長連擊 "+peak+" 鏢");
    },
    draw:function(c){
      bg(c,"#263e54","#543746","#c94f7c");
      /* 氣球牆背板 + 掛釘 + 獎品架 */
      c.fillStyle=linGrad(c,0,58,0,H-64,[[0,"rgba(45,68,78,.88)"],[1,"rgba(21,46,57,.92)"]]);
      rr(c,14,58,W-28,H-122,16);c.fill();
      ink(c,2.4,0.5);rr(c,14,58,W-28,H-122,16);c.stroke();
      c.strokeStyle="rgba(255,217,138,.4)";c.lineWidth=1.6;
      rr(c,22,66,W-44,H-138,12);c.stroke();
      c.fillStyle="rgba(255,217,138,.35)";
      for(var y=88;y<H-84;y+=46)for(var x=40;x<W-20;x+=46){c.beginPath();c.arc(x,y,2.6,0,7);c.fill();}
      txt(c,"金環 +30",W/2,36,20,"#ffd98a");
      c.fillStyle=linGrad(c,0,H-64,0,H-30,[[0,"#a06a3a"],[1,"#6e4423"]]);
      rr(c,14,H-64,W-28,34,8);c.fill();
      ink(c,2,0.5);rr(c,14,H-64,W-28,34,8);c.stroke();
      plushBall(c,58,H-50,15,"#c98a5b");plushBall(c,116,H-50,13,"#f2c6d8");
      plushBall(c,304,H-50,13,"#a8c8ec");plushBall(c,362,H-50,15,"#ffd166");
      txt(c,"連擊每次 +5",W/2,H-46,15,"#ffe9bd","center",900);
      balloons.forEach(function(b){
        var sway=0;
        if(b.i===marked){
          glow(c,GLOW_WARM,b.x,b.y,b.r*2.1,.87);
          c.strokeStyle="#ffda73";c.lineWidth=3;
          ell(c,b.x,b.y,b.r+6,b.r+7);c.stroke();
          sparkle(c,b.x+b.r*.92,b.y-b.r*.84,7,1);
        }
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
