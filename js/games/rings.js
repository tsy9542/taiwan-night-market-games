/* 今晚逛夜市 — rings */
"use strict";

/* 4 套圈圈 */
FACTORIES.rings=function(){
  var prizes=[];
  var rows=[{y:150,v:120},{y:215,v:80},{y:285,v:50},{y:360,v:30}];
  rows.forEach(function(row,ri){
    for(var i=0;i<4;i++) prizes.push({x:70+i*94+(ri%2)*22,y:row.y,v:row.v,r:24});
  });
  var chargeDir=1;
  var rings=5,score=0,charging=false,power=0,aimT=0,flying=null,msg="";
  function hud(){setHud(["圈 "+rings+" 個","分數 "+score]);}
  hud();
  return {
    update:function(dt){
      aimT+=dt;
      if(charging){
        power=clamp(power+chargeDir*dt*.7,0,1);
        if(power===1||power===0)chargeDir*=-1;
      }
      if(flying){
        flying.t+=dt*1.7;
        if(flying.t>=1){
          var lx=flying.tx,ly=flying.ty,hit=null;
          prizes.forEach(function(p){if(!p.taken&&Math.hypot(p.x-lx,p.y-ly)<p.r+8)hit=p;});
          if(hit){hit.taken=true;score+=hit.v;msg="套中！+"+hit.v;sfx("good");}
          else{msg="沒套中";sfx("bad");}
          flying=null;power=0;hud();
          if(rings<=0)finishGame(score);
        }
      }
    },
    down:function(){ if(!flying&&rings>0){charging=true;power=0;chargeDir=1;msg="";} },
    cancel:function(){charging=false;power=0;},
    up:function(){
      if(!charging)return;
      charging=false;rings--;
      var aimX=W/2+Math.sin(aimT*1.62)*147;
      var ty=H-96-power*(H-210);
      flying={t:0,fx:W/2,fy:H-70,tx:aimX,ty:ty};
      sfx("pop");hud();
    },
    draw:function(c){
      bg(c,"#173a2e","#1d4d38","#3d8b5f");
      txt(c,"套圈圈",W/2,36,20,"#ffd98a");
      txt(c,"後排分數高，力道要夠",W/2,64,14,"rgba(255,247,232,.8)");
      /* 地面墊 + 透視標線 */
      c.fillStyle=linGrad(c,0,118,0,452,[[0,"rgba(24,70,50,.85)"],[1,"rgba(16,48,36,.95)"]]);
      poly(c,[[64,118],[W-64,118],[W-14,452],[14,452]]);c.fill();
      ink(c,2.2,0.5);poly(c,[[64,118],[W-64,118],[W-14,452],[14,452]]);c.stroke();
      c.strokeStyle="rgba(255,243,214,.4)";c.lineWidth=2;c.setLineDash([8,8]);
      [168,238,318,404].forEach(function(ly){
        c.beginPath();c.moveTo(30,ly);c.lineTo(W-30,ly);c.stroke();
      });
      c.setLineDash([]);
      var prizeCols=["#e04a4a","#2e86ab","#f2c14e","#6bcb77","#c94f7c","#ff9d5c"];
      var prizeNames=["酒","禮","娃","車","茶","糖"];
      prizes.forEach(function(p,i){
        if(p.taken){txt(c,"已套中",p.x,p.y,13,"#b0c9b2");return;}
        /* 木台座 */
        c.fillStyle=linGrad(c,p.x-28,p.y+12,p.x+28,p.y+28,[[0,"#a06a3a"],[1,"#6e4423"]]);
        rr(c,p.x-28,p.y+13,56,14,4);c.fill();
        ink(c,1.6,0.5);rr(c,p.x-28,p.y+13,56,14,4);c.stroke();
        drawPrizeItem(c,p.x,p.y-9,19,i%4,prizeCols[i%6],prizeNames[i%6]);
        c.fillStyle="rgba(255,247,232,.95)";rr(c,p.x-17,p.y+26,34,16,5);c.fill();
        ink(c,1.2,0.4);rr(c,p.x-17,p.y+26,34,16,5);c.stroke();
        txt(c,p.v,p.x,p.y+34.5,12.5,"#7a2d12","center",900);
      });
      /* 待丟圈圈堆 */
      ["#ff6b6b","#ffd166","#4d96ff"].forEach(function(rc,ri){
        c.strokeStyle=rc;c.lineWidth=5;
        c.beginPath();c.ellipse(52,H-86-ri*9,27,10,0,0,7);c.stroke();
        c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=1.8;
        c.beginPath();c.ellipse(52,H-86-ri*9,27,10,0,Math.PI*1.1,Math.PI*1.55);c.stroke();
      });
      var aimX=W/2+Math.sin(aimT*1.62)*147;
      if(!flying&&!gameOver){
        c.strokeStyle="rgba(255,217,138,.75)";c.setLineDash([6,7]);c.lineWidth=2.5;
        c.beginPath();c.moveTo(W/2,H-70);c.lineTo(aimX,H-96-power*(H-210));c.stroke();c.setLineDash([]);
        var ty=H-96-power*(H-210);
        var onTarget=prizes.some(function(p){return !p.taken&&Math.hypot(p.x-aimX,p.y-ty)<p.r+8;});
        c.strokeStyle=onTarget?"#79ffc0":"#fff6dd";c.lineWidth=3;
        ell(c,aimX,ty,27,15);c.stroke();
        if(onTarget)txt(c,"放！",aimX,ty-34,16,"#a2ffd7");
        c.strokeStyle="#ff6b6b";c.lineWidth=5;
        c.beginPath();c.ellipse(W/2,H-70,30,11,0,0,7);c.stroke();
      }
      if(flying){
        var t=flying.t;
        var x=flying.fx+(flying.tx-flying.fx)*t;
        var y=flying.fy+(flying.ty-flying.fy)*t-Math.sin(t*Math.PI)*70;
        var s=1-t*0.35;
        softShadow(c,flying.tx,flying.ty+16,30*s,6,0.3);
        c.strokeStyle="rgba(58,36,24,.55)";c.lineWidth=7.5*s;
        c.beginPath();c.ellipse(x,y,32*s,12*s,0,0,7);c.stroke();
        c.strokeStyle="#ff6b6b";c.lineWidth=5*s;
        c.beginPath();c.ellipse(x,y,32*s,12*s,0,0,7);c.stroke();
      }
      /* 力道條 */
      c.fillStyle="rgba(0,0,0,.4)";rr(c,36,H-40,W-72,16,8);c.fill();
      c.fillStyle=power>0.82?"#ff6b6b":"#ffd166";
      if(power>0){rr(c,36,H-40,(W-72)*power,16,8);c.fill();}
      txt(c,charging?"放開丟圈！":"按住集氣",W/2,H-58,15,"#ffe9bd");
      if(msg)txt(c,msg,W/2,90,20,"#ffd98a");
    }
  };
};
