/* 今晚逛夜市 — 第一人稱透視街道：投影、走路輸入、聚焦卡、人群與場景繪製 */
"use strict";

/* ================= 第一人稱主街 =================
   透視街道：攤位沿街左右交錯，鏡頭沿街前進/後退。
   js/street.js（街道引擎+輸入）/ js/props.js（drawProps 各攤擺設）
   js/intro.js（入場牌樓動畫）在拆檔版各自獨立，本檔合併呈現。 */
var STALLS = STREET.map(function(key,i){
  var isNpc = key.indexOf("npc:")===0;
  return { key:key, isNpc:isNpc, idx:i,
    id: isNpc ? key.slice(4) : key,
    side: i%2===0 ? -1 : 1,          /* -1 左手邊 / 1 右手邊 */
    z: 7 + i*7.2,
    data: isNpc ? NPC_BY_ID[key.slice(4)] : GAME_BY_ID[key] };
});
var STREET_END_Z = STALLS[STALLS.length-1].z + 12;
var camZ = 0, camVel = 0, walkTarget = null, holdDir = 0;
var bobPhase = 0, focusStall = null, hitRects = [], streetActive = false;
var MAX_CAM = STALLS[STALLS.length-1].z - 3.2;
var streetCv = $("streetCanvas"), sctx = streetCv.getContext("2d");
var introCv = $("introCanvas"), ictx = introCv.getContext("2d");
var viewW = 0, viewH = 0, introActive = false, introStart = 0;
var crowd = [];
for(var ci=0;ci<6;ci++) crowd.push({
  z: 10+ci*15+Math.random()*6, lane:(ci%2?1:-1)*(0.07+Math.random()*0.09),
  dir: ci%3===0?1:-1, speed:0.55+Math.random()*0.5, phase:Math.random()*7,
  tone:["#241d4a","#2e2150","#1d2a4a","#33224a"][ci%4] });
var STARS=[]; for(var si=0;si<70;si++) STARS.push({x:Math.random(),y:Math.random()*0.42,r:Math.random()*1.4+0.4,tw:Math.random()*7});

/* 預渲染光暈 sprite（效能：避免大量 radial gradient） */
function makeGlow(r,g,b){
  var cv=document.createElement("canvas"); cv.width=cv.height=128;
  var c=cv.getContext("2d");
  var gr=c.createRadialGradient(64,64,2,64,64,64);
  gr.addColorStop(0,"rgba("+r+","+g+","+b+",0.85)");
  gr.addColorStop(0.35,"rgba("+r+","+g+","+b+",0.32)");
  gr.addColorStop(1,"rgba("+r+","+g+","+b+",0)");
  c.fillStyle=gr; c.fillRect(0,0,128,128); return cv;
}
var GLOW_WARM=makeGlow(255,190,90), GLOW_RED=makeGlow(255,110,70), GLOW_COOL=makeGlow(140,190,255);
function glow(c,sprite,x,y,r,alpha){
  c.save(); c.globalAlpha=alpha==null?0.8:alpha;
  c.drawImage(sprite,x-r,y-r,r*2,r*2); c.restore();
}
function shade(hex,amt){ /* amt -1..1 */
  var n=parseInt(hex.slice(1),16), r=(n>>16)&255, g=(n>>8)&255, b=n&255;
  function f(v){ return Math.round(amt<0? v*(1+amt) : v+(255-v)*amt); }
  return "rgb("+f(r)+","+f(g)+","+f(b)+")";
}
function linGrad(c,x0,y0,x1,y1,stops){
  var gr=c.createLinearGradient(x0,y0,x1,y1);
  stops.forEach(function(s){gr.addColorStop(s[0],s[1]);}); return gr;
}
function ell(c,x,y,rx,ry){ c.beginPath(); c.ellipse(x,y,Math.max(rx,0.1),Math.max(ry,0.1),0,0,7); }
function poly(c,pts){ c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
  for(var i=1;i<pts.length;i++) c.lineTo(pts[i][0],pts[i][1]); c.closePath(); }

/* ---------- 解析度：依 devicePixelRatio 縮放（上限 2.5 倍） ---------- */
function fitCanvas(cv){
  var dpr=Math.min(window.devicePixelRatio||1,2.5);
  var w=cv.clientWidth||window.innerWidth, h=cv.clientHeight||window.innerHeight;
  cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr);
  var c=cv.getContext("2d"); c.setTransform(dpr,0,0,dpr,0,0);
  return {w:w,h:h};
}
function resizeStreet(){
  var a=fitCanvas(streetCv); viewW=a.w; viewH=a.h;
  if(introActive) fitCanvas(introCv);
}
window.addEventListener("resize",function(){ resizeStreet(); drawStreetFrame(performance.now()); });
window.addEventListener("orientationchange",function(){ setTimeout(resizeStreet,60); });

/* ---------- 透視投影 ---------- */
function proj(d,vw,vh){
  var p=6.5/(Math.max(d,-2.4)+6.5);              /* 透視縮放：近 1 → 遠 0 */
  var horizon=vh*0.385;
  return { p:p, horizon:horizon,
    gy: horizon+(vh*1.005-horizon)*p,             /* 地面 y */
    unit: Math.min(vw,vh*0.92) };                 /* 街道寬度基準 */
}

function drawStall(c,st,cam,vw,vh,t,isFocus,collectHits){
  var d=st.z-cam;
  if(d<-2.6||d>62) return;
  var pr=proj(d,vw,vh), p=pr.p, unit=pr.unit;
  var w=unit*0.66*p, h=w*1.42;
  var cx=vw/2+st.side*(unit*0.245*p+w/2-unit*0.012*p);
  var gy=pr.gy, top=gy-h;
  var u=w/100, color=st.data.color||st.data.awn||"#c94f4f";
  var innerX=cx-st.side*w/2, outerX=cx+st.side*w/2;
  var counterY=gy-h*0.34;
  if(collectHits&&d>-1) hitRects.push({key:st.key,d:d,x:cx-w/2,y:top,w:w,h:h});
  /* 地面影子 + 燈光倒影 */
  c.fillStyle="rgba(6,4,20,.5)"; ell(c,cx,gy+h*0.015,w*0.62,h*0.045); c.fill();
  glow(c,GLOW_WARM,cx-st.side*w*0.18,gy+h*0.05,w*0.55,0.34);
  glow(c,GLOW_WARM,cx,top+h*0.3,w*0.72,0.5);
  /* 背牆與側面（景深） */
  c.fillStyle=linGrad(c,cx-w/2,top,cx+w/2,gy,[[0,shade(color,-0.62)],[1,shade(color,-0.78)]]);
  c.fillRect(cx-w/2,top+h*0.16,w,gy-top-h*0.16);
  c.fillStyle="rgba(255,240,210,.1)";
  for(var i=0;i<5;i++) c.fillRect(cx-w/2+w*(0.08+i*0.19),top+h*0.2,w*0.012,h*0.42);
  /* 菜單牌 */
  if(w>52){
    c.fillStyle="rgba(255,247,232,.92)";
    rr(c,outerX-st.side*w*0.2-w*0.07,top+h*0.3,w*0.14,h*0.2,3); c.fill();
    c.fillStyle=shade(color,-0.15);
    for(var m=0;m<4;m++) c.fillRect(outerX-st.side*w*0.2-w*0.05,top+h*(0.335+m*0.042),w*0.1,Math.max(1,h*0.012));
  }
  /* 老闆 */
  var vend=VENDORS[st.id]||{shirt:color,apron:true,hairStyle:"short"};
  var px=cx+st.side*w*((st.id==="balloon"||st.id==="claw")?0.4:0.27), py=counterY+h*0.06;
  if(st.id==="artist"){ px=cx-w*0.06; }
  if(w>34) drawPerson(c,px,py,u*9.6,vend);
  if(st.id==="artist"&&w>34) drawGuitar(c,px+u*4,py-u*6,u*2.6,-0.52);
  /* 攤台側面 + 台面 */
  c.fillStyle=shade(color,-0.45);
  poly(c,[[innerX,counterY],[innerX-st.side*w*0.17,counterY-h*0.045],
          [innerX-st.side*w*0.17,gy-h*0.03],[innerX,gy]]); c.fill();
  c.fillStyle=linGrad(c,cx,counterY-h*0.05,cx,counterY+h*0.02,[[0,"#c9d2de"],[0.5,"#8b95a5"],[1,"#5d6675"]]);
  poly(c,[[cx-w/2,counterY],[innerX-st.side*w*0.17,counterY-h*0.045],
          [outerX,counterY-h*0.045],[cx+w/2,counterY]]); c.fill();
  /* 擺設道具 */
  if(w>30) drawProps(c,st.id,cx-st.side*w*0.1,counterY-h*0.015,u,t,color);
  /* 攤台正面：木紋 + 布簾橫幅 */
  c.fillStyle=linGrad(c,cx-w/2,counterY,cx+w/2,gy,[[0,"#8a5a33"],[0.5,"#74492a"],[1,"#57351e"]]);
  c.fillRect(cx-w/2,counterY,w,gy-counterY);
  c.strokeStyle="rgba(60,36,16,.55)"; c.lineWidth=Math.max(1,u*0.7);
  for(i=1;i<6;i++){ c.beginPath(); c.moveTo(cx-w/2+w*i/6,counterY+2); c.lineTo(cx-w/2+w*i/6,gy-2); c.stroke(); }
  c.fillStyle=linGrad(c,cx,counterY,cx,counterY+h*0.13,[[0,shade(color,0.18)],[1,shade(color,-0.22)]]);
  c.fillRect(cx-w/2,counterY,w,h*0.13);
  c.fillStyle="rgba(255,243,214,.92)";
  if(w>60) txt(c,st.isNpc?st.data.name+"的攤":(SLOGANS[st.id]||"現做現賣"),
              cx,counterY+h*0.068,Math.min(h*0.062,w*0.11),"#fff3d6");
  /* 支柱 */
  [cx-w/2+u*2.2,cx+w/2-u*2.2].forEach(function(postX){
    c.fillStyle=linGrad(c,postX-u,0,postX+u,0,[[0,"#9aa3b2"],[0.5,"#e6ecf3"],[1,"#6b7686"]]);
    c.fillRect(postX-u*0.85,top+h*0.1,u*1.7,gy-top-h*0.1);
  });
  /* 遮雨棚：條紋 + 波浪棚緣 */
  var awnTop=top, awnBot=top+h*0.21;
  c.save();
  poly(c,[[cx-w*0.58,awnBot],[cx-w*0.46,awnTop],[cx+w*0.46,awnTop],[cx+w*0.58,awnBot]]);
  c.clip();
  for(i=0;i<9;i++){
    c.fillStyle=i%2? "#fff3d6" : color;
    var sx=cx-w*0.58+i*(w*1.16/9);
    poly(c,[[sx,awnBot],[sx+w*0.045,awnTop],[sx+w*1.16/9+w*0.045,awnTop],[sx+w*1.16/9,awnBot]]); c.fill();
  }
  c.fillStyle=linGrad(c,cx,awnTop,cx,awnBot,[[0,"rgba(255,255,255,.28)"],[0.55,"rgba(255,255,255,0)"],[1,"rgba(20,10,40,.38)"]]);
  c.fillRect(cx-w*0.6,awnTop,w*1.2,awnBot-awnTop);
  c.restore();
  c.fillStyle=shade(color,-0.12);
  var scallops=9;
  for(i=0;i<scallops;i++){
    var scx=cx-w*0.58+(i+0.5)*(w*1.16/scallops);
    c.beginPath(); c.ellipse(scx,awnBot,w*1.16/scallops/2,h*0.032,0,0,Math.PI); c.fill();
    c.fillStyle=i%2? shade(color,-0.12):"#e9dcc0";
  }
  /* 棚下吊燈 */
  if(w>44){
    for(i=-1;i<=1;i++){
      var lx=cx+i*w*0.3, ly=awnBot+h*0.055;
      c.strokeStyle="rgba(20,14,40,.8)"; c.lineWidth=Math.max(1,u*0.5);
      c.beginPath(); c.moveTo(lx,awnBot); c.lineTo(lx,ly); c.stroke();
      glow(c,GLOW_WARM,lx,ly+h*0.02,w*0.17,0.85);
      c.fillStyle="#ffe9a8"; ell(c,lx,ly+h*0.02,u*1.7,u*2.1); c.fill();
      c.fillStyle="#fff8e0"; ell(c,lx-u*0.5,ly+h*0.012,u*0.6,u*0.8); c.fill();
    }
  }
  /* 招牌燈箱 */
  var signW=w*0.86, signH=h*0.155, signY=awnBot+h*0.045;
  var name=st.isNpc?st.data.stall:st.data.name;
  glow(c,GLOW_WARM,cx,signY+signH/2,signW*0.62,0.55);
  c.fillStyle=linGrad(c,cx,signY,cx,signY+signH,[[0,"#fffaf0"],[0.55,"#fff0cd"],[1,"#f5d9a0"]]);
  rr(c,cx-signW/2,signY,signW,signH,signH*0.22); c.fill();
  c.strokeStyle=shade(color,-0.08); c.lineWidth=Math.max(1.6,u*1.5);
  rr(c,cx-signW/2,signY,signW,signH,signH*0.22); c.stroke();
  c.strokeStyle="rgba(255,255,255,.75)"; c.lineWidth=Math.max(1,u*0.6);
  rr(c,cx-signW/2+u*1.6,signY+u*1.6,signW-u*3.2,signH-u*3.2,signH*0.16); c.stroke();
  var fs=Math.min(signH*0.58,signW/(name.length*1.12));
  if(fs>5) txt(c,name,cx,signY+signH*0.54,fs,shade(color,-0.32),"center",900);
  /* 價格牌 */
  if(w>78){
    c.save(); c.translate(innerX+st.side*w*0.02,signY+signH+h*0.05); c.rotate(st.side*0.1);
    c.fillStyle="#fff7e8"; rr(c,-w*0.075,-h*0.035,w*0.15,h*0.07,3); c.fill();
    c.strokeStyle=shade(color,-0.1); c.lineWidth=1.4; rr(c,-w*0.075,-h*0.035,w*0.15,h*0.07,3); c.stroke();
    txt(c,st.isNpc?"聊天":"來玩",0,1,h*0.042,shade(color,-0.25),"center",900);
    c.restore();
  }
  /* 蓋章標記 */
  var got=st.isNpc?!!state.npcDone[st.id]:!!state.stamps[st.id];
  if(got&&w>46){
    c.save(); c.translate(cx+signW/2-u*3,signY+signH-u*1); c.rotate(-0.22);
    c.strokeStyle=st.isNpc?"#ff9ecb":"#ff6b6b"; c.lineWidth=Math.max(1.6,u*1.1);
    ell(c,0,0,u*6.4,u*6.4); c.stroke();
    txt(c,st.isNpc?"♥":"章",0,u*0.4,u*6.4,st.isNpc?"#ffb7d9":"#ff9d9d","center",900);
    c.restore();
  }
  /* 聚焦光框 + 箭頭 */
  if(isFocus){
    c.strokeStyle="rgba(255,217,138,"+(0.65+Math.sin(t*0.005)*0.3).toFixed(3)+")";
    c.lineWidth=Math.max(2,u*1.3);
    rr(c,cx-w*0.6,top-h*0.02,w*1.2,h*1.04,h*0.05); c.stroke();
    var ay=top-h*0.1+Math.sin(t*0.006)*h*0.018;
    c.fillStyle="#ffd98a";
    poly(c,[[cx-h*0.045,ay-h*0.055],[cx+h*0.045,ay-h*0.055],[cx,ay]]); c.fill();
    glow(c,GLOW_WARM,cx,ay-h*0.03,h*0.12,0.7);
  }
  /* 距離霧氣 */
  if(d>16){
    c.fillStyle="rgba(26,20,58,"+Math.min(0.5,(d-16)*0.014).toFixed(3)+")";
    c.fillRect(cx-w*0.62,top-h*0.04,w*1.24,h*1.08);
  }
}

function lantern(c,x,y,rx,ry,lit,t){
  if(lit>0.25) glow(c,GLOW_RED,x,y,rx*2.6,0.75*lit);
  var gr=c.createRadialGradient(x-rx*0.3,y-ry*0.3,rx*0.2,x,y,ry*1.05);
  gr.addColorStop(0,lit>0.5?"#ffe9a8":"#b98a6a");
  gr.addColorStop(0.55,lit>0.5?"#ff9d5c":"#9a6a52");
  gr.addColorStop(1,lit>0.5?"#d94a26":"#6e4a3a");
  c.fillStyle=gr; ell(c,x,y,rx,ry); c.fill();
  c.strokeStyle="rgba(140,50,20,.55)"; c.lineWidth=Math.max(0.8,rx*0.07);
  for(var i=-2;i<=2;i++){
    c.beginPath(); c.ellipse(x,y,Math.abs(rx*Math.cos(i*0.62)),ry,0,0,7); c.stroke();
  }
  c.fillStyle="#8e2f22";
  c.fillRect(x-rx*0.42,y-ry*1.14,rx*0.84,ry*0.22);
  c.fillRect(x-rx*0.42,y+ry*0.94,rx*0.84,ry*0.2);
  c.strokeStyle="#f2c14e"; c.lineWidth=Math.max(1,rx*0.12); c.lineCap="round";
  c.beginPath(); c.moveTo(x,y+ry*1.14);
  c.quadraticCurveTo(x+Math.sin(t*0.002)*rx*0.3,y+ry*1.5,x+Math.sin(t*0.002+1)*rx*0.4,y+ry*1.85); c.stroke();
}

/* ---------- 人群剪影 ---------- */
function drawWalker(c,person,cam,vw,vh,t){
  var d=person.z-cam;
  if(d<0.6||d>58) return;
  var pr=proj(d,vw,vh), p=pr.p;
  var hgt=vh*0.34*p, x=vw/2+person.lane*pr.unit*p*1.35;
  var bobY=Math.abs(Math.sin(t*0.007+person.phase))*hgt*0.035;
  var gy=pr.gy-bobY, u=hgt/100;
  c.save();
  c.globalAlpha=clamp(1.15-d*0.016,0.35,0.95);
  c.fillStyle="rgba(6,4,20,.45)"; ell(c,x,pr.gy,hgt*0.2,hgt*0.028); c.fill();
  c.fillStyle=person.tone; c.strokeStyle=person.tone; c.lineCap="round";
  var swing=Math.sin(t*0.007+person.phase);
  c.lineWidth=u*11;
  c.beginPath(); c.moveTo(x,gy-hgt*0.46); c.lineTo(x+swing*u*13,gy); c.stroke();
  c.beginPath(); c.moveTo(x,gy-hgt*0.46); c.lineTo(x-swing*u*13,gy); c.stroke();
  c.lineWidth=u*9;
  c.beginPath(); c.moveTo(x,gy-hgt*0.78); c.lineTo(x-swing*u*15,gy-hgt*0.48); c.stroke();
  c.beginPath(); c.moveTo(x,gy-hgt*0.78); c.lineTo(x+swing*u*15,gy-hgt*0.48); c.stroke();
  poly(c,[[x-u*15,gy-hgt*0.84],[x+u*15,gy-hgt*0.84],[x+u*12,gy-hgt*0.42],[x-u*12,gy-hgt*0.42]]); c.fill();
  ell(c,x,gy-hgt*0.93,u*11.5,u*13); c.fill();
  c.strokeStyle="rgba(255,190,110,.5)"; c.lineWidth=Math.max(1,u*2.4);
  c.beginPath(); c.arc(x,gy-hgt*0.93,u*11.5,-0.9,0.9); c.stroke();
  c.beginPath(); c.moveTo(x+u*14,gy-hgt*0.82); c.lineTo(x+u*11,gy-hgt*0.44); c.stroke();
  c.restore();
}

/* ---------- 整條街道場景 ---------- */
function drawScene(c,vw,vh,cam,t,opt){
  opt=opt||{};
  var horizon=vh*0.385, cx=vw/2;
  var bob=opt.bob||0;
  c.save(); c.translate(opt.sway||0,bob);
  /* 夜空 */
  c.fillStyle=linGrad(c,0,0,0,horizon*1.25,[[0,"#0d0a28"],[0.55,"#1b1547"],[1,"#33205e"]]);
  c.fillRect(-30,-30,vw+60,horizon+40);
  STARS.forEach(function(s){
    c.fillStyle="rgba(255,248,230,"+(0.35+0.4*Math.abs(Math.sin(t*0.001+s.tw))).toFixed(3)+")";
    ell(c,s.x*vw,s.y*vh,s.r,s.r); c.fill();
  });
  /* 月亮 */
  glow(c,GLOW_COOL,vw*0.86,vh*0.09,vh*0.09,0.7);
  c.fillStyle="#fff3c4"; ell(c,vw*0.86,vh*0.09,vh*0.032,vh*0.032); c.fill();
  c.fillStyle="rgba(230,205,150,.7)";
  ell(c,vw*0.85,vh*0.082,vh*0.007,vh*0.007); c.fill();
  ell(c,vw*0.872,vh*0.1,vh*0.005,vh*0.005); c.fill();
  /* 遠景建築剪影 + 霓虹 */
  c.fillStyle="#171238";
  var skyline=[[0.02,0.16],[0.1,0.24],[0.19,0.13],[0.72,0.15],[0.8,0.26],[0.9,0.18],[0.97,0.12]];
  skyline.forEach(function(b,i){
    var bw=vw*0.11,bh=vh*b[1];
    c.fillRect(vw*b[0]-bw/2,horizon-bh,bw,bh);
    c.fillStyle="rgba(255,214,140,.75)";
    for(var wy=0;wy<4;wy++)for(var wx=0;wx<3;wx++)
      if((wx*7+wy*13+i*5)%3!==0) c.fillRect(vw*b[0]-bw/2+6+wx*bw/3.4,horizon-bh+8+wy*bh/4.6,3.4,4.6);
    c.fillStyle="#171238";
  });
  var neon=[["#ff6b9d",0.135],["#4dd8ff",0.845],["#ffd166",0.225],["#8affc1",0.765]];
  neon.forEach(function(n,i){
    var nx=vw*n[1],ny=horizon-vh*(0.13+(i%2)*0.05);
    glow(c,i%2?GLOW_COOL:GLOW_RED,nx,ny,vh*0.045,0.55+0.2*Math.sin(t*0.004+i*2));
    c.fillStyle=n[0]; rr(c,nx-3,ny-vh*0.035,6,vh*0.07,3); c.fill();
  });
  /* 街道盡頭暖光 */
  glow(c,GLOW_WARM,cx,horizon,vh*0.23,0.5);
  /* 兩側建築牆面 */
  var unit=Math.min(vw,vh*0.92);
  [-1,1].forEach(function(s){
    c.fillStyle=linGrad(c,cx+s*unit*0.24,0,cx+s*vw*0.62,0,
      s<0?[[0,"#241a4d"],[1,"#120e30"]]:[[0,"#241a4d"],[1,"#120e30"]]);
    poly(c,[[cx+s*unit*0.055,horizon-vh*0.13],[cx+s*vw*0.62,vh*0.14],
            [cx+s*vw*0.62,vh*1.02],[cx+s*unit*0.26,vh*1.02]]); c.fill();
    c.strokeStyle="rgba(255,217,138,.14)"; c.lineWidth=1.4;
    for(var hl=0;hl<5;hl++){
      var hy=horizon-vh*0.1+hl*vh*0.16;
      c.beginPath(); c.moveTo(cx+s*unit*0.06,hy); c.lineTo(cx+s*vw*0.62,hy+vh*0.24); c.stroke();
    }
    /* 牆面窗格（透視列） */
    for(var zi=0;zi<9;zi++){
      var dz=zi*7.2+3.5-(cam%(7.2));
      var pr=proj(dz+((cam/7.2)%1)*0,vw,vh);
      var wx2=cx+s*(unit*0.36*pr.p+unit*0.02), wy2=horizon-vh*0.34*pr.p;
      if(pr.p<0.06) continue;
      c.fillStyle="rgba(255,214,140,"+(0.2+((zi*37)%10)/34).toFixed(3)+")";
      c.fillRect(wx2-unit*0.026*pr.p,wy2,unit*0.052*pr.p,vh*0.075*pr.p);
      c.strokeStyle="rgba(16,10,38,.7)"; c.lineWidth=1;
      c.strokeRect(wx2-unit*0.026*pr.p,wy2,unit*0.052*pr.p,vh*0.075*pr.p);
      if(zi%3===1&&pr.p>0.1){
        var neonCols=["#ff6b9d","#4dd8ff","#ffd166","#8affc1"];
        var ncol=neonCols[(zi+(s>0?2:0))%4];
        var nx2=cx+s*(unit*0.3*pr.p+unit*0.015), ny2=horizon-vh*0.42*pr.p;
        glow(c,GLOW_RED,nx2,ny2,vh*0.07*pr.p,0.5);
        c.fillStyle=ncol;
        rr(c,nx2-unit*0.018*pr.p,ny2,unit*0.036*pr.p,vh*0.13*pr.p,3); c.fill();
        if(pr.p>0.2) txt(c,"夜市吃喝玩樂"[(zi*2+(s>0?1:0))%6],nx2,ny2+vh*0.065*pr.p,
          Math.min(20,vh*0.075*pr.p),"#241a3a","center",900);
      }
      /* 牆面分隔線 + 店面暖光（攤位之間露出） */
      c.strokeStyle="rgba(120,100,190,.28)"; c.lineWidth=Math.max(1,1.6*pr.p);
      c.beginPath(); c.moveTo(wx2,horizon-vh*0.38*pr.p); c.lineTo(wx2,pr.gy); c.stroke();
      var shopW=unit*0.1*pr.p, shopH=vh*0.17*pr.p;
      c.fillStyle="rgba(255,196,110,"+(0.1+((zi*29)%10)/60).toFixed(3)+")";
      c.fillRect(wx2-shopW/2,pr.gy-shopH,shopW,shopH);
      c.fillStyle="rgba(255,240,210,.2)";
      c.fillRect(wx2-shopW/2,pr.gy-shopH,shopW,Math.max(1.5,vh*0.02*pr.p));
    }
  });
  /* 路面 */
  c.fillStyle=linGrad(c,0,horizon,0,vh,[[0,"#2c2154"],[0.45,"#211947"],[1,"#171136"]]);
  poly(c,[[cx-unit*0.055,horizon],[cx+unit*0.055,horizon],[cx+unit*0.62,vh*1.02],[cx-unit*0.62,vh*1.02]]); c.fill();
  /* 人行道邊 */
  [-1,1].forEach(function(s){
    c.fillStyle="rgba(255,217,138,.13)";
    poly(c,[[cx+s*unit*0.055,horizon],[cx+s*unit*0.085,horizon],
            [cx+s*unit*0.68,vh*1.02],[cx+s*unit*0.62,vh*1.02]]); c.fill();
  });
  /* 路面燈光倒影 + 中央虛線 */
  for(var zi2=0;zi2<16;zi2++){
    var wz=Math.floor(cam/4.5)*4.5+zi2*4.5;
    var dd=wz-cam; if(dd<-1||dd>60) continue;
    var pp=proj(dd,vw,vh);
    if(dd>2.5) glow(c,GLOW_WARM,cx,pp.gy,unit*0.13*pp.p,0.1);
    c.fillStyle="rgba(255,217,138,.5)";
    var dw=unit*0.014*pp.p+0.6, dh=vh*0.028*pp.p;
    c.fillRect(cx-dw/2,pp.gy-dh,dw,dh);
  }
  /* 燈籠串（遠）+ 實體排序繪製 */
  var entities=[];
  STALLS.forEach(function(st){ entities.push({d:st.z-cam,kind:"stall",st:st}); });
  crowd.forEach(function(person){ entities.push({d:person.z-cam,kind:"crowd",person:person}); });
  entities.push({d:STREET_END_Z-cam,kind:"arch"});
  entities.sort(function(a,b){return b.d-a.d;});
  /* 燈串先畫遠的 */
  drawLanternStrings(c,cam,vw,vh,t,10,70);
  entities.forEach(function(e){
    if(e.kind==="stall") drawStall(c,e.st,cam,vw,vh,t,opt.focusKey===e.st.key,opt.collectHits);
    else if(e.kind==="crowd") drawWalker(c,e.person,cam,vw,vh,t);
    else drawArch(c,cam,vw,vh,t,STREET_END_Z,"街尾到了",1,1);
  });
  /* 近處燈串從頭頂經過 */
  drawLanternStrings(c,cam,vw,vh,t,0.7,10);
  /* 景深霧 + 暗角 */
  var fog=linGrad(c,0,horizon-vh*0.16,0,horizon+vh*0.1,
    [[0,"rgba(24,18,54,0)"],[0.5,"rgba(24,18,54,.34)"],[1,"rgba(24,18,54,0)"]]);
  c.fillStyle=fog; c.fillRect(-30,horizon-vh*0.16,vw+60,vh*0.26);
  var vg=c.createRadialGradient(cx,vh*0.52,vh*0.42,cx,vh*0.52,vh*0.95);
  vg.addColorStop(0,"rgba(8,5,26,0)"); vg.addColorStop(1,"rgba(8,5,26,.5)");
  c.fillStyle=vg; c.fillRect(-30,-30,vw+60,vh+60);
  c.restore();
}
function drawLanternStrings(c,cam,vw,vh,t,dMin,dMax){
  var unit=Math.min(vw,vh*0.92), horizon=vh*0.385;
  for(var zi=0;zi<18;zi++){
    var wz=Math.floor((cam-4)/7.2)*7.2+zi*7.2+3.6;
    var d=wz-cam;
    if(d<dMin||d>dMax) continue;
    var pr=proj(d,vw,vh), p=pr.p;
    var yEdge=horizon-vh*0.34*p, xEdge=unit*0.52*p;
    var sag=vh*0.075*p;
    c.strokeStyle="rgba(12,8,32,.85)"; c.lineWidth=Math.max(1,2.2*p);
    c.beginPath(); c.moveTo(vw/2-xEdge,yEdge);
    c.quadraticCurveTo(vw/2,yEdge+sag*2,vw/2+xEdge,yEdge); c.stroke();
    for(var i=0;i<7;i++){
      var f=i/6, lx=vw/2-xEdge+f*xEdge*2;
      var ly=yEdge+Math.sin(f*Math.PI)*sag;
      if(i%2===0){
        var lrx=unit*0.03*p+1; lantern(c,lx,ly+lrx*1.5,lrx,lrx*1.38,1,t+zi*400+i*170);
      }else{
        glow(c,GLOW_WARM,lx,ly+vh*0.02*p,Math.min(unit*0.05*p+2,26),0.65);
        c.fillStyle="#ffe9a8"; ell(c,lx,ly+vh*0.02*p,unit*0.011*p+0.8,unit*0.014*p+0.8); c.fill();
      }
    }
  }
}

/* ---------- 聚焦攤位與資訊卡 ---------- */
function nearestStall(){
  var best=null,bd=1e9;
  STALLS.forEach(function(st){
    var dd=Math.abs((st.z-camZ)-5.6);
    if(dd<bd){bd=dd;best=st;}
  });
  return best;
}
function refreshFocus(force){
  var st=nearestStall();
  var changed=!focusStall||focusStall.key!==st.key;
  focusStall=st;
  if(changed||force){
    var name=st.isNpc?st.data.stall:st.data.name;
    $("focusSide").textContent=st.side<0?"左手邊":"右手邊";
    $("focusPos").textContent="第 "+(st.idx+1)+" / "+STALLS.length+" 攤";
    $("focusName").textContent=name;
    $("focusRule").textContent=st.isNpc
      ? st.data.name+"・"+st.data.role+"。沒有遊戲，來跟老闆聊聊天。"
      : st.data.rule;
    var stamp=$("focusStamp");
    var got=st.isNpc?!!state.npcDone[st.id]:!!state.stamps[st.id];
    stamp.textContent=st.isNpc?(got?"人情味 ♥":"聊天"):(got?"已蓋章":"未蓋章");
    stamp.className=got?"got":"";
    if(st.isNpc) stamp.classList.add("heart");
    $("focusBest").innerHTML=st.isNpc
      ? (state.npcDone[st.id]?"已經聊過天了，再聊一次也可以":"還沒跟"+st.data.name+"聊過天")
      : (state.best[st.id]!=null?"最佳成績 <b>"+st.data.fmt(state.best[st.id])+"</b>":"還沒玩過這一攤");
    $("enterBtn").textContent=st.isNpc?"跟老闆聊天":"進攤位玩";
  }
  $("posChip").textContent=camZ<1.5?"街口":(camZ>MAX_CAM-1.5?"街尾":"第"+(st.idx+1)+"/"+STALLS.length+"攤");
  $("streetProgress").style.width=(2+98*clamp(camZ/MAX_CAM,0,1))+"%";
  $("toStartBtn").classList.toggle("hidden",camZ<MAX_CAM-14);
  $("streetHint").classList.toggle("gone",camZ>2.5||introActive);
}
function updateTop(){
  var n=stampCount();
  var dots=document.querySelectorAll("#missionChip .dot");
  dots.forEach(function(d,i){ d.classList.toggle("on",i<Math.min(n,3)); });
  $("missionText").textContent=n>=3?"任務完成":"任務 "+n+"/3";
  $("passportBtn").textContent="護照 "+n+"/10";
}
function buildStreet(){ updateTop(); refreshFocus(true); }
function enterStall(key){
  var st=null;
  STALLS.forEach(function(s){ if(s.key===key) st=s; });
  if(!st) return;
  sfx("click");
  if(st.isNpc) openNpc(st.id); else openGame(st.id);
}
$("enterBtn").onclick=function(){ if(focusStall) enterStall(focusStall.key); };
$("toStartBtn").onclick=function(){ sfx("click"); walkTarget=0; camVel=0; };

/* ---------- 走路輸入：拖曳 / 滾輪 / 按住按鈕 / 點攤位 ---------- */
(function(){
  var dragging=false,lastY=0,startX=0,startY=0,startT=0,moved=0,lastMoveT=0;
  streetCv.addEventListener("pointerdown",function(e){
    dragging=true;moved=0;lastY=e.clientY;startX=e.clientX;startY=e.clientY;
    startT=performance.now();lastMoveT=startT;walkTarget=null;camVel=0;
    streetCv.setPointerCapture&&e.pointerId!=null&&streetCv.setPointerCapture(e.pointerId);
  });
  streetCv.addEventListener("pointermove",function(e){
    if(!dragging) return;
    var dy=e.clientY-lastY; lastY=e.clientY;
    moved+=Math.abs(dy);
    var dz=-dy*0.045;                       /* 上滑 = 往前走 */
    camZ=clamp(camZ+dz,0,MAX_CAM);
    var now=performance.now(), dt=Math.max(8,now-lastMoveT); lastMoveT=now;
    camVel=dz/(dt/1000);
  });
  function endDrag(e){
    if(!dragging) return; dragging=false;
    var quick=performance.now()-startT<420;
    if(moved<9&&quick&&e.clientX!=null){
      camVel=0;
      for(var i=hitRects.length-1;i>=0;i--){
        var r=hitRects[i];
        if(e.clientX>=r.x&&e.clientX<=r.x+r.w&&e.clientY>=r.y&&e.clientY<=r.y+r.h){
          if(r.d<=13) enterStall(r.key);
          else{
            var st=null;
            STALLS.forEach(function(s){ if(s.key===r.key) st=s; });
            if(st){ walkTarget=clamp(st.z-5.6,0,MAX_CAM); toast("走去"+(st.isNpc?st.data.stall:st.data.name)); }
          }
          return;
        }
      }
    }
    camVel=clamp(camVel,-14,14);
  }
  streetCv.addEventListener("pointerup",endDrag);
  streetCv.addEventListener("pointercancel",function(){dragging=false;camVel=0;});
  streetCv.addEventListener("wheel",function(e){
    e.preventDefault(); walkTarget=null;
    camZ=clamp(camZ+e.deltaY*0.02,0,MAX_CAM);
  },{passive:false});
  [["btnFwd",1],["btnBack",-1]].forEach(function(pair){
    var btn=$(pair[0]), pressT=0;
    function on(e){ e.preventDefault(); holdDir=pair[1]; walkTarget=null; camVel=0; pressT=performance.now(); }
    function off(e){
      if(holdDir!==pair[1]) return;
      holdDir=0;
      if(e&&e.type==="pointerup"&&performance.now()-pressT<280){
        walkTarget=clamp(camZ+pair[1]*3.6,0,MAX_CAM); /* 點按走一步，長按連續走 */
      }
    }
    btn.addEventListener("pointerdown",on);
    btn.addEventListener("pointerup",off);
    btn.addEventListener("pointerleave",off);
    btn.addEventListener("pointercancel",off);
    btn.addEventListener("contextmenu",function(e){e.preventDefault();});
  });
})();

/* ---------- 街道主迴圈 ---------- */
var lastFrameT=0;
function streetLoop(t){
  requestAnimationFrame(streetLoop);
  var dt=Math.min(0.05,lastFrameT?(t-lastFrameT)/1000:0.016); lastFrameT=t;
  if(introActive){ drawIntroFrame(t); return; }
  if(!streetActive) return;
  var before=camZ;
  if(holdDir!==0) camZ=clamp(camZ+holdDir*dt*8.5,0,MAX_CAM);
  else if(walkTarget!=null){
    var diff=walkTarget-camZ;
    camZ+=diff*Math.min(1,dt*3.2);
    if(Math.abs(diff)<0.05){ camZ=walkTarget; walkTarget=null; }
  }else if(Math.abs(camVel)>0.02){
    camZ=clamp(camZ+camVel*dt,0,MAX_CAM);
    camVel*=Math.pow(0.12,dt);              /* 慣性衰減 */
    if(camZ<=0||camZ>=MAX_CAM) camVel=0;
  }
  var speed=dt>0?Math.abs(camZ-before)/dt:0;
  bobPhase+=speed*dt*2.6;
  crowd.forEach(function(person){
    person.z+=person.dir*person.speed*dt;
    if(person.z>STREET_END_Z-2) person.dir=-1;
    if(person.z<2) person.dir=1;
  });
  drawStreetFrame(t,speed);
  refreshFocus(false);
}
function drawStreetFrame(t,speed){
  if(!viewW) resizeStreet();
  hitRects=[];
  var bobAmp=clamp((speed||0)*0.55,0,3.2);
  drawScene(sctx,viewW,viewH,camZ,t,{
    focusKey:focusStall?focusStall.key:null, collectHits:true,
    bob:Math.sin(bobPhase*2)*bobAmp, sway:Math.sin(bobPhase)*bobAmp*0.55 });
}

/* ---------- 入場動畫：燈籠亮起 → 穿過牌樓 → 街道展開 ---------- */

function initStreet(){
  resizeStreet();
  buildStreet();
  showView("street");
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced){
    introActive=false; $("intro").classList.add("hidden");
  }else{
    introActive=true; introStart=performance.now();
    fitCanvas(introCv);
    $("streetHint").classList.add("gone");
  }
  requestAnimationFrame(streetLoop);
}

function showView(name){
  $("streetView").classList.toggle("hidden",name!=="street");
  $("gameView").classList.toggle("hidden",name!=="game");
  $("npcView").classList.toggle("hidden",name!=="npc");
  streetActive = name==="street";
  if(streetActive){ resizeStreet(); refreshFocus(true); }
}
function goStreet(){ stopGame(); showView("street"); buildStreet(); }
