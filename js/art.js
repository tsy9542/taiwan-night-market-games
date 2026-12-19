/* 今晚逛夜市 — 美術系統：色票、描邊、cel shading、sprite 快取 */
"use strict";

/* ================= 美術系統（style guide） =================
   參考開源 2D 遊戲（Phaser / PixiJS 生態）讓畫面精緻的普遍管線：
   1) 先定 style guide：統一色票（深藍夜空、暖黃燈光、燈籠紅、木頭棕、
      奶油白）+ 暖棕粗描邊 + cel shading 明暗面，所有攤位共用。
   2) 統一光源：光從攤位吊燈／上方來，物件有亮面、明確陰影、暖色 rim。
   3) Sprite 化：每攤正面（結構＋招牌＋擺設＋老闆）預渲染到 1024px
      offscreen canvas 快取，街道依透視縮放貼上，細節密又不卡。
   4) 分層景深：夜空 → 遠景建築霓虹 → 遠攤（藍灰霧氣）→ 近攤與人群
      → 前景燈串光暈，最後暖色光暈 + vignette 融合。
   5) Juice：老闆輕眨眼、蒸氣、水面波光、招牌呼吸、燈泡微閃（不揮手）。
   6) 解析度：DPR 上限 2.5，sprite 本身高解析，縮放不糊、招牌字銳利。 */
var PAL={night:"#171238",night2:"#241a52",lamp:"#ffd98a",lantern:"#e4572e",
         wood:"#8a5a33",cream:"#fff3d6",ink:"#3a2418"};
var ART_SPRITE_MODE=false; /* 預渲染 sprite 時關閉即時蒸氣，改由街道疊加 */
function ink(c,w,a){ c.strokeStyle="rgba(58,36,24,"+(a==null?0.55:a)+")"; c.lineWidth=w; }
function softShadow(c,x,y,rx,ry,a){
  c.fillStyle="rgba(10,6,28,"+(a==null?0.35:a)+")"; ell(c,x,y,rx,ry); c.fill();
}
function celBall(c,x,y,r,color){
  /* cel shading 球體：左上亮面、中間色、右下陰影 + 描邊 + 高光 + rim */
  var gr=c.createRadialGradient(x-r*0.38,y-r*0.42,r*0.15,x,y,r*1.08);
  gr.addColorStop(0,shade(color,0.55)); gr.addColorStop(0.55,color);
  gr.addColorStop(1,shade(color,-0.38));
  c.fillStyle=gr; ell(c,x,y,r,r); c.fill();
  ink(c,Math.max(1,r*0.07),0.5); ell(c,x,y,r,r); c.stroke();
  c.fillStyle="rgba(255,255,255,.8)"; ell(c,x-r*0.36,y-r*0.44,r*0.2,r*0.3); c.fill();
  c.strokeStyle="rgba(255,217,138,.55)"; c.lineWidth=Math.max(1,r*0.09); c.lineCap="round";
  c.beginPath(); c.arc(x,y,r*0.93,Math.PI*0.15,Math.PI*0.55); c.stroke();
}
function sparkle(c,x,y,s,a){
  c.save(); c.globalAlpha=a==null?0.9:a; c.fillStyle="#fff3d6";
  c.beginPath();
  c.moveTo(x,y-s); c.quadraticCurveTo(x,y,x+s,y); c.quadraticCurveTo(x,y,x,y+s);
  c.quadraticCurveTo(x,y,x-s,y); c.quadraticCurveTo(x,y,x,y-s);
  c.fill(); c.restore();
}
function drawTreasureItem(c,type,x,y,r,t){
  /* 撈寶物件 sprite 化畫法：每種寶物都是具體物件，不是色圓 + 字 */
  softShadow(c,x,y+r*0.92,r*0.8,r*0.22,0.28);
  if(type.name==="公仔"){
    plushBall(c,x,y,r*0.92,"#f2c14e");
    c.fillStyle="#e4572e";
    poly(c,[[x-r*0.42,y-r*0.78],[x-r*0.3,y-r*1.12],[x-r*0.08,y-r*0.86],
            [x+r*0.12,y-r*1.16],[x+r*0.3,y-r*0.86],[x+r*0.44,y-r*1.1],[x+r*0.44,y-r*0.74]]);
    c.fill(); ink(c,Math.max(1,r*0.06),0.45); c.stroke();
  }else if(type.name==="紅包"){
    c.fillStyle=linGrad(c,x-r*0.7,y-r,x+r*0.7,y+r,[[0,"#f0564a"],[1,"#b92e26"]]);
    rr(c,x-r*0.68,y-r*0.95,r*1.36,r*1.9,r*0.16); c.fill();
    ink(c,Math.max(1.2,r*0.07),0.5); rr(c,x-r*0.68,y-r*0.95,r*1.36,r*1.9,r*0.16); c.stroke();
    c.strokeStyle="rgba(255,217,138,.9)"; c.lineWidth=Math.max(1.2,r*0.08);
    rr(c,x-r*0.5,y-r*0.78,r,r*1.56,r*0.12); c.stroke();
    c.fillStyle="#ffd166"; ell(c,x,y,r*0.42,r*0.42); c.fill();
    txt(c,"福",x,y+1,r*0.52,"#8e2f22","center",900);
  }else if(type.name==="雞排"){
    chickenPiece(c,x,y,r*1.9,r*1.25,-0.12);
  }else if(type.name==="珍奶"){
    teaCup(c,x,y+r*0.95,r*0.72,r*1.85);
  }else if(type.name==="空罐"){
    c.fillStyle=linGrad(c,x-r*0.6,y,x+r*0.6,y,[[0,"#e6ecf3"],[0.45,"#9aa9bc"],[1,"#5d6a7d"]]);
    rr(c,x-r*0.58,y-r*0.85,r*1.16,r*1.7,r*0.18); c.fill();
    ink(c,Math.max(1,r*0.06),0.5); rr(c,x-r*0.58,y-r*0.85,r*1.16,r*1.7,r*0.18); c.stroke();
    c.fillStyle="#c9d2e0"; ell(c,x,y-r*0.85,r*0.58,r*0.2); c.fill();
    c.fillStyle="#7d8a9c"; ell(c,x,y-r*0.85,r*0.3,r*0.11); c.fill();
    c.fillStyle="#4d96ff"; c.fillRect(x-r*0.58,y-r*0.25,r*1.16,r*0.62);
    txt(c,"汽水",x,y+r*0.07,r*0.42,"#fff7e8","center",900);
    c.fillStyle="rgba(255,255,255,.55)"; c.fillRect(x-r*0.42,y-r*0.7,r*0.2,r*1.4);
  }else{ /* 炸彈 */
    celBall(c,x,y+r*0.12,r*0.88,"#39404d");
    c.fillStyle="#8a5a33"; rr(c,x-r*0.3,y-r*0.98,r*0.6,r*0.34,r*0.1); c.fill();
    ink(c,Math.max(1,r*0.06),0.5); rr(c,x-r*0.3,y-r*0.98,r*0.6,r*0.34,r*0.1); c.stroke();
    c.strokeStyle="#d9b878"; c.lineWidth=Math.max(1.6,r*0.11); c.lineCap="round";
    c.beginPath(); c.moveTo(x,y-r*0.95);
    c.quadraticCurveTo(x+r*0.55,y-r*1.35,x+r*0.85,y-r*1.05); c.stroke();
    sparkle(c,x+r*0.9,y-r*1.02,r*(0.34+0.12*Math.sin((t||0)*0.02)),0.95);
    txt(c,"!",x,y+r*0.16,r*0.72,"#ffd166","center",900);
  }
}
function drawPrizeItem(c,x,y,s,kind,color,label){
  /* 套圈圈獎品：瓶子 / 禮物盒 / 娃娃 / 玩具車，統一描邊與陰影 */
  softShadow(c,x,y+s*0.95,s*0.85,s*0.2,0.3);
  if(kind===0){ /* 瓶子 */
    c.fillStyle=linGrad(c,x-s*0.5,y,x+s*0.5,y,[[0,shade(color,0.35)],[0.5,color],[1,shade(color,-0.35)]]);
    rr(c,x-s*0.48,y-s*0.55,s*0.96,s*1.5,s*0.2); c.fill();
    c.fillRect(x-s*0.2,y-s*1.05,s*0.4,s*0.55);
    ink(c,Math.max(1,s*0.07),0.5); rr(c,x-s*0.48,y-s*0.55,s*0.96,s*1.5,s*0.2); c.stroke();
    c.fillStyle="#f2c14e"; rr(c,x-s*0.24,y-s*1.22,s*0.48,s*0.24,s*0.07); c.fill();
    c.fillStyle="#fff3d6"; rr(c,x-s*0.34,y-s*0.2,s*0.68,s*0.72,s*0.1); c.fill();
    txt(c,label,x,y+s*0.17,s*0.52,"#7a2d12","center",900);
    c.fillStyle="rgba(255,255,255,.5)"; c.fillRect(x-s*0.36,y-s*0.45,s*0.18,s*1.25);
  }else if(kind===1){ /* 禮物盒 */
    c.fillStyle=linGrad(c,x,y-s*0.7,x,y+s,[[0,shade(color,0.25)],[1,shade(color,-0.3)]]);
    rr(c,x-s*0.72,y-s*0.35,s*1.44,s*1.3,s*0.12); c.fill();
    ink(c,Math.max(1,s*0.07),0.5); rr(c,x-s*0.72,y-s*0.35,s*1.44,s*1.3,s*0.12); c.stroke();
    c.fillStyle=shade(color,-0.12); rr(c,x-s*0.8,y-s*0.72,s*1.6,s*0.42,s*0.1); c.fill();
    ink(c,Math.max(1,s*0.06),0.45); rr(c,x-s*0.8,y-s*0.72,s*1.6,s*0.42,s*0.1); c.stroke();
    c.fillStyle="#ffd166"; c.fillRect(x-s*0.13,y-s*0.72,s*0.26,s*1.67);
    ell(c,x-s*0.3,y-s*0.88,s*0.3,s*0.18); c.fill();
    ell(c,x+s*0.3,y-s*0.88,s*0.3,s*0.18); c.fill();
    txt(c,label,x,y+s*0.55,s*0.5,"#fff7e8","center",900);
  }else if(kind===2){ /* 娃娃 */
    plushBall(c,x,y,s*0.95,color);
    c.fillStyle="#e04a4a"; rr(c,x-s*0.42,y+s*0.62,s*0.84,s*0.42,s*0.12); c.fill();
    txt(c,label,x,y+s*0.84,s*0.4,"#fff7e8","center",900);
  }else{ /* 玩具車 */
    c.fillStyle=linGrad(c,x,y-s*0.6,x,y+s*0.7,[[0,shade(color,0.3)],[1,shade(color,-0.3)]]);
    rr(c,x-s*0.85,y-s*0.05,s*1.7,s*0.62,s*0.2); c.fill();
    poly(c,[[x-s*0.5,y-s*0.05],[x-s*0.28,y-s*0.62],[x+s*0.34,y-s*0.62],[x+s*0.58,y-s*0.05]]);
    c.fill();
    ink(c,Math.max(1,s*0.07),0.5); rr(c,x-s*0.85,y-s*0.05,s*1.7,s*0.62,s*0.2); c.stroke();
    c.fillStyle="#bfe3ff";
    poly(c,[[x-s*0.34,y-s*0.12],[x-s*0.18,y-s*0.5],[x+s*0.02,y-s*0.5],[x+s*0.02,y-s*0.12]]); c.fill();
    poly(c,[[x+s*0.1,y-s*0.12],[x+s*0.1,y-s*0.5],[x+s*0.3,y-s*0.5],[x+s*0.46,y-s*0.12]]); c.fill();
    [-0.52,0.52].forEach(function(wx){
      c.fillStyle="#2b2b33"; ell(c,x+wx*s,y+s*0.58,s*0.27,s*0.27); c.fill();
      c.fillStyle="#cfd6e4"; ell(c,x+wx*s,y+s*0.58,s*0.12,s*0.12); c.fill();
    });
    txt(c,label,x,y+s*0.28,s*0.42,"#fff7e8","center",900);
  }
}
/* 各攤補充細節（在 drawProps 之上疊加，逐攤對照清單） */
function drawPropsExtra(c,id,x,y,u,t,color){
  var i;
  if(id==="tower"){
    /* 紙袋 + 夾子 */
    c.fillStyle=linGrad(c,x-26*u,y-11*u,x-19*u,y,[[0,"#e8cf9e"],[1,"#c9a75e"]]);
    poly(c,[[x-26*u,y-10*u],[x-19*u,y-10*u],[x-19.8*u,y],[x-25.2*u,y]]); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); c.stroke();
    c.fillStyle="#d9bd85"; c.fillRect(x-26*u,y-12.2*u,7*u,2.6*u);
    txt(c,"雞",x-22.5*u,y-5*u,4.8*u,"#8e2f22","center",900);
    c.strokeStyle="#cfd6e4"; c.lineWidth=Math.max(1.2,u*0.85); c.lineCap="round";
    c.beginPath(); c.moveTo(x+1*u,y-23*u); c.lineTo(x-9*u,y-15.5*u); c.stroke();
    c.beginPath(); c.moveTo(x+3.6*u,y-24*u); c.lineTo(x-7*u,y-14.6*u); c.stroke();
    c.fillStyle="#e04a4a"; ell(c,x+2.3*u,y-24*u,2*u,1.5*u); c.fill();
    sparkle(c,x-22*u,y-23*u,2.6*u,0.8);
  }
  else if(id==="treasure"){
    /* 獎品架 */
    c.strokeStyle="#8a5a33"; c.lineWidth=Math.max(1.4,u*1.1); c.lineCap="round";
    c.beginPath(); c.moveTo(x-33*u,y-19*u); c.lineTo(x-33*u,y-25*u);
    c.moveTo(x+33*u,y-19*u); c.lineTo(x+33*u,y-25*u); c.stroke();
    c.fillStyle=linGrad(c,x,y-27*u,x,y-23*u,[[0,"#a06a3a"],[1,"#6e4423"]]);
    rr(c,x-36*u,y-26.5*u,72*u,3.4*u,1.2*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); rr(c,x-36*u,y-26.5*u,72*u,3.4*u,1.2*u); c.stroke();
    plushBall(c,x-24*u,y-30.3*u,3.8*u,"#f2c6d8");
    c.fillStyle="#e04a4a"; rr(c,x-8*u,y-33.5*u,6.4*u,7*u,1*u); c.fill();
    txt(c,"福",x-4.8*u,y-30*u,4.2*u,"#ffd166","center",900);
    plushBall(c,x+9*u,y-30.3*u,3.8*u,"#a8c8ec");
    c.fillStyle="#ffd166"; ell(c,x+23*u,y-29.4*u,4.6*u,3*u); c.fill();
    txt(c,"金",x+23*u,y-29.4*u,4*u,"#7a2d12","center",900);
    sparkle(c,x-14*u,y-24*u,2.4*u,0.75); sparkle(c,x+18*u,y-22*u,2*u,0.6);
  }
  else if(id==="balloon"){
    /* 獎品娃娃 + 插在板上的飛鏢 */
    plushBall(c,x-29*u,y-6*u,6.4*u,"#c98a5b");
    plushBall(c,x+29*u,y-6*u,6.4*u,"#b5e3b8");
    c.fillStyle="#e04a4a"; rr(c,x-33*u,y-2.6*u,8*u,3.4*u,1*u); c.fill();
    txt(c,"大獎",x-29*u,y-0.9*u,3.2*u,"#fff7e8","center",900);
    [[-14,-30],[20,-18]].forEach(function(d){
      c.strokeStyle="#ffd98a"; c.lineWidth=Math.max(1.1,u*0.75); c.lineCap="round";
      c.beginPath(); c.moveTo(x+(d[0]+6)*u,y+(d[1]-6)*u); c.lineTo(x+d[0]*u,y+d[1]*u); c.stroke();
      c.fillStyle="#4d96ff";
      poly(c,[[x+(d[0]+6)*u,y+(d[1]-6)*u],[x+(d[0]+10)*u,y+(d[1]-9)*u],[x+(d[0]+8)*u,y+(d[1]-3)*u]]);
      c.fill();
    });
  }
  else if(id==="rings"){
    /* 地面標線 + 圈圈堆 */
    c.strokeStyle="rgba(255,243,214,.65)"; c.lineWidth=Math.max(1,u*0.7);
    c.setLineDash([3.4*u,2.6*u]);
    c.beginPath(); c.moveTo(x-37*u,y-1.2*u); c.lineTo(x+37*u,y-1.2*u); c.stroke();
    c.setLineDash([]);
    [["#ff6b6b",0],["#ffd166",2.6],["#4d96ff",5.2],["#6bcb77",7.8]].forEach(function(r){
      c.strokeStyle=r[0]; c.lineWidth=Math.max(1.4,u*1.5);
      ell(c,x+33*u,y-(2.2+r[1])*u,6.4*u,2.5*u); c.stroke();
      c.strokeStyle="rgba(255,255,255,.6)"; c.lineWidth=Math.max(0.7,u*0.55);
      c.beginPath(); c.ellipse(x+33*u,y-(2.2+r[1])*u,6.4*u,2.5*u,0,Math.PI*1.1,Math.PI*1.55); c.stroke();
    });
    txt(c,"5圈",x+33*u,y-13.5*u,4.6*u,"#ffe9bd","center",900);
  }
  else if(id==="pearls"){
    /* 封口機 + 菜單牌 */
    c.fillStyle=linGrad(c,x+13*u,y-26*u,x+25*u,y-12*u,[[0,"#e6ecf3"],[1,"#8b9bb0"]]);
    rr(c,x+13*u,y-25*u,12*u,13*u,2*u); c.fill();
    ink(c,Math.max(0.8,u*0.55),0.5); rr(c,x+13*u,y-25*u,12*u,13*u,2*u); c.stroke();
    c.fillStyle="#39404d"; rr(c,x+15.5*u,y-20*u,7*u,4.6*u,1*u); c.fill();
    c.strokeStyle="#5d6675"; c.lineWidth=Math.max(1.2,u*0.9); c.lineCap="round";
    c.beginPath(); c.moveTo(x+23*u,y-23*u); c.lineTo(x+28*u,y-29*u); c.stroke();
    c.fillStyle="#e04a4a"; ell(c,x+28.4*u,y-29.4*u,1.9*u,1.9*u); c.fill();
    txt(c,"封口",x+19*u,y-13.6*u,3.8*u,"#31456b","center",900);
    c.fillStyle="#fff7e8"; rr(c,x+26*u,y-32*u,12.5*u,15*u,1.6*u); c.fill();
    ink(c,Math.max(0.8,u*0.55),0.5); rr(c,x+26*u,y-32*u,12.5*u,15*u,1.6*u); c.stroke();
    txt(c,"菜單",x+32.2*u,y-28.6*u,4.4*u,"#8e5bb5","center",900);
    c.fillStyle="#c9b48a";
    for(i=0;i<3;i++) c.fillRect(x+28.4*u,y-(25-i*3.2)*u,7.6*u,1.4*u);
  }
  else if(id==="shrimp"){
    /* 水草 + 小椅子 + 氣泡 */
    c.strokeStyle="rgba(90,190,120,.85)"; c.lineWidth=Math.max(1.2,u*1); c.lineCap="round";
    [-28,-24,24,29].forEach(function(gx,i2){
      c.beginPath(); c.moveTo(x+gx*u,y-1*u);
      c.quadraticCurveTo(x+(gx+(i2%2?3:-3))*u,y-8*u,x+(gx+(i2%2?-2:2))*u,y-14*u); c.stroke();
    });
    c.fillStyle="#c94f4f"; rr(c,x-39*u,y-8*u,10*u,3*u,1.2*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); rr(c,x-39*u,y-8*u,10*u,3*u,1.2*u); c.stroke();
    c.strokeStyle="#8a5a33"; c.lineWidth=Math.max(1.2,u*0.95);
    c.beginPath(); c.moveTo(x-37.5*u,y-5*u); c.lineTo(x-38.5*u,y);
    c.moveTo(x-30.5*u,y-5*u); c.lineTo(x-29.5*u,y); c.stroke();
    sparkle(c,x+12*u,y-14*u,2.2*u,0.7);
  }
  else if(id==="claw"){
    /* 投幣口 + 價格貼 + 前排小娃娃層次 */
    plushBall(c,x-21*u,y-11*u,5.4*u,"#ffb7d9");
    plushBall(c,x+22*u,y-11*u,5.4*u,"#ffe08a");
    c.fillStyle="#141a33"; rr(c,x+16*u,y-8.6*u,7*u,6.4*u,1*u); c.fill();
    c.strokeStyle="#ffd98a"; c.lineWidth=Math.max(0.9,u*0.6);
    rr(c,x+16*u,y-8.6*u,7*u,6.4*u,1*u); c.stroke();
    c.fillStyle="#ffd166"; c.fillRect(x+19.1*u,y-7.6*u,0.9*u,3.4*u);
    c.fillStyle="#e04a4a"; ell(c,x-27.5*u,y-47*u,4.2*u,4.2*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); ell(c,x-27.5*u,y-47*u,4.2*u,4.2*u); c.stroke();
    txt(c,"$10",x-27.5*u,y-47*u,3.5*u,"#fff7e8","center",900);
  }
  else if(id==="pinball"){
    /* 木框紋理 + 分數格數字 + 拉桿 */
    c.strokeStyle="rgba(90,52,20,.55)"; c.lineWidth=Math.max(0.8,u*0.55);
    for(i=0;i<4;i++){
      c.beginPath(); c.arc(x-27*u,y-(8+i*8)*u,4.5*u,Math.PI*0.4,Math.PI*1.5); c.stroke();
      c.beginPath(); c.arc(x+27*u,y-(10+i*8)*u,4.5*u,Math.PI*1.5,Math.PI*0.6,true); c.stroke();
    }
    ["10","50","100","20","80"].forEach(function(n,i2){
      txt(c,n,x+(-22.2+i2*11)*u,y-5.2*u,3.9*u,"#fff7e8","center",900);
    });
    c.strokeStyle="#cfd6e4"; c.lineWidth=Math.max(1.2,u*0.9); c.lineCap="round";
    c.beginPath(); c.moveTo(x+36*u,y-14*u); c.lineTo(x+36*u,y-4*u); c.stroke();
    c.strokeStyle="#8b95a5"; c.lineWidth=Math.max(0.9,u*0.65);
    for(i=0;i<4;i++){
      c.beginPath(); c.moveTo(x+33.6*u,y-(12-i*2.2)*u); c.lineTo(x+38.4*u,y-(10.9-i*2.2)*u); c.stroke();
    }
    c.fillStyle="#e04a4a"; ell(c,x+36*u,y-2.6*u,2.8*u,2.8*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); ell(c,x+36*u,y-2.6*u,2.8*u,2.8*u); c.stroke();
  }
  else if(id==="steak"){
    /* 醬汁淋紋 + 油光 + 鍋鏟 + 檸檬 */
    c.strokeStyle="rgba(90,38,18,.85)"; c.lineWidth=Math.max(1.1,u*0.95); c.lineCap="round";
    c.beginPath();
    for(i=0;i<=6;i++) c.lineTo(x+(-21+i*4.6)*u,y-(11.5+(i%2)*3.4)*u);
    c.stroke();
    c.fillStyle="rgba(255,226,170,.5)";
    c.beginPath(); c.ellipse(x-14*u,y-12*u,9*u,2.6*u,-0.15,0,7); c.fill();
    c.strokeStyle="#cfd6e4"; c.lineWidth=Math.max(1.3,u*1);
    c.beginPath(); c.moveTo(x+27*u,y-24*u); c.lineTo(x+17*u,y-12*u); c.stroke();
    c.fillStyle="#aeb9c9";
    poly(c,[[x+12*u,y-14*u],[x+20*u,y-15*u],[x+19*u,y-8*u],[x+12*u,y-8.6*u]]); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); c.stroke();
    c.fillStyle="#ffe08a"; ell(c,x-28*u,y-5*u,4.4*u,3*u); c.fill();
    c.strokeStyle="#e0a92e"; c.lineWidth=Math.max(0.9,u*0.65);
    ell(c,x-28*u,y-5*u,4.4*u,3*u); c.stroke();
    c.beginPath(); c.moveTo(x-28*u,y-8*u); c.lineTo(x-28*u,y-2*u);
    c.moveTo(x-32*u,y-5*u); c.lineTo(x-24*u,y-5*u); c.stroke();
  }
  else if(id==="dice"){
    /* 零錢堆 + 紅包獎品 + 桌布滾邊 */
    c.strokeStyle="rgba(255,217,138,.8)"; c.lineWidth=Math.max(1,u*0.7);
    c.beginPath(); c.moveTo(x-34*u,y-2.2*u); c.lineTo(x+34*u,y-2.2*u); c.stroke();
    for(i=0;i<4;i++){
      c.fillStyle=i%2?"#ffd166":"#f2b93c";
      ell(c,x+24*u+(i%2)*3*u,y-(2+i*1.9)*u,4.2*u,1.7*u); c.fill();
      c.strokeStyle="#b97f1e"; c.lineWidth=Math.max(0.7,u*0.45);
      ell(c,x+24*u+(i%2)*3*u,y-(2+i*1.9)*u,4.2*u,1.7*u); c.stroke();
    }
    c.fillStyle="#e04a4a"; rr(c,x-36*u,y-16*u,7.5*u,11*u,1.2*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); rr(c,x-36*u,y-16*u,7.5*u,11*u,1.2*u); c.stroke();
    txt(c,"福",x-32.2*u,y-10.5*u,4.8*u,"#ffd166","center",900);
    sparkle(c,x+6*u,y-25*u,2.6*u,0.85);
  }
  else if(id==="tofu"){
    /* 成品盤 + 木牌 */
    c.fillStyle="#fff7e8"; ell(c,x+13*u,y-2.4*u,11*u,3.2*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.4); ell(c,x+13*u,y-2.4*u,11*u,3.2*u); c.stroke();
    for(i=0;i<4;i++){
      c.fillStyle=i%2?"#e8b45c":"#d99a3e";
      rr(c,x+(5.5+i*4.6)*u,y-(7.5+(i%2)*1.4)*u,4.4*u,4.2*u,0.9*u); c.fill();
      ink(c,Math.max(0.6,u*0.4),0.4); rr(c,x+(5.5+i*4.6)*u,y-(7.5+(i%2)*1.4)*u,4.4*u,4.2*u,0.9*u); c.stroke();
    }
    c.fillStyle="#a8c66b"; ell(c,x+20*u,y-6*u,3.4*u,2.4*u); c.fill();
    c.fillStyle=linGrad(c,x-36*u,y-30*u,x-25*u,y-16*u,[[0,"#a06a3a"],[1,"#6e4423"]]);
    rr(c,x-36*u,y-30*u,11.5*u,14*u,1.6*u); c.fill();
    ink(c,Math.max(0.8,u*0.55),0.5); rr(c,x-36*u,y-30*u,11.5*u,14*u,1.6*u); c.stroke();
    txt(c,"30年",x-30.2*u,y-25.8*u,4.3*u,"#ffe9bd","center",900);
    txt(c,"老店",x-30.2*u,y-20.2*u,4.3*u,"#ffe9bd","center",900);
  }
  else if(id==="fortune"){
    /* 命盤紙 + 蠟燭 */
    c.fillStyle="#fff7e8"; rr(c,x-37*u,y-17*u,17*u,13*u,1.4*u); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); rr(c,x-37*u,y-17*u,17*u,13*u,1.4*u); c.stroke();
    c.strokeStyle="rgba(142,91,181,.75)"; c.lineWidth=Math.max(0.7,u*0.45);
    for(i=1;i<4;i++){
      c.beginPath(); c.moveTo(x+(-37+i*4.25)*u,y-17*u); c.lineTo(x+(-37+i*4.25)*u,y-4*u); c.stroke();
      c.beginPath(); c.moveTo(x-37*u,y-(17-i*3.25)*u); c.lineTo(x-20*u,y-(17-i*3.25)*u); c.stroke();
    }
    ell(c,x-28.5*u,y-10.5*u,3.6*u,3.6*u); c.stroke();
    txt(c,"命",x-28.5*u,y-10.5*u,4.2*u,"#6b4a8b","center",900);
    c.fillStyle="#e04a4a"; rr(c,x+29*u,y-11*u,5.5*u,11*u,1.4*u); c.fill();
    glow(c,GLOW_WARM,x+31.7*u,y-14.5*u,8*u,0.8);
    c.fillStyle="#ffe9a8";
    c.beginPath(); c.ellipse(x+31.7*u,y-14*u,1.9*u,3.4*u,0.15,0,7); c.fill();
    c.fillStyle="#ff9d5c";
    c.beginPath(); c.ellipse(x+31.7*u,y-12.8*u,1*u,1.9*u,0.15,0,7); c.fill();
    sparkle(c,x+2*u,y-30*u,2.6*u,0.8);
  }
  else if(id==="drink"){
    /* 冰塊杯 + 檸檬 + 價格牌 */
    teaCup(c,x+27*u,y,7.5*u,14*u);
    c.fillStyle="rgba(190,230,255,.9)";
    [[20,-16],[24,-19],[17,-12]].forEach(function(b){
      rr(c,x+b[0]*u,y+b[1]*u,4.6*u,4.6*u,1*u); c.fill();
      c.strokeStyle="rgba(120,180,220,.9)"; c.lineWidth=Math.max(0.7,u*0.45);
      rr(c,x+b[0]*u,y+b[1]*u,4.6*u,4.6*u,1*u); c.stroke();
    });
    c.fillStyle="#ffe08a"; ell(c,x+13*u,y-4*u,4.6*u,3.2*u); c.fill();
    c.strokeStyle="#e0a92e"; c.lineWidth=Math.max(0.9,u*0.6);
    ell(c,x+13*u,y-4*u,4.6*u,3.2*u); c.stroke();
    c.fillStyle="#fff7e8"; rr(c,x-36*u,y-32.5*u,19*u,8.6*u,1.6*u); c.fill();
    ink(c,Math.max(0.8,u*0.55),0.5); rr(c,x-36*u,y-32.5*u,19*u,8.6*u,1.6*u); c.stroke();
    txt(c,"青草茶 30",x-26.5*u,y-28.1*u,4.6*u,"#2e7a6b","center",900);
  }
  else if(id==="artist"){
    /* 歌單架 + 打賞金幣 + 音符 */
    c.strokeStyle="#2b2f3a"; c.lineWidth=Math.max(1.2,u*0.95); c.lineCap="round";
    c.beginPath(); c.moveTo(x-6*u,y); c.lineTo(x-3*u,y-17*u); c.stroke();
    c.fillStyle="#fff7e8";
    poly(c,[[x-11*u,y-24*u],[x+4*u,y-26*u],[x+5*u,y-14*u],[x-10*u,y-12*u]]); c.fill();
    ink(c,Math.max(0.8,u*0.5),0.45); c.stroke();
    c.fillStyle="#c9b48a";
    for(i=0;i<3;i++) c.fillRect(x-8.5*u,y-(21.5-i*3)*u,10.5*u,1.4*u);
    c.fillStyle="#ffd166";
    ell(c,x+13.5*u,y-1.8*u,3.6*u,1.5*u); c.fill();
    ell(c,x+18*u,y-1.4*u,3.2*u,1.3*u); c.fill();
  }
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
  dpr=Math.min(dpr,Math.sqrt(3500000/(w*h)));
  if(cv.width!==Math.round(w*dpr))cv.width=Math.round(w*dpr);
  if(cv.height!==Math.round(h*dpr))cv.height=Math.round(h*dpr);
  var c=cv.getContext("2d"); c.setTransform(dpr,0,0,dpr,0,0);
  return {w:w,h:h};
}
function resizeStreet(){
  var a=fitCanvas(streetCv); viewW=a.w; viewH=a.h;
  if(introActive) fitCanvas(introCv);
}
window.addEventListener("resize",function(){ resizeStreet(); drawStreetFrame(performance.now()); });
window.addEventListener("orientationchange",function(){ setTimeout(function(){resizeStreet();drawStreetFrame(performance.now());},60); });

/* ---------- 透視投影：寬街 + RWD 水平 FOV ----------
   焦距拉長（F=9）讓近處攤位不糊臉；攤位往兩側退（內緣 0.27U），
   路面淨空變寬。unit 決定攤位大小（不隨螢幕拉伸變形），
   spread 只把左右位置往外展開：螢幕越寬，攤位/燈串/建築越往兩側展開，
   聚焦攤位外緣落在畫面約 90% 半寬處，手機 spread=1 維持沉浸感。 */
var FOCUS_D=4.2;                                  /* 聚焦攤位距離 */
function proj(d,vw,vh){
  var p=9/(Math.max(d,-2.6)+9);                   /* 透視縮放：近 1.4 → 遠 0 */
  var horizon=vh*0.34;                            /* 視點略高，看得到路面延伸 */
  var a=vw/Math.max(vh,1);
  var unit=Math.min(vh*clamp(0.34+0.23*a,0.4,0.8), vw*0.85);
  var sf=9/(FOCUS_D+9);                           /* 聚焦處縮放 */
  var spread=clamp((0.9*(vw/2)-0.68*unit*sf)/(0.27*unit*sf),1,3.4);
  return { p:p, horizon:horizon, spread:spread,
    gy: horizon+(vh*0.98-horizon)*p,              /* 地面 y */
    unit: unit };                                 /* 街道寬度基準 */
}

/* ---------- Q 版人物（老闆 / NPC 共用同一套比例） ----------
   2.5 頭身：頭寬 1.9u、頭高 1.76u（寬略大於高）、圓臉肉頰；
   眼睛落在頭高約 60% 處、單眼寬約頭寬 1/4、虹膜填滿、雙高光同側；
   鼻子只是一個小點、嘴巴小、圓腮紅、耳朵與眼睛同高；
   頭髮幾大塊髮束、帽簷在眉毛上方；身體圓潤豆子形、短粗手臂、
   小圓手放在攤台上或拿著該攤道具——不揮手、手不遮臉。
   平塗 + 一檔 cel 陰影、均勻深棕描邊。年齡感靠髮型服裝，不靠皺紋。 */
