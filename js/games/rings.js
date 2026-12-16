/* 今晚逛夜市 — 套圈圈（factory：update / draw / down / up / move） */
"use strict";

/* 4 套圈圈 */
FACTORIES.rings=function(){
  var prizes=[];
  var rows=[{y:150,v:120},{y:215,v:80},{y:285,v:50},{y:360,v:30}];
  rows.forEach(function(row,ri){
    for(var i=0;i<4;i++) prizes.push({x:70+i*94+(ri%2)*22,y:row.y,v:row.v,r:24});
  });
  var rings=5,score=0,charging=false,power=0,aimT=0,flying=null,msg="";
  function hud(){setHud(["圈 "+rings+" 個","分數 "+score]);}
  hud();
  return {
    update:function(dt){
      aimT+=dt;
      if(charging) power=clamp(power+dt*0.85,0,1);
      if(flying){
        flying.t+=dt*1.7;
        if(flying.t>=1){
          var lx=flying.tx,ly=flying.ty,hit=null;
          prizes.forEach(function(p){if(Math.hypot(p.x-lx,p.y-ly)<p.r+8)hit=p;});
          if(hit){score+=hit.v;msg="套中！+"+hit.v;sfx("good");}
          else{msg="沒套中";sfx("bad");}
          flying=null;hud();
          if(rings<=0)finishGame(score);
        }
      }
    },
    down:function(){ if(!flying&&rings>0){charging=true;power=0;} },
    up:function(){
      if(!charging)return;
      charging=false;rings--;
      var aimX=W/2+Math.sin(aimT*1.9)*130;
      var ty=H-96-power*(H-210);
      flying={t:0,fx:W/2,fy:H-70,tx:aimX,ty:ty};
      sfx("pop");hud();
    },
    draw:function(c){
      bg(c,"#173a2e","#1d4d38");
      txt(c,"套圈圈",W/2,36,20,"#ffd98a");
      txt(c,"後排分數高，力道要夠",W/2,64,14,"rgba(255,247,232,.8)");
      prizes.forEach(function(p){
        c.fillStyle="#8a5a33";rr(c,p.x-26,p.y+14,52,12,4);c.fill();
        c.fillStyle="#ffd166";c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();
        c.fillStyle="#e4572e";c.beginPath();c.arc(p.x,p.y-6,9,0,7);c.fill();
        txt(c,p.v,p.x,p.y+9,14,"#7a2d12");
      });
      var aimX=W/2+Math.sin(aimT*1.9)*130;
      if(!flying&&!gameOver){
        c.strokeStyle="rgba(255,217,138,.75)";c.setLineDash([6,7]);c.lineWidth=2.5;
        c.beginPath();c.moveTo(W/2,H-70);c.lineTo(aimX,H-96-power*(H-210));c.stroke();c.setLineDash([]);
        c.strokeStyle="#ff6b6b";c.lineWidth=5;
        c.beginPath();c.ellipse(W/2,H-70,30,11,0,0,7);c.stroke();
      }
      if(flying){
        var t=flying.t;
        var x=flying.fx+(flying.tx-flying.fx)*t;
        var y=flying.fy+(flying.ty-flying.fy)*t-Math.sin(t*Math.PI)*70;
        var s=1-t*0.35;
        c.strokeStyle="#ff6b6b";c.lineWidth=5*s;
        c.beginPath();c.ellipse(x,y,32*s,12*s,0,0,7);c.stroke();
      }
      /* 力道條 */
      c.fillStyle="rgba(0,0,0,.4)";rr(c,36,H-40,W-72,16,8);c.fill();
      c.fillStyle=power>0.82?"#ff6b6b":"#ffd166";
      if(power>0){rr(c,36,H-40,(W-72)*power,16,8);c.fill();}
      txt(c,charging?"放開丟圈！":"按住集氣",W/2,H-58,15,"#ffe9bd");
      if(msg)txt(c,msg,W/2,104,20,"#ffd98a");
    }
  };
};
