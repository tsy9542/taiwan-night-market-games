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
    it.type=t; it.taken=false;
    for(var tries=0;tries<16;tries++){
      it.x=rand(46,W-46); it.y=rand(306,H-62);
      var ok=true;
      for(var oi=0;oi<items.length;oi++){
        var o=items[oi];
        if(o!==it&&!o.taken&&o.x!=null&&Math.hypot(o.x-it.x,o.y-it.y)<56){ok=false;break;}
      }
      if(ok)break;
    }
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
      bg(c,"#1d2a52","#173a4d","#2e86ab");
      /* 水池：漸層水體 + 焦散波光 + 氣泡 + 池框 */
      var wg=c.createLinearGradient(0,262,0,H);
      wg.addColorStop(0,"rgba(110,200,235,.5)");wg.addColorStop(0.4,"rgba(50,140,190,.55)");
      wg.addColorStop(1,"rgba(20,80,130,.75)");
      c.fillStyle=wg;c.fillRect(0,262,W,H-262);
      var now=performance.now();
      c.strokeStyle="rgba(200,240,255,.5)";c.lineWidth=2.4;c.lineCap="round";
      for(var wi2=0;wi2<5;wi2++){
        c.beginPath();
        for(var wx2=0;wx2<=W;wx2+=16)
          c.lineTo(wx2,282+wi2*50+Math.sin(wx2/42+now/650+wi2*1.7)*4);
        c.stroke();
      }
      c.fillStyle="rgba(255,255,255,.5)";
      for(var bi=0;bi<14;bi++){
        var bx2=((bi*97)%380)+20, by2=H-((now*0.03+bi*67)%250);
        c.beginPath();c.arc(bx2,by2,2.4+(bi%3),0,7);c.fill();
      }
      c.strokeStyle="rgba(220,245,255,.9)";c.lineWidth=3;
      c.beginPath();
      for(var sx2=0;sx2<=W;sx2+=14)c.lineTo(sx2,262+Math.sin(sx2/30+now/500)*3);
      c.stroke();
      items.forEach(function(it){
        if(it.taken)return;
        var bobY2=Math.sin(now/700+it.x)*3;
        drawTreasureItem(c,it.type,it.x,it.y+bobY2,it.type.r,now);
        /* 價格牌 */
        c.fillStyle="rgba(255,247,232,.94)";
        rr(c,it.x-25,it.y+it.type.r+3+bobY2,50,19,6);c.fill();
        ink(c,1.4,0.45);rr(c,it.x-25,it.y+it.type.r+3+bobY2,50,19,6);c.stroke();
        txt(c,it.type.name+" "+(it.type.v<0?"−$":"$")+Math.abs(it.type.v),
            it.x,it.y+it.type.r+13+bobY2,11.5,it.type.v<0?"#b92e26":"#7a2d12","center",900);
      });
      /* 池邊框 */
      c.strokeStyle="#8a5a33";c.lineWidth=7;rr(c,4,258,W-8,H-262,10);c.stroke();
      c.strokeStyle="rgba(255,217,138,.6)";c.lineWidth=2;rr(c,8,262,W-16,H-270,8);c.stroke();
      var hx=px+Math.sin(angle)*len, hy=py+Math.cos(angle)*len;
      /* 繩索 + 滑輪 + 招牌 */
      c.strokeStyle="rgba(58,36,24,.6)";c.lineWidth=5;c.lineCap="round";
      c.beginPath();c.moveTo(px,py);c.lineTo(hx,hy);c.stroke();
      c.strokeStyle="#ffd98a";c.lineWidth=2.6;
      c.beginPath();c.moveTo(px,py);c.lineTo(hx,hy);c.stroke();
      glow(c,GLOW_WARM,px,py-12,86,0.55);
      c.fillStyle=linGrad(c,px-58,py-30,px+58,py+6,[[0,"#fffaf0"],[1,"#f5d9a0"]]);
      rr(c,px-58,py-30,116,36,10);c.fill();
      ink(c,2.6,0.55);rr(c,px-58,py-30,116,36,10);c.stroke();
      txt(c,"夜市撈寶",px,py-11,19,"#1d5a7a","center",900);
      celBall(c,px,py+12,10,"#8a5a33");
      /* 撈網：網圈 + 網格 */
      softShadow(c,hx,hy+34,22,5,0.3);
      c.strokeStyle="rgba(232,246,255,.55)";c.lineWidth=1.4;
      for(var ni=-2;ni<=2;ni++){
        c.beginPath();c.moveTo(hx+ni*8,hy+2);c.quadraticCurveTo(hx+ni*10,hy+18,hx+ni*6,hy+30);c.stroke();
        c.beginPath();c.ellipse(hx,hy+8+Math.abs(ni)*7,20-Math.abs(ni)*3,6,0,0,Math.PI);c.stroke();
      }
      c.strokeStyle="#e8f6ff";c.lineWidth=4;
      ell(c,hx,hy+6,21,9);c.stroke();
      ink(c,1.6,0.4);ell(c,hx,hy+6,21,9);c.stroke();
      if(grabbed) drawTreasureItem(c,grabbed.type,hx,hy+22,grabbed.type.r*0.9,performance.now());
      if(msg)txt(c,msg,W/2,150,21,"#ffd98a");
      txt(c,"點一下放下撈網",W/2,196,15,"rgba(255,247,232,.75)");
    }
  };
};
