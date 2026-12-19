/* 今晚逛夜市 — pinball */
"use strict";

/* 8 彈珠台 */
FACTORIES.pinball=function(){
  var pegs=[];
  for(var row=0;row<6;row++)
    for(var i=0;i<6;i++)
      pegs.push({x:52+i*56+(row%2)*26,y:150+row*46,r:7});
  var slots=[10,50,100,20,80,30];
  var lit=Math.floor(rand(0,6));
  var balls=5,score=0,charging=false,power=0,ball=null,msg="";
  function hud(){setHud(["彈珠 "+balls+" 顆","總分 "+score]);}
  hud();
  function bounce(dt){
    ball.age+=dt;
    ball.trail.push({x:ball.x,y:ball.y});
    if(ball.trail.length>12)ball.trail.shift();
    /* 長時間卡在釘子上時，輕推一把。 */
    if(ball.age>3&&Math.abs(ball.vx)+Math.abs(ball.vy)<22){
      ball.vx=ball.x<W/2?110:-110;ball.vy=-80;
    }
    ball.vy+=620*dt;
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    if(ball.x<26){ball.x=26;ball.vx=Math.abs(ball.vx)*0.82;}
    if(ball.x>W-26){ball.x=W-26;ball.vx=-Math.abs(ball.vx)*0.82;}
    if(ball.y<40){ball.y=40;ball.vy=Math.abs(ball.vy)*0.6;}
    pegs.forEach(function(p){
      var dx=ball.x-p.x,dy=ball.y-p.y,d=Math.hypot(dx,dy);
      if(d<p.r+11&&d>0){
        var nx=dx/d,ny=dy/d;
        ball.x=p.x+nx*(p.r+11);ball.y=p.y+ny*(p.r+11);
        var dot=ball.vx*nx+ball.vy*ny;
        if(dot>=0)return;
        ball.vx=(ball.vx-2*dot*nx)*0.78+rand(-9,9);
        ball.vy=(ball.vy-2*dot*ny)*0.78;
        p.flash=1;
        if(dot<-40)tone(690+p.y,.05,"sine",.04);
      }
    });
    if(ball.y>H-64){
      var idx=clamp(Math.floor((ball.x-26)/((W-52)/6)),0,5);
      var points=slots[idx]*(idx===lit?2:1);
      score+=points;msg=(idx===lit?"雙倍！":"落袋 ")+"+"+points;
      lit=(lit+Math.floor(rand(1,6)))%6;sfx("good");
      ball=null;hud();
      if(balls<=0)finishGame(score);
    }
  }
  return {
    update:function(dt){
      if(charging)power=clamp(power+dt*.9,0,1);
      /* 低幀率也要抓得到高速彈珠和釘子的碰撞。 */
      var steps=Math.max(1,Math.ceil(dt*120));
      for(var i=0;ball&&i<steps;i++)bounce(dt/steps);
    },
    down:function(){ if(!ball&&balls>0){charging=true;power=0;} },
    cancel:function(){charging=false;power=0;},
    up:function(){
      if(!charging)return;
      charging=false;balls--;
      ball={age:0,x:W-38,y:H-90,vx:-55-power*140,vy:-(380+power*560),trail:[]};
      msg="";sfx("pop");hud();
    },
    draw:function(c){
      bg(c,"#2e1d3a","#4d2440","#b03a3a");
      txt(c,"彈珠台",W/2,36,21,"#ffd98a");
      /* 木框 + 台面 */
      c.fillStyle=linGrad(c,10,58,W-10,H-10,[[0,"#a06a3a"],[0.5,"#7a4e28"],[1,"#57351e"]]);
      rr(c,10,58,W-20,H-68,16);c.fill();
      ink(c,3,0.55);rr(c,10,58,W-20,H-68,16);c.stroke();
      c.strokeStyle="rgba(90,52,20,.6)";c.lineWidth=2;
      for(var gi3=0;gi3<5;gi3++){
        c.beginPath();c.arc(24,110+gi3*86,9,Math.PI*0.4,Math.PI*1.5);c.stroke();
        c.beginPath();c.arc(W-24,140+gi3*86,9,Math.PI*1.5,Math.PI*0.6,true);c.stroke();
      }
      c.fillStyle=linGrad(c,0,72,0,H-70,[[0,"#7a3a4d"],[0.6,"#5c2a42"],[1,"#42203a"]]);
      rr(c,26,72,W-52,H-142,12);c.fill();
      ink(c,2,0.45);rr(c,26,72,W-52,H-142,12);c.stroke();
      glow(c,GLOW_WARM,W/2,240,190,0.3);
      /* 釘子：金屬 cel + 撞擊閃光 */
      pegs.forEach(function(p){
        softShadow(c,p.x+2,p.y+6,8,3.4,0.35);
        if(p.flash>0){
          glow(c,GLOW_WARM,p.x,p.y,26*p.flash+8,0.85*p.flash);
          p.flash=Math.max(0,p.flash-0.045);
        }
        celBall(c,p.x,p.y,p.r,p.flash>0.4?"#ffe08a":"#d9b878");
      });
      /* 分數格 */
      var slotCols=["#8a5a8b","#3d8b5f","#e04a4a","#2e86ab","#d98a2b","#6b7a2e"];
      for(var i=0;i<6;i++){
        var x=26+i*((W-52)/6), sw=(W-52)/6;
        c.fillStyle=linGrad(c,x,H-70,x,H-10,[[0,shade(slotCols[i],0.18)],[1,shade(slotCols[i],-0.32)]]);
        c.fillRect(x,H-70,sw,60);
        ink(c,2,0.5);c.strokeRect(x,H-70,sw,60);
        if(i===lit){
          c.fillStyle="#ffda81";rr(c,x+2,H-69,sw-4,58,5);c.fill();
        }
        txt(c,slots[i],x+sw/2,H-45,20,i===lit?"#622f21":"#fff7e8","center",900);
        txt(c,i===lit?"× 2":"分",x+sw/2,H-24,14,i===lit?"#622f21":"rgba(255,243,214,.85)","center",800);
      }
      /* 拉桿通道 + 彈簧 */
      c.strokeStyle="rgba(255,217,138,.55)";c.lineWidth=2.4;
      c.beginPath();c.moveTo(W-58,120);c.lineTo(W-58,H-78);c.stroke();
      c.strokeStyle="#cfd6e4";c.lineWidth=3;c.lineCap="round";
      for(var spi=0;spi<5;spi++){
        c.beginPath();c.moveTo(W-48,H-84-spi*7);c.lineTo(W-28,H-88-spi*7);c.stroke();
      }
      celBall(c,W-38,H-64,10,"#e04a4a");
      if(ball){
        ball.trail.forEach(function(tp,ti){
          c.fillStyle="rgba(220,232,248,"+(ti/ball.trail.length*0.32).toFixed(2)+")";
          c.beginPath();c.arc(tp.x,tp.y,4+ti*0.55,0,7);c.fill();
        });
        softShadow(c,ball.x+3,ball.y+11,10,4,0.35);
        celBall(c,ball.x,ball.y,11,"#c9d2e0");
      }else if(!gameOver){
        celBall(c,W-38,H-90,11,"#c9d2e0");
        /* 蓄力條 */
        c.fillStyle="rgba(0,0,0,.45)";rr(c,36,84,W-120,15,7);c.fill();ink(c,1.6,0.45);rr(c,36,84,W-120,15,7);c.stroke();
        if(power>0){c.fillStyle=power>0.85?"#ff6b6b":"#ffd166";rr(c,36,84,(W-120)*power,15,7);c.fill();}
        txt(c,charging?"放開發射！":"按住蓄力",W/2-22,118,15,"#ffe9bd");
      }
      if(msg)txt(c,msg,W/2+83,36,16,"#ffd98a");
    }
  };
};
