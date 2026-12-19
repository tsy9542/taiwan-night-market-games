/* 今晚逛夜市 — 入場牌樓動畫 */
"use strict";

function drawArch(c,cam,vw,vh,t,archZ,title,light,alpha){
  var d=archZ-cam;
  if(d<-2.2||d>70) return;
  var pr=proj(d,vw,vh), p=pr.p, unit=pr.unit;
  var w=unit*1.04*p*Math.pow(pr.spread,0.7), h=unit*1.02*p, cx=vw/2, gy=pr.gy, top=gy-h;
  c.save(); c.globalAlpha=alpha==null?1:alpha;
  glow(c,GLOW_WARM,cx,top+h*0.3,w*0.62,0.4*light+0.15);
  /* 柱子 */
  [-1,1].forEach(function(s){
    var px=cx+s*w*0.4;
    c.fillStyle=linGrad(c,px-h*0.045,0,px+h*0.045,0,[[0,"#8e2f22"],[0.5,"#c94a34"],[1,"#7e281c"]]);
    c.fillRect(px-h*0.042,top+h*0.24,h*0.084,gy-top-h*0.24);
    c.fillStyle="#5d6675"; c.fillRect(px-h*0.058,gy-h*0.07,h*0.116,h*0.07);
    c.fillStyle="#f2c14e"; c.fillRect(px-h*0.05,top+h*0.24,h*0.1,h*0.025);
    /* 對聯 */
    if(h>130){
      c.fillStyle="#fff3d6"; rr(c,px-h*0.033,top+h*0.44,h*0.066,h*0.36,4); c.fill();
      c.strokeStyle="#b3541e"; c.lineWidth=1.6; rr(c,px-h*0.033,top+h*0.44,h*0.066,h*0.36,4); c.stroke();
      var couplet=s<0?"吃喝玩樂":"夜市人生";
      c.fillStyle="#8e2f22";
      for(var i=0;i<4;i++) txt(c,couplet[i],px,top+h*(0.495+i*0.088),h*0.042,"#8e2f22","center",900);
    }
  });
  /* 橫樑 + 招牌 */
  c.fillStyle=linGrad(c,cx,top+h*0.16,cx,top+h*0.34,[[0,"#a83a28"],[1,"#7e281c"]]);
  c.fillRect(cx-w*0.5,top+h*0.17,w,h*0.15);
  /* 屋頂：瓦片 + 翹簷 */
  c.fillStyle=linGrad(c,cx,top,cx,top+h*0.2,[[0,"#2e6b6b"],[0.6,"#1f4d4d"],[1,"#163a3a"]]);
  poly(c,[[cx-w*0.56,top+h*0.17],[cx-w*0.44,top+h*0.05],[cx-w*0.3,top+h*0.015],
          [cx+w*0.3,top+h*0.015],[cx+w*0.44,top+h*0.05],[cx+w*0.56,top+h*0.17],
          [cx+w*0.47,top+h*0.2],[cx-w*0.47,top+h*0.2]]); c.fill();
  c.strokeStyle="rgba(160,230,220,.35)"; c.lineWidth=Math.max(1,w*0.004);
  for(var i2=-6;i2<=6;i2++){
    c.beginPath(); c.moveTo(cx+i2*w*0.062,top+h*0.03);
    c.quadraticCurveTo(cx+i2*w*0.075,top+h*0.11,cx+i2*w*0.082,top+h*0.185); c.stroke();
  }
  c.fillStyle="#f2c14e";
  ell(c,cx,top+h*0.012,w*0.035,h*0.028); c.fill();
  var signW=Math.min(w*0.56,h*0.92), signH=h*0.21, signY=top+h*0.13;
  glow(c,GLOW_WARM,cx,signY+signH/2,signW*0.66,0.35+0.6*light);
  c.fillStyle=linGrad(c,cx,signY,cx,signY+signH,[[0,"#fffaf0"],[1,"#f5d9a0"]]);
  rr(c,cx-signW/2,signY,signW,signH,signH*0.18); c.fill();
  c.strokeStyle="#b3541e"; c.lineWidth=Math.max(2,w*0.008);
  rr(c,cx-signW/2,signY,signW,signH,signH*0.18); c.stroke();
  var fs=Math.min(signH*0.6,signW/(title.length*1.14));
  if(fs>6) txt(c,title,cx,signY+signH*0.55,fs,"#8e2f22","center",900);
  /* 燈籠串（依 light 逐顆亮起） */
  for(var j=0;j<7;j++){
    var lx=cx-w*0.42+j*w*0.14;
    var ly=top+h*0.36+Math.sin(j/6*Math.PI)*h*0.045;
    var lit=clamp(light*1.5-j*0.09,0.12,1);
    c.strokeStyle="rgba(16,10,34,.85)"; c.lineWidth=Math.max(1,w*0.004);
    c.beginPath(); c.moveTo(lx,top+h*0.32); c.lineTo(lx,ly-h*0.045); c.stroke();
    lantern(c,lx,ly,h*0.045,h*0.062,lit,t+j*300);
  }
  c.restore();
}

function drawIntroFrame(t){
  var elapsed=(t-introStart)/1000;
  if(elapsed>=1.55||quietStreet()){finishIntro();return;}
  var w=introCv.clientWidth,h=introCv.clientHeight, light=clamp(elapsed/.84,0,1);
  drawBackdrop(ictx,w,h);
  drawArch(ictx,0,w,h,t,2.8,"今晚逛夜市",light,1);
  ictx.fillStyle="rgba(7,20,34,"+(.45*(1-light))+")";
  ictx.fillRect(0,0,w,h);
}
function finishIntro(){
  if(!introActive)return;
  introActive=false;
  $("intro").classList.add("fadeOut");
  $("streetView").inert=false;
  setTimeout(function(){$("intro").classList.add("hidden");introCv.width=introCv.height=1;},300);
  drawStreetFrame(performance.now());
}
$("intro").onclick=function(){sfx("click");finishIntro();};
