/* 今晚逛夜市 — 第一人稱透視街道：投影、走路輸入、聚焦卡、人群與場景繪製（RWD 視角） */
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
var CAM_START=2.8;
var camZ = CAM_START, camVel = 0, walkTarget = null, holdDir = 0;
var bobPhase = 0, focusStall = null, hitRects = [], streetActive = false;
var MAX_CAM = STALLS[STALLS.length-1].z - 3.2;
var streetCv = $("streetCanvas"), sctx = streetCv.getContext("2d");
var introCv = $("introCanvas"), ictx = introCv.getContext("2d");
var viewW = 0, viewH = 0, introActive = false, introStart = 0;
var crowd = [];
for(var ci=0;ci<6;ci++) crowd.push({
  z: 10+ci*15+Math.random()*6, lane:(ci%2?1:-1)*(0.13+Math.random()*0.08),
  dir: ci%3===0?1:-1, speed:0.55+Math.random()*0.5, phase:Math.random()*7,
  tone:["#372c63","#41336b","#2f3d63","#4a3763"][ci%4] });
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

function getStallSprite(st){
  if(STALL_SPRITES[st.id]){
    var oi=STALL_SPRITE_ORDER.indexOf(st.id);
    if(oi>=0){ STALL_SPRITE_ORDER.splice(oi,1); STALL_SPRITE_ORDER.push(st.id); }
    return STALL_SPRITES[st.id];
  }
  var cv=document.createElement("canvas"); cv.width=SPRITE_W; cv.height=SPRITE_H;
  var c=cv.getContext("2d");
  var vw=1600, vh=1800;
  var pr0=proj(0,vw,vh), unit=pr0.unit;
  var p=SPRITE_STALL_W/(unit*0.68);
  var d=9/p-9;
  var cx=vw/2+st.side*(0.27*unit*p*pr0.spread+SPRITE_STALL_W/2);
  var gy=pr0.horizon+(vh*0.98-pr0.horizon)*p;
  c.translate(SPRITE_CX-cx,SPRITE_GY-gy);
  ART_SPRITE_MODE=true;
  try{ drawStall(c,st,st.z-d,vw,vh,1200+st.idx*700,false,false,{sprite:true}); }
  finally{ ART_SPRITE_MODE=false; }
  STALL_SPRITES[st.id]=cv; STALL_SPRITE_ORDER.push(st.id);
  while(STALL_SPRITE_ORDER.length>8){
    var evict=STALL_SPRITE_ORDER.shift();
    delete STALL_SPRITES[evict];
  }
  return cv;
}
function vendorGeom(st,cx,w,h,counterY){
  var u=w/100;
  var px=cx+st.side*w*((st.id==="balloon"||st.id==="claw")?0.3:0.22);
  if(st.id==="artist") px=cx-w*0.06;
  return {u:u,px:px,py:counterY+h*0.06,pu:u*11};
}
function drawVendorLife(c,st,cx,w,h,counterY,t,isFocus,d){
  /* 只保留輕微眨眼（sprite 本體靜態）；不揮手、不抬手臂 */
  if(w<52) return;
  var vend=VENDORS[st.id]||{};
  if(vend.eyesClosed) return;               /* 笑眼老闆不用眨眼疊加 */
  var g=vendorGeom(st,cx,w,h,counterY), pu=g.pu;
  var hy=g.py-pu*2.55, ey=hy+pu*0.18;
  var cycle=((t*0.001+st.idx*0.83)%3.6);
  if(cycle<0.13){
    [-1,1].forEach(function(sd){
      var ex=g.px+sd*pu*0.42;
      c.fillStyle=vend.skin||"#f6c79b";
      ell(c,ex,ey,pu*0.27,pu*0.33); c.fill();
      c.strokeStyle="#2b1c12"; c.lineWidth=Math.max(1.2,pu*0.08); c.lineCap="round";
      c.beginPath(); c.arc(ex,ey-pu*0.1,pu*0.21,Math.PI*0.18,Math.PI*0.82); c.stroke();
    });
  }
}
function drawStallFx(c,st,cx,gy,w,h,counterY,t){
  /* 即時動態疊加：蒸氣 / 水光 / 燈條 / 招牌呼吸 / 音符 */
  var u=w/100, propsX=cx-st.side*w*0.16, propsY=counterY-h*0.015;
  var top=gy-h, signY=top+h*0.21+h*0.045;
  glow(c,GLOW_WARM,cx,signY+h*0.078,w*0.5,0.16+0.09*Math.sin(t*0.0026+st.idx*1.7));
  if(w<44) return;
  if(st.id==="tower") drawSteam(c,propsX-15*u,propsY-21*u,u*1.15,t,0.2,3);
  else if(st.id==="steak") drawSteam(c,propsX-4*u,propsY-17*u,u*1.3,t,0.55,4);
  else if(st.id==="tofu") drawSteam(c,propsX-13*u,propsY-21*u,u*1.2,t,0.8,3);
  else if(st.id==="treasure"||st.id==="shrimp"){
    for(var i=0;i<4;i++){
      var fx=propsX+Math.sin(t*0.0016+i*1.9+st.idx)*26*u;
      var fy=propsY-(6+((i*7)%9))*u;
      sparkle(c,fx,fy,(1.8+Math.sin(t*0.006+i*2)*0.7)*u,0.55);
    }
  }
  else if(st.id==="claw"){
    for(var j=0;j<7;j++){
      if((Math.floor(t*0.005)+j)%2===0)
        glow(c,GLOW_WARM,propsX-24*u+j*8*u,propsY-44*u,6*u,0.7);
    }
  }
  else if(st.id==="pinball"){
    var bx=propsX+Math.sin(t*0.0022)*14*u, by=propsY-24*u+Math.abs(Math.sin(t*0.0037))*12*u;
    celBall(c,bx,by,3.3*u,"#c9d2e0");
  }
  else if(st.id==="fortune"){
    glow(c,GLOW_COOL,propsX-8*u,propsY-20*u,18*u,0.4+0.22*Math.sin(t*0.0034));
    sparkle(c,propsX+16*u,propsY-32*u,2.6*u,0.6+0.35*Math.sin(t*0.007));
  }
  else if(st.id==="artist"){
    for(var k=0;k<3;k++){
      var ph=((t*0.00022)+k*0.34)%1;
      c.save(); c.globalAlpha=0.85*(1-ph);
      txt(c,k%2?"♫":"♪",propsX+(-20+k*18)*u+Math.sin(ph*7+k)*4*u,
          propsY-(34+ph*22)*u,(7+ph*3)*u,"#ffe9bd","center",900);
      c.restore();
    }
  }
  else if(st.id==="balloon"||st.id==="dice"||st.id==="pearls"||st.id==="rings"||st.id==="drink"){
    sparkle(c,propsX+Math.sin(t*0.0013+st.idx*2)*24*u,propsY-30*u,2.4*u,
            0.45+0.3*Math.sin(t*0.006+st.idx));
  }
}
var MENU_ITEMS={
  tower:["雞排 80","鹽酥雞 60","甜不辣 40"], treasure:["撈一次 50","公仔大獎","紅包加倍"],
  balloon:["10鏢 100","小球50分","大獎娃娃"], rings:["5圈 50","後排120","套中帶走"],
  pearls:["珍奶 60","珍珠現煮","少冰半糖"], shrimp:["釣蝦 100","現釣現烤","5次機會"],
  claw:["一次 10","大熊300","夾到帶走"], pinball:["5顆 50","100分格","換香腸"],
  steak:["牛排 150","五分熟","鐵板麵"], dice:["比大小","贏香腸","5回合"],
  tofu:["臭豆腐 60","泡菜自醃","辣醬特調"], fortune:["抽籤 50","看手相","命盤解析"],
  drink:["青草茶 30","冬瓜茶 30","不加香精"], artist:["點歌隨喜","打賞支持","老歌專場"]
};

/* ---------- 攤位本體 ---------- */
function drawStall(c,st,cam,vw,vh,t,isFocus,collectHits,opts){
  opts=opts||{};
  var d=st.z-cam;
  if(d<-2.6||d>62) return;
  var pr=proj(d,vw,vh), p=pr.p, unit=pr.unit;
  var w=unit*0.68*p, h=w*1.42;
  var cx=vw/2+st.side*(0.27*unit*p*pr.spread+w/2);
  var gy=pr.gy, top=gy-h;
  var u=w/100, color=st.data.color||st.data.awn||"#c94f4f";
  var innerX=cx-st.side*w/2, outerX=cx+st.side*w/2;
  var counterY=gy-h*0.34;
  if(collectHits&&d>-1) hitRects.push({key:st.key,d:d,x:cx-w/2,y:top,w:w,h:h});
  /* 地面影子 + 燈光倒影（sprite 模式不烤，街道即時畫） */
  if(!opts.sprite){
    c.fillStyle="rgba(6,4,20,.5)"; ell(c,cx,gy+h*0.015,w*0.62,h*0.045); c.fill();
    glow(c,GLOW_WARM,cx-st.side*w*0.18,gy+h*0.05,w*0.55,0.34);
    glow(c,GLOW_WARM,cx,top+h*0.3,w*0.72,0.5);
    /* 近中距離：貼預渲染 sprite + 即時動態疊加 */
    if(w>64){
      var spr=getStallSprite(st), sc=w/SPRITE_STALL_W;
      c.drawImage(spr,cx-SPRITE_CX*sc,gy-SPRITE_GY*sc,SPRITE_W*sc,SPRITE_H*sc);
      drawStallFx(c,st,cx,gy,w,h,counterY,t);
      drawVendorLife(c,st,cx,w,h,counterY,t,isFocus,d);
      if(isFocus){
        c.strokeStyle="rgba(255,217,138,"+(0.65+Math.sin(t*0.005)*0.3).toFixed(3)+")";
        c.lineWidth=Math.max(2,u*1.3);
        rr(c,cx-w*0.6,top-h*0.02,w*1.2,h*1.04,h*0.05); c.stroke();
        var ay=top-h*0.1+Math.sin(t*0.006)*h*0.018;
        c.fillStyle="#ffd98a";
        poly(c,[[cx-h*0.045,ay-h*0.055],[cx+h*0.045,ay-h*0.055],[cx,ay]]); c.fill();
        glow(c,GLOW_WARM,cx,ay-h*0.03,h*0.12,0.7);
      }
      if(d>16){
        c.fillStyle="rgba(26,20,58,"+Math.min(0.5,(d-16)*0.014).toFixed(3)+")";
        c.fillRect(cx-w*0.62,top-h*0.04,w*1.24,h*1.08);
      }
      return;
    }
  }
  /* 背牆與側面（景深） */
  c.fillStyle=linGrad(c,cx-w/2,top,cx+w/2,gy,[[0,shade(color,-0.62)],[1,shade(color,-0.78)]]);
  c.fillRect(cx-w/2,top+h*0.16,w,gy-top-h*0.16);
  c.fillStyle="rgba(255,240,210,.1)";
  for(var i=0;i<5;i++) c.fillRect(cx-w/2+w*(0.08+i*0.19),top+h*0.2,w*0.012,h*0.42);
  /* 攤內暖光池（統一光源：吊燈往下照）+ 背牆層架瓶罐 */
  glow(c,GLOW_WARM,cx,top+h*0.44,w*0.46,0.5);
  c.fillStyle="rgba(30,18,40,.45)";
  c.fillRect(cx-w*0.46,top+h*0.4,w*0.2,h*0.012);
  c.fillRect(cx+w*0.26,top+h*0.4,w*0.2,h*0.012);
  for(var sj=0;sj<6;sj++){
    var jx=cx+(sj<3?-0.42+(sj%3)*0.07:0.3+(sj%3)*0.07)*w;
    c.fillStyle=["rgba(255,180,110,.75)","rgba(160,220,255,.65)","rgba(255,150,170,.7)"][sj%3];
    rr(c,jx,top+h*0.355,w*0.045,h*0.045,w*0.01); c.fill();
    c.fillStyle="rgba(255,243,214,.85)"; c.fillRect(jx+w*0.008,top+h*0.345,w*0.029,h*0.012);
  }
  /* 菜單牌（真字，sprite 高解析下銳利） */
  if(w>52){
    var menuSide=(st.id==="balloon"||st.id==="claw")?-st.side:st.side;
    var menuX=cx+menuSide*w*0.34-w*0.075, menuY=top+h*0.255;
    c.fillStyle="rgba(255,247,232,.95)";
    rr(c,menuX,menuY,w*0.15,h*0.175,Math.max(3,u*1.2)); c.fill();
    ink(c,Math.max(1,u*0.6),0.5); rr(c,menuX,menuY,w*0.15,h*0.175,Math.max(3,u*1.2)); c.stroke();
    c.fillStyle=shade(color,-0.1); c.fillRect(menuX,menuY,w*0.15,h*0.04);
    txt(c,"菜單",menuX+w*0.075,menuY+h*0.021,h*0.028,"#fff3d6","center",900);
    var items=MENU_ITEMS[st.id]||[];
    for(var m=0;m<items.length;m++)
      txt(c,items[m],menuX+w*0.075,menuY+h*(0.074+m*0.042),h*0.026,shade(color,-0.35),"center",800);
  }
  /* 老闆 */
  var vend=VENDORS[st.id]||{shirt:color,apron:true,hairStyle:"short"};
  var px=cx+st.side*w*((st.id==="balloon"||st.id==="claw")?0.3:0.22), py=counterY+h*0.06;
  if(st.id==="artist"){ px=cx-w*0.06; }
  if(w>34){
    var vo={}; for(var vk in vend) vo[vk]=vend[vk];
    vo.propSide=-st.side;                   /* 道具拿在靠街道那隻手 */
    drawPerson(c,px,py,u*11,vo);
  }
  if(st.id==="artist"&&w>34) drawGuitar(c,px+u*7,py-u*4,u*2.6,-0.52);
  /* 攤台側面 + 台面 */
  c.fillStyle=shade(color,-0.45);
  poly(c,[[innerX,counterY],[innerX-st.side*w*0.17,counterY-h*0.045],
          [innerX-st.side*w*0.17,gy-h*0.03],[innerX,gy]]); c.fill();
  c.fillStyle=linGrad(c,cx,counterY-h*0.05,cx,counterY+h*0.02,[[0,"#c9d2de"],[0.5,"#8b95a5"],[1,"#5d6675"]]);
  poly(c,[[cx-w/2,counterY],[innerX-st.side*w*0.17,counterY-h*0.045],
          [outerX,counterY-h*0.045],[cx+w/2,counterY]]); c.fill();
  /* 擺設道具 */
  if(w>30) drawProps(c,st.id,cx-st.side*w*0.16,counterY-h*0.015,u,t,color);
  /* 攤台正面：木紋 + 布簾橫幅 */
  c.fillStyle=linGrad(c,cx-w/2,counterY,cx+w/2,gy,[[0,"#8a5a33"],[0.5,"#74492a"],[1,"#57351e"]]);
  c.fillRect(cx-w/2,counterY,w,gy-counterY);
  c.strokeStyle="rgba(60,36,16,.55)"; c.lineWidth=Math.max(1,u*0.7);
  for(i=1;i<6;i++){ c.beginPath(); c.moveTo(cx-w/2+w*i/6,counterY+2); c.lineTo(cx-w/2+w*i/6,gy-2); c.stroke(); }
  c.fillStyle=linGrad(c,cx,counterY,cx,counterY+h*0.13,[[0,shade(color,0.18)],[1,shade(color,-0.22)]]);
  c.fillRect(cx-w/2,counterY,w,h*0.13);
  /* 布簾下緣波浪 + 木紋 + 踢腳板 */
  c.fillStyle=shade(color,-0.3);
  for(i=0;i<10;i++){
    c.beginPath(); c.ellipse(cx-w/2+(i+0.5)*w/10,counterY+h*0.13,w/20,h*0.016,0,0,Math.PI); c.fill();
  }
  c.strokeStyle="rgba(46,26,12,.4)"; c.lineWidth=Math.max(0.8,u*0.45);
  for(i=0;i<7;i++){
    c.beginPath();
    c.moveTo(cx-w/2+w*(0.06+i*0.14),counterY+h*0.17);
    c.quadraticCurveTo(cx-w/2+w*(0.1+i*0.14),gy-h*0.1,cx-w/2+w*(0.06+i*0.14),gy-h*0.03);
    c.stroke();
  }
  c.fillStyle="rgba(24,14,34,.55)"; c.fillRect(cx-w/2,gy-h*0.035,w,h*0.035);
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
  ink(c,Math.max(1.2,u*0.8),0.5);
  poly(c,[[cx-w*0.58,awnBot],[cx-w*0.46,awnTop],[cx+w*0.46,awnTop],[cx+w*0.58,awnBot]]);
  c.stroke();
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
  /* 直式招牌（朝街道突出，台灣夜市標誌性元素） */
  if(w>56){
    var vsX=innerX-st.side*u*4.5, vsY=awnBot+h*0.03, vsW=u*11, vsH=h*0.36;
    glow(c,GLOW_WARM,vsX,vsY+vsH/2,vsH*0.55,0.4);
    c.strokeStyle="rgba(20,14,40,.85)"; c.lineWidth=Math.max(1.2,u*0.7);
    c.beginPath(); c.moveTo(vsX,awnBot-h*0.01); c.lineTo(vsX,vsY); c.stroke();
    c.fillStyle=linGrad(c,vsX-vsW/2,vsY,vsX+vsW/2,vsY,
      [[0,shade(color,0.22)],[0.5,color],[1,shade(color,-0.3)]]);
    rr(c,vsX-vsW/2,vsY,vsW,vsH,vsW*0.28); c.fill();
    ink(c,Math.max(1.2,u*0.8),0.55); rr(c,vsX-vsW/2,vsY,vsW,vsH,vsW*0.28); c.stroke();
    c.strokeStyle="rgba(255,243,214,.85)"; c.lineWidth=Math.max(1,u*0.55);
    rr(c,vsX-vsW/2+u*1.3,vsY+u*1.3,vsW-u*2.6,vsH-u*2.6,vsW*0.2); c.stroke();
    var vname=st.isNpc?st.data.stall:st.data.name;
    var vchars=vname.replace("・","").slice(0,4);
    for(var vi=0;vi<vchars.length;vi++)
      txt(c,vchars[vi],vsX,vsY+vsH*(0.16+vi*0.23),vsW*0.62,"#fff3d6","center",900);
    c.fillStyle="#ffe9a8"; ell(c,vsX,vsY+vsH-u*2.2,u*1.5,u*1.5); c.fill();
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

/* ---------- 牌樓（入場 / 街尾共用） ---------- */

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

/* ---------- 人群剪影（Q 版比例：大圓頭、豆子身、短手腳） ---------- */
function drawWalker(c,person,cam,vw,vh,t){
  var d=person.z-cam;
  if(d<1.8||d>58) return;
  var pr=proj(d,vw,vh), p=pr.p;
  var hgt=vh*0.26*p, x=vw/2+person.lane*pr.unit*p*pr.spread;
  var bobY=Math.abs(Math.sin(t*0.007+person.phase))*hgt*0.03;
  var gy=pr.gy-bobY, u=hgt/100;
  c.save();
  c.globalAlpha=clamp(1.15-d*0.016,0.35,0.95);
  c.fillStyle="rgba(6,4,20,.45)"; ell(c,x,pr.gy,hgt*0.2,hgt*0.028); c.fill();
  c.fillStyle=person.tone; c.strokeStyle=person.tone; c.lineCap="round";
  var swing=Math.sin(t*0.007+person.phase);
  c.lineWidth=u*10;                          /* 短腿 */
  c.beginPath(); c.moveTo(x-u*5,gy-hgt*0.34); c.lineTo(x-u*5+swing*u*10,gy); c.stroke();
  c.beginPath(); c.moveTo(x+u*5,gy-hgt*0.34); c.lineTo(x+u*5-swing*u*10,gy); c.stroke();
  c.lineWidth=u*8.5;                         /* 短手臂 */
  c.beginPath(); c.moveTo(x-u*15,gy-hgt*0.6); c.lineTo(x-u*19-swing*u*7,gy-hgt*0.36); c.stroke();
  c.beginPath(); c.moveTo(x+u*15,gy-hgt*0.6); c.lineTo(x+u*19+swing*u*7,gy-hgt*0.36); c.stroke();
  c.beginPath();                             /* 豆子身 */
  c.moveTo(x-u*16,gy-hgt*0.62);
  c.quadraticCurveTo(x-u*17,gy-hgt*0.72,x-u*8,gy-hgt*0.73);
  c.lineTo(x+u*8,gy-hgt*0.73);
  c.quadraticCurveTo(x+u*17,gy-hgt*0.72,x+u*16,gy-hgt*0.62);
  c.quadraticCurveTo(x+u*15,gy-hgt*0.34,x+u*11,gy-hgt*0.3);
  c.quadraticCurveTo(x,gy-hgt*0.24,x-u*11,gy-hgt*0.3);
  c.quadraticCurveTo(x-u*15,gy-hgt*0.34,x-u*16,gy-hgt*0.62);
  c.closePath(); c.fill();
  ell(c,x,gy-hgt*0.83,u*17.5,u*16.5); c.fill();   /* 大圓頭 */
  c.strokeStyle="rgba(255,190,110,.5)"; c.lineWidth=Math.max(1,u*2.2);
  c.beginPath(); c.arc(x,gy-hgt*0.83,u*17.5,-0.9,0.9); c.stroke();
  c.beginPath(); c.moveTo(x+u*15,gy-hgt*0.64); c.lineTo(x+u*12,gy-hgt*0.34); c.stroke();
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
  /* 兩側建築牆面（隨寬高比往兩側展開） */
  var prS=proj(0,vw,vh), unit=prS.unit, spread=prS.spread;
  [-1,1].forEach(function(s){
    c.fillStyle=linGrad(c,cx+s*unit*0.24,0,cx+s*vw*0.62,0,
      s<0?[[0,"#241a4d"],[1,"#120e30"]]:[[0,"#241a4d"],[1,"#120e30"]]);
    poly(c,[[cx+s*unit*0.05*spread,horizon-vh*0.13],[cx+s*vw*0.62,vh*0.14],
            [cx+s*vw*0.62,vh*1.02],[cx+s*unit*0.42*spread,vh*1.02]]); c.fill();
    c.strokeStyle="rgba(255,217,138,.14)"; c.lineWidth=1.4;
    for(var hl=0;hl<5;hl++){
      var hy=horizon-vh*0.1+hl*vh*0.16;
      c.beginPath(); c.moveTo(cx+s*unit*0.055*spread,hy); c.lineTo(cx+s*vw*0.62,hy+vh*0.24); c.stroke();
    }
    /* 牆面窗格（透視列） */
    for(var zi=0;zi<9;zi++){
      var dz=zi*7.2+3.5-(cam%(7.2));
      var pr=proj(dz+((cam/7.2)%1)*0,vw,vh);
      var wx2=cx+s*(unit*0.44*pr.p*spread), wy2=horizon-vh*0.34*pr.p;
      if(pr.p<0.06) continue;
      c.fillStyle="rgba(255,214,140,"+(0.2+((zi*37)%10)/34).toFixed(3)+")";
      c.fillRect(wx2-unit*0.026*pr.p,wy2,unit*0.052*pr.p,vh*0.075*pr.p);
      c.strokeStyle="rgba(16,10,38,.7)"; c.lineWidth=1;
      c.strokeRect(wx2-unit*0.026*pr.p,wy2,unit*0.052*pr.p,vh*0.075*pr.p);
      if(zi%3===1&&pr.p>0.1){
        var neonCols=["#ff6b9d","#4dd8ff","#ffd166","#8affc1"];
        var ncol=neonCols[(zi+(s>0?2:0))%4];
        var nx2=cx+s*(unit*0.39*pr.p*spread), ny2=horizon-vh*0.42*pr.p;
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
      c.fillStyle="rgba(255,196,110,"+(0.05+((zi*29)%10)/110).toFixed(3)+")";
      c.fillRect(wx2-shopW/2,pr.gy-shopH,shopW,shopH);
      c.fillStyle="rgba(255,240,210,.2)";
      c.fillRect(wx2-shopW/2,pr.gy-shopH,shopW,Math.max(1.5,vh*0.02*pr.p));
    }
  });
  /* 路面（加寬：淨空走道明顯變寬，攤位退到兩側人行道後） */
  c.fillStyle=linGrad(c,0,horizon,0,vh,[[0,"#2c2154"],[0.45,"#211947"],[1,"#171136"]]);
  poly(c,[[cx-unit*0.015*spread,horizon],[cx+unit*0.015*spread,horizon],
          [cx+unit*0.32*spread,vh*1.02],[cx-unit*0.32*spread,vh*1.02]]); c.fill();
  /* 人行道（路面與攤位之間的緩衝帶） */
  [-1,1].forEach(function(s){
    c.fillStyle="rgba(255,217,138,.045)";
    poly(c,[[cx+s*unit*0.015*spread,horizon],[cx+s*unit*0.02*spread,horizon],
            [cx+s*unit*0.38*spread,vh*1.02],[cx+s*unit*0.32*spread,vh*1.02]]); c.fill();
    c.strokeStyle="rgba(255,217,138,.13)"; c.lineWidth=1.4;
    c.beginPath(); c.moveTo(cx+s*unit*0.015*spread,horizon);
    c.lineTo(cx+s*unit*0.32*spread,vh*1.02); c.stroke();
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
  /* 前景失焦光斑（景深最前層，低透明度不擋攤位） */
  glow(c,GLOW_RED,-vw*0.04,vh*0.3,vh*0.13,0.16+0.04*Math.sin(t*0.002));
  glow(c,GLOW_WARM,vw*1.04,vh*0.42,vh*0.15,0.15+0.04*Math.cos(t*0.0017));
  glow(c,GLOW_WARM,vw*0.06,vh*0.78,vh*0.1,0.1);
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
  var pr0=proj(0,vw,vh), unit=pr0.unit, horizon=pr0.horizon;
  for(var zi=0;zi<18;zi++){
    var wz=Math.floor((cam-4)/7.2)*7.2+zi*7.2+3.6;
    var d=wz-cam;
    if(d<dMin||d>dMax) continue;
    var pr=proj(d,vw,vh), p=pr.p;
    var yEdge=horizon-vh*0.3*p, xEdge=unit*0.4*p*pr0.spread;
    var sag=vh*0.075*p;
    c.strokeStyle="rgba(12,8,32,.85)"; c.lineWidth=Math.max(1,2.2*p);
    c.beginPath(); c.moveTo(vw/2-xEdge,yEdge);
    c.quadraticCurveTo(vw/2,yEdge+sag*2,vw/2+xEdge,yEdge); c.stroke();
    for(var i=0;i<7;i++){
      var f=i/6, lx=vw/2-xEdge+f*xEdge*2;
      var ly=yEdge+Math.sin(f*Math.PI)*sag;
      if(i%2===0){
        var lrx=unit*0.03*p+1;
        lantern(c,lx,ly+lrx*1.5,lrx,lrx*1.38,0.92+0.08*Math.sin(t*0.005+zi*2+i),t+zi*400+i*170);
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
    var dd=Math.abs((st.z-camZ)-FOCUS_D);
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
  var mb=$("moveBtns");
  if(st.side>0){ mb.style.right="auto"; mb.style.left="max(12px,calc(50% - 352px))"; }
  else{ mb.style.left="auto"; mb.style.right="max(12px,calc(50% - 352px))"; }
  $("posChip").textContent=camZ<CAM_START+0.6?"街口":(camZ>MAX_CAM-1.5?"街尾":"第"+(st.idx+1)+"/"+STALLS.length+"攤");
  $("streetProgress").style.width=(2+98*clamp(camZ/MAX_CAM,0,1))+"%";
  $("toStartBtn").classList.toggle("hidden",camZ<MAX_CAM-14);
  $("streetHint").classList.toggle("gone",camZ>CAM_START+2.7||introActive);
}
function updateTop(){
  var n=stampCount();
  var dots=document.querySelectorAll("#missionChip .dot");
  dots.forEach(function(d,i){ d.classList.toggle("on",i<Math.min(n,3)); });
  $("missionText").textContent=n>=3?"任務完成":"任務 "+n+"/3";
  $("passportBtn").textContent="護照 "+n+"/10";
}
function buildStreet(){
  updateTop(); refreshFocus(true);
  var fine=window.matchMedia&&window.matchMedia("(pointer:fine)").matches;
  $("streetHint").textContent=fine
    ? "拖曳或滾輪往前走，左右兩邊都是攤位"
    : "上滑往前走，左右兩邊都是攤位";
}
function enterStall(key){
  var st=null;
  STALLS.forEach(function(s){ if(s.key===key) st=s; });
  if(!st) return;
  sfx("click");
  if(st.isNpc) openNpc(st.id); else openGame(st.id);
}
$("enterBtn").onclick=function(){ if(focusStall) enterStall(focusStall.key); };
$("toStartBtn").onclick=function(){ sfx("click"); walkTarget=CAM_START; camVel=0; };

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
            if(st){ walkTarget=clamp(st.z-FOCUS_D,0,MAX_CAM); toast("走去"+(st.isNpc?st.data.stall:st.data.name)); }
          }
          return;
        }
      }
    }
    camVel=clamp(camVel,-14,14);
  }
  streetCv.addEventListener("pointerup",endDrag);
  streetCv.addEventListener("pointercancel",function(){dragging=false;camVel=0;});
  window.addEventListener("keydown",function(e){
    if(!streetActive||introActive) return;
    if(e.key==="ArrowUp"||e.key==="w"||e.key==="W"){ holdDir=1; walkTarget=null; camVel=0; e.preventDefault(); }
    else if(e.key==="ArrowDown"||e.key==="s"||e.key==="S"){ holdDir=-1; walkTarget=null; camVel=0; e.preventDefault(); }
  });
  window.addEventListener("keyup",function(e){
    if((e.key==="ArrowUp"||e.key==="w"||e.key==="W")&&holdDir===1) holdDir=0;
    if((e.key==="ArrowDown"||e.key==="s"||e.key==="S")&&holdDir===-1) holdDir=0;
  });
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
