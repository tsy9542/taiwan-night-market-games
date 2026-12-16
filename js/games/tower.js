/* 今晚逛夜市 — tower */
"use strict";

/* 1 疊雞排塔 */
FACTORIES.tower=function(){
  var layers=[{x:W/2-95,w:190}], cur={x:20,w:190,dir:1}, speed=150, falling=null, camY=0;
  var BH=34, baseY=H-70;
  function topY(i){return baseY-(i+1)*BH;}
  setHud(["層數 0"]);
  return {
    update:function(dt){
      cur.x+=cur.dir*speed*dt;
      if(cur.x<6){cur.x=6;cur.dir=1;}
      if(cur.x+cur.w>W-6){cur.x=W-6-cur.w;cur.dir=-1;}
      if(falling){falling.y+=520*dt;falling.rot+=dt*2.4;if(falling.y>H+60)falling=null;}
      var targetY=Math.max(0,(layers.length-9)*BH);
      camY+=(targetY-camY)*Math.min(1,dt*6);
    },
    down:function(){
      var prev=layers[layers.length-1];
      var left=Math.max(cur.x,prev.x), right=Math.min(cur.x+cur.w,prev.x+prev.w);
      var overlap=right-left;
      if(overlap<=4){
        falling={x:cur.x,y:topY(layers.length)+camY,w:cur.w,rot:0};
        sfx("bad");
        finishGame(layers.length-1);
        return;
      }
      if(cur.x<prev.x) falling={x:cur.x,y:topY(layers.length)+camY,w:prev.x-cur.x,rot:0};
      else if(cur.x+cur.w>prev.x+prev.w) falling={x:prev.x+prev.w,y:topY(layers.length)+camY,w:cur.x+cur.w-(prev.x+prev.w),rot:0};
      layers.push({x:left,w:overlap});
      var n=layers.length-1;
      sfx(Math.abs(cur.x-prev.x)<7?"good":"pop");
      setHud(["層數 "+n, Math.abs(cur.x-prev.x)<7?"完美對準！":""]);
      speed=150+n*16;
      cur={x:cur.dir>0?6:W-6-overlap,w:overlap,dir:cur.dir};
    },
    draw:function(c){
      bg(c,"#241a52","#3a2050","#e4572e");
      glow(c,GLOW_COOL,318,62,54,0.65);
      c.fillStyle="#fff3c4";c.beginPath();c.arc(318,62,23,0,7);c.fill();
      c.fillStyle="rgba(230,205,150,.75)";
      c.beginPath();c.arc(310,54,5,0,7);c.fill();
      c.beginPath();c.arc(326,70,3.6,0,7);c.fill();
      txt(c,"疊雞排塔",W/2,40,21,"#ffd98a");
      /* 攤台：木紋台面 + 老闆 + 布簾橫幅 */
      var cy=baseY+camY;
      c.fillStyle=linGrad(c,0,cy,0,H,[[0,"#9a683c"],[0.25,"#7a4e28"],[1,"#4e3018"]]);
      c.fillRect(0,cy,W,H-cy);
      c.strokeStyle="rgba(46,26,12,.5)";c.lineWidth=2;
      for(var wi=1;wi<7;wi++){c.beginPath();c.moveTo(W*wi/7,cy+4);c.lineTo(W*wi/7,H);c.stroke();}
      if(!drawVendorArt(c,"tower",56,cy+46,122))
        drawPerson(c,54,cy+24,23,VENDORS.tower);
      c.fillStyle=linGrad(c,0,cy,0,cy+44,[[0,"#f0703f"],[1,"#c24a24"]]);
      c.fillRect(0,cy,W,44);
      c.fillStyle="#b03a1a";
      for(var si2=0;si2<12;si2++){c.beginPath();c.ellipse((si2+0.5)*W/12,cy+44,W/24,7,0,0,Math.PI);c.fill();}
      txt(c,"香酥現炸・雞排攤",W/2+18,cy+23,19,"#fff3d6","center",900);
      /* 盤子 + 塔身陰影 + 蒸氣 */
      softShadow(c,W/2,cy+6,120,12,0.4);
      c.fillStyle="#f4f6f8";ell(c,W/2,cy+3,118,13);c.fill();
      ink(c,2,0.4);ell(c,W/2,cy+3,118,13);c.stroke();
      c.fillStyle="#dfe6f2";ell(c,W/2,cy+1,96,9);c.fill();
      layers.forEach(function(L,i){
        softShadow(c,L.x+L.w/2,topY(i)+camY+BH-2,L.w*0.46,5,0.3);
        chicken(c,L.x,topY(i)+camY,L.w,BH-3);
      });
      var topL=layers[layers.length-1];
      drawSteam(c,topL.x+topL.w/2,topY(layers.length-1)+camY-4,7,performance.now(),0.3,3);
      if(!gameOver){
        /* 落點輔助虛線 + 影子 */
        c.strokeStyle="rgba(255,217,138,.55)";c.setLineDash([5,7]);c.lineWidth=2;
        c.beginPath();c.moveTo(cur.x+3,topY(layers.length)+camY+BH);
        c.lineTo(cur.x+3,topY(layers.length-1)+camY);c.stroke();
        c.beginPath();c.moveTo(cur.x+cur.w-3,topY(layers.length)+camY+BH);
        c.lineTo(cur.x+cur.w-3,topY(layers.length-1)+camY);c.stroke();
        c.setLineDash([]);
        softShadow(c,cur.x+cur.w/2,topY(layers.length-1)+camY+3,cur.w*0.44,5,0.35);
        chicken(c,cur.x,topY(layers.length)+camY,cur.w,BH-3);
      }
      if(falling){
        c.save();c.translate(falling.x+falling.w/2,falling.y+15);c.rotate(falling.rot);
        chicken(c,-falling.w/2,-15,falling.w,BH-3);c.restore();
      }
    }
  };
};
