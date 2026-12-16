/* 今晚逛夜市 — 夾娃娃機（factory：update / draw / down / up / move） */
"use strict";

/* 7 夾娃娃機 */
FACTORIES.claw=function(){
  var plush=[
    {x:76,v:300,name:"大熊",color:"#c98a5b",r:34},
    {x:158,v:150,name:"兔子",color:"#f2c6d8",r:28},
    {x:238,v:200,name:"貓咪",color:"#a8c8ec",r:30},
    {x:322,v:100,name:"小鴨",color:"#ffd166",r:25}
  ];
  var tries=3,score=0,clawX=60,dir=1,phase="move",clawY=96,held=null,msg="";
  function hud(){setHud(["機會 "+tries+" 次","戰利品 $"+score]);}
  hud();
  return {
    update:function(dt){
      if(phase==="move"){
        clawX+=dir*165*dt;
        if(clawX<46){clawX=46;dir=1;}
        if(clawX>W-46){clawX=W-46;dir=-1;}
      }else if(phase==="down"){
        clawY+=300*dt;
        if(clawY>=H-150){
          phase="up";
          var best=null,bd=1e9;
          plush.forEach(function(p){var d=Math.abs(p.x-clawX);if(d<bd){bd=d;best=p;}});
          if(bd<26) held={p:best,slip:bd>15&&Math.random()<0.55};
          else held=null;
        }
      }else if(phase==="up"){
        clawY-=240*dt;
        if(held&&held.slip&&clawY<H-260){
          msg=held.p.name+"滑掉了……";sfx("bad");held=null;
        }
        if(clawY<=96){
          clawY=96;phase="move";tries--;
          if(held){score+=held.p.v;msg="夾到"+held.p.name+"！+$"+held.p.v;sfx("good");held=null;}
          else if(!msg||msg.indexOf("滑")<0){msg="沒夾到";sfx("bad");}
          hud();
          if(tries<=0)finishGame(score);
          setTimeout(function(){msg="";},1400);
        }
      }
    },
    down:function(){ if(phase==="move"&&tries>0){phase="down";msg="";sfx("click");} },
    draw:function(c){
      bg(c,"#241a52","#33205e");
      c.strokeStyle="rgba(255,217,138,.5)";c.lineWidth=4;rr(c,16,26,W-32,H-52,18);c.stroke();
      txt(c,"夾娃娃機",W/2,56,19,"#ffd98a");
      /* 軌道與夾爪 */
      c.fillStyle="#4a3a7a";c.fillRect(30,80,W-60,8);
      c.strokeStyle="#cfd6e4";c.lineWidth=3;
      c.beginPath();c.moveTo(clawX,84);c.lineTo(clawX,clawY);c.stroke();
      c.fillStyle="#cfd6e4";rr(c,clawX-17,clawY,34,16,5);c.fill();
      var spread=phase==="down"?20:13;
      c.strokeStyle="#cfd6e4";c.lineWidth=4;
      c.beginPath();c.moveTo(clawX-13,clawY+14);c.quadraticCurveTo(clawX-spread-6,clawY+38,clawX-spread+4,clawY+52);c.stroke();
      c.beginPath();c.moveTo(clawX+13,clawY+14);c.quadraticCurveTo(clawX+spread+6,clawY+38,clawX+spread-4,clawY+52);c.stroke();
      /* 娃娃 */
      plush.forEach(function(p){
        var py=H-108;
        if(held&&held.p===p)py=clawY+52+p.r-8;
        c.fillStyle=p.color;c.beginPath();c.arc(p.x,py,p.r,0,7);c.fill();
        c.beginPath();c.arc(p.x-p.r*0.62,py-p.r*0.78,p.r*0.34,0,7);c.fill();
        c.beginPath();c.arc(p.x+p.r*0.62,py-p.r*0.78,p.r*0.34,0,7);c.fill();
        c.fillStyle="#2b1a12";
        c.beginPath();c.arc(p.x-9,py-4,3.4,0,7);c.fill();
        c.beginPath();c.arc(p.x+9,py-4,3.4,0,7);c.fill();
        txt(c,p.name+" $"+p.v,p.x,py+p.r-8,12.5,"#2b1a12");
      });
      c.fillStyle="rgba(0,0,0,.3)";c.fillRect(20,H-72,W-40,44);
      txt(c,msg||"夾爪對準娃娃時點一下",W/2,H-50,16,msg?"#ffd98a":"rgba(255,247,232,.8)");
    }
  };
};
