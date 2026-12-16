/* 今晚逛夜市 — 疊雞排塔（factory：update / draw / down / up / move） */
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
      bg(c,"#241a52","#3a2050");
      c.fillStyle="#ffd98a";c.beginPath();c.arc(362,58,24,0,7);c.fill();
      c.fillStyle="#191238";c.fillRect(0,baseY+camY,W,H-baseY);
      txt(c,"雞排攤",W/2,baseY+34+camY,17,"#ffd98a");
      layers.forEach(function(L,i){ chicken(c,L.x,topY(i)+camY,L.w,BH-3); });
      if(!gameOver) chicken(c,cur.x,topY(layers.length)+camY,cur.w,BH-3);
      if(falling){
        c.save();c.translate(falling.x+falling.w/2,falling.y+15);c.rotate(falling.rot);
        chicken(c,-falling.w/2,-15,falling.w,BH-3);c.restore();
      }
    }
  };
};
