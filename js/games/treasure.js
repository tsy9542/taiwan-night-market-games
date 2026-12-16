/* 今晚逛夜市 — 夜市撈寶（factory：update / draw / down / up / move） */
"use strict";

/* 2 夜市撈寶 */
FACTORIES.treasure=function(){
  var TYPES=[
    {name:"公仔",v:300,color:"#ffd166",r:24,slow:52},
    {name:"紅包",v:180,color:"#e04a4a",r:21,slow:80},
    {name:"雞排",v:110,color:"#e09a45",r:22,slow:110},
    {name:"珍奶",v:70,color:"#d9a05b",r:19,slow:150},
    {name:"空罐",v:10,color:"#9aa3b2",r:16,slow:190},
    {name:"炸彈",v:-80,color:"#333a45",r:19,slow:170}
  ];
  var items=[];
  function spawn(it){
    var t=TYPES[Math.floor(Math.random()*TYPES.length)];
    it.type=t; it.x=rand(46,W-46); it.y=rand(300,H-56); it.taken=false;
  }
  for(var i=0;i<9;i++){var it={};spawn(it);items.push(it);}
  var time=60,score=0,angle=0,phase="swing",len=60,grabbed=null,msg="";
  var px=W/2,py=64;
  function hud(){setHud(["時間 "+Math.ceil(time)+" 秒","戰利品 $"+score]);}
  hud();
  return {
    update:function(dt){
      time-=dt;
      if(time<=0){time=0;hud();finishGame(Math.max(0,score));return;}
      hud();
      if(phase==="swing") angle=Math.sin(performance.now()/620)*0.92;
      else if(phase==="extend"){
        len+=430*dt;
        var hx=px+Math.sin(angle)*len, hy=py+Math.cos(angle)*len;
        for(var i=0;i<items.length;i++){
          var it=items[i];
          if(!it.taken && Math.hypot(it.x-hx,it.y-hy)<it.type.r+8){
            it.taken=true;grabbed=it;phase="retract";break;
          }
        }
        if(hy>H-26||hx<14||hx>W-14) phase="retract";
      }else if(phase==="retract"){
        var sp=grabbed?grabbed.type.slow:320;
        len-=sp*dt;
        if(len<=60){
          len=60;phase="swing";
          if(grabbed){
            score+=grabbed.type.v;
            msg=grabbed.type.name+(grabbed.type.v>=0?" +$":" −$")+Math.abs(grabbed.type.v);
            sfx(grabbed.type.v<0?"bad":"good");
            spawn(grabbed);grabbed=null;
          }
        }
      }
    },
    down:function(){ if(phase==="swing"){phase="extend";sfx("click");} },
    draw:function(c){
      bg(c,"#1d2a52","#173a4d");
      c.fillStyle="rgba(90,180,220,.25)";c.fillRect(0,262,W,H-262);
      c.strokeStyle="rgba(180,230,255,.5)";c.lineWidth=2;
      c.beginPath();c.moveTo(0,262);c.lineTo(W,262);c.stroke();
      items.forEach(function(it){
        if(it.taken)return;
        c.fillStyle=it.type.color;c.beginPath();c.arc(it.x,it.y,it.type.r,0,7);c.fill();
        c.strokeStyle="rgba(0,0,0,.3)";c.stroke();
        txt(c,it.type.name,it.x,it.y-4,14,"#2b1a08");
        txt(c,(it.type.v<0?"−$":"$")+Math.abs(it.type.v),it.x,it.y+12,11,"#2b1a08");
      });
      var hx=px+Math.sin(angle)*len, hy=py+Math.cos(angle)*len;
      c.strokeStyle="#ffd98a";c.lineWidth=3;
      c.beginPath();c.moveTo(px,py);c.lineTo(hx,hy);c.stroke();
      c.fillStyle="#8a5a33";rr(c,px-52,py-26,104,30,8);c.fill();
      txt(c,"撈寶攤",px,py-11,16,"#ffe9bd");
      c.strokeStyle="#e8f6ff";c.lineWidth=3.5;
      c.beginPath();c.arc(hx,hy+8,17,0.15*Math.PI,0.85*Math.PI);c.stroke();
      c.beginPath();c.moveTo(hx-17,hy+8);c.lineTo(hx+17,hy+8);c.stroke();
      if(grabbed){
        c.fillStyle=grabbed.type.color;c.beginPath();c.arc(hx,hy+16,grabbed.type.r*0.85,0,7);c.fill();
        txt(c,grabbed.type.name,hx,hy+16,13,"#2b1a08");
      }
      if(msg)txt(c,msg,W/2,150,21,"#ffd98a");
      txt(c,"點一下放下撈網",W/2,196,15,"rgba(255,247,232,.75)");
    }
  };
};
