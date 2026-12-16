/* 今晚逛夜市 — 彈珠台（factory：update / draw / down / up / move） */
"use strict";

/* 8 彈珠台 */
FACTORIES.pinball=function(){
  var pegs=[];
  for(var row=0;row<6;row++)
    for(var i=0;i<6;i++)
      pegs.push({x:52+i*56+(row%2)*26,y:150+row*46,r:7});
  var slots=[10,50,100,20,80,30];
  var balls=5,score=0,charging=false,power=0,ball=null,msg="";
  function hud(){setHud(["彈珠 "+balls+" 顆","總分 "+score]);}
  hud();
  return {
    update:function(dt){
      if(charging)power=clamp(power+dt*0.9,0,1);
      if(ball){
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
            ball.vx=(ball.vx-2*dot*nx)*0.78+rand(-24,24);
            ball.vy=(ball.vy-2*dot*ny)*0.78;
            tone(700+Math.random()*500,.05,"sine",.05);
          }
        });
        if(ball.y>H-64){
          var idx=clamp(Math.floor(ball.x/(W/6)),0,5);
          score+=slots[idx];msg="落入 "+slots[idx]+" 分格！";sfx("good");
          ball=null;hud();
          if(balls<=0)finishGame(score);
        }
      }
    },
    down:function(){ if(!ball&&balls>0){charging=true;power=0;} },
    up:function(){
      if(!charging)return;
      charging=false;balls--;
      ball={x:W-38,y:H-90,vx:-rand(30,90)-power*130,vy:-(380+power*560)};
      msg="";sfx("pop");hud();
    },
    draw:function(c){
      bg(c,"#2e1d3a","#4d2440");
      txt(c,"彈珠台",W/2,36,20,"#ffd98a");
      c.fillStyle="#ffd98a";
      pegs.forEach(function(p){c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();});
      /* 分數格 */
      for(var i=0;i<6;i++){
        var x=i*(W/6);
        c.fillStyle=i%2?"rgba(255,217,138,.16)":"rgba(255,217,138,.07)";
        c.fillRect(x,H-64,W/6,64);
        c.strokeStyle="rgba(255,217,138,.5)";c.strokeRect(x,H-64,W/6,64);
        txt(c,slots[i],x+W/12,H-32,19,"#ffd98a");
      }
      if(ball){
        c.fillStyle="#e8ecf4";c.beginPath();c.arc(ball.x,ball.y,11,0,7);c.fill();
        c.fillStyle="rgba(255,255,255,.85)";c.beginPath();c.arc(ball.x-4,ball.y-4,3.5,0,7);c.fill();
      }else if(!gameOver){
        c.fillStyle="#e8ecf4";c.beginPath();c.arc(W-38,H-90,11,0,7);c.fill();
        /* 蓄力條 */
        c.fillStyle="rgba(0,0,0,.4)";rr(c,36,84,W-120,15,7);c.fill();
        if(power>0){c.fillStyle=power>0.85?"#ff6b6b":"#ffd166";rr(c,36,84,(W-120)*power,15,7);c.fill();}
        txt(c,charging?"放開發射！":"按住蓄力",W/2-22,118,15,"#ffe9bd");
      }
      if(msg)txt(c,msg,W/2,72,19,"#ffd98a");
    }
  };
};
