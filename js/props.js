/* 今晚逛夜市 — 人物素材（いらすとや）與各攤擺設 */
"use strict";

function drawHeldProp(c,prop,hx,hy,u,sd){
  /* 手上小道具（hx,hy=手心，sd=朝向 ±1） */
  c.lineCap="round";
  if(prop==="tongs"){                       /* 夾子夾雞排 */
    c.strokeStyle="#9aa3b2"; c.lineWidth=u*0.09;
    c.beginPath(); c.moveTo(hx,hy); c.lineTo(hx+sd*u*0.58,hy-u*0.52); c.stroke();
    c.beginPath(); c.moveTo(hx+sd*u*0.05,hy+u*0.1); c.lineTo(hx+sd*u*0.66,hy-u*0.4); c.stroke();
    c.fillStyle="#e8a13c"; ell(c,hx+sd*u*0.66,hy-u*0.52,u*0.3,u*0.22); c.fill();
    ink(c,Math.max(1,u*0.05),0.45); ell(c,hx+sd*u*0.66,hy-u*0.52,u*0.3,u*0.22); c.stroke();
    c.fillStyle="rgba(160,90,30,.8)";
    ell(c,hx+sd*u*0.58,hy-u*0.56,u*0.05,u*0.04); c.fill();
    ell(c,hx+sd*u*0.74,hy-u*0.46,u*0.05,u*0.04); c.fill();
  }else if(prop==="net"){                   /* 撈網 */
    c.strokeStyle="#b3541e"; c.lineWidth=u*0.09;
    c.beginPath(); c.moveTo(hx,hy); c.lineTo(hx+sd*u*0.42,hy-u*0.5); c.stroke();
    c.strokeStyle="#e04a4a"; c.lineWidth=u*0.1;
    ell(c,hx+sd*u*0.62,hy-u*0.72,u*0.32,u*0.32); c.stroke();
    c.strokeStyle="rgba(255,243,214,.75)"; c.lineWidth=Math.max(1,u*0.045);
    c.beginPath(); c.moveTo(hx+sd*u*0.34,hy-u*0.86); c.lineTo(hx+sd*u*0.9,hy-u*0.58); c.stroke();
    c.beginPath(); c.moveTo(hx+sd*u*0.9,hy-u*0.86); c.lineTo(hx+sd*u*0.34,hy-u*0.58); c.stroke();
  }else if(prop==="dart"){                  /* 飛鏢 */
    c.strokeStyle="#5d6675"; c.lineWidth=u*0.08;
    c.beginPath(); c.moveTo(hx-sd*u*0.1,hy+u*0.12); c.lineTo(hx+sd*u*0.52,hy-u*0.42); c.stroke();
    c.fillStyle="#e04a4a";
    poly(c,[[hx-sd*u*0.1,hy+u*0.12],[hx-sd*u*0.34,hy-u*0.08],[hx-sd*u*0.02,hy-u*0.14]]); c.fill();
    poly(c,[[hx-sd*u*0.1,hy+u*0.12],[hx+sd*u*0.14,hy+u*0.3],[hx+sd*u*0.12,hy-u*0.02]]); c.fill();
    c.fillStyle="#ffd166"; ell(c,hx+sd*u*0.52,hy-u*0.42,u*0.07,u*0.07); c.fill();
  }else if(prop==="ring"){                  /* 套圈圈 */
    c.strokeStyle="#e04a4a"; c.lineWidth=u*0.13;
    ell(c,hx+sd*u*0.3,hy-u*0.34,u*0.34,u*0.34); c.stroke();
    c.strokeStyle="#fff3d6";
    c.beginPath(); c.ellipse(hx+sd*u*0.3,hy-u*0.34,u*0.34,u*0.34,0,Math.PI*1.1,Math.PI*1.55); c.stroke();
  }else if(prop==="cup"){                   /* 珍珠奶茶 */
    c.fillStyle="rgba(245,220,180,.95)";
    poly(c,[[hx+sd*u*0.02,hy-u*0.52],[hx+sd*u*0.52,hy-u*0.52],[hx+sd*u*0.45,hy+u*0.22],[hx+sd*u*0.09,hy+u*0.22]]); c.fill();
    ink(c,Math.max(1,u*0.05),0.45);
    poly(c,[[hx+sd*u*0.02,hy-u*0.52],[hx+sd*u*0.52,hy-u*0.52],[hx+sd*u*0.45,hy+u*0.22],[hx+sd*u*0.09,hy+u*0.22]]); c.stroke();
    c.fillStyle="#3a2418";
    [[0.16,0.12],[0.3,0.15],[0.24,0.02]].forEach(function(q){
      ell(c,hx+sd*u*q[0],hy+u*q[1],u*0.07,u*0.07); c.fill(); });
    c.strokeStyle="#e04a7c"; c.lineWidth=u*0.1;
    c.beginPath(); c.moveTo(hx+sd*u*0.3,hy-u*0.5); c.lineTo(hx+sd*u*0.44,hy-u*0.92); c.stroke();
  }else if(prop==="rod"){                   /* 釣竿（往外斜上，不遮臉） */
    var tx=hx+sd*u*1.2, ty=hy-u*1.75;
    c.strokeStyle="#8a5a33"; c.lineWidth=u*0.07;
    c.beginPath(); c.moveTo(hx-sd*u*0.12,hy+u*0.14); c.lineTo(tx,ty); c.stroke();
    c.strokeStyle="rgba(255,243,214,.8)"; c.lineWidth=Math.max(1,u*0.03);
    c.beginPath(); c.moveTo(tx,ty); c.lineTo(tx,hy-u*0.55); c.stroke();
    c.strokeStyle="#ff9d7a"; c.lineWidth=u*0.09;
    c.beginPath(); c.arc(tx,hy-u*0.42,u*0.16,Math.PI*0.9,Math.PI*1.9); c.stroke();
  }else if(prop==="joystick"){              /* 夾娃娃搖桿 */
    c.fillStyle="#31456b"; rr(c,hx-u*0.3,hy+u*0.02,u*0.72,u*0.3,u*0.1); c.fill();
    ink(c,Math.max(1,u*0.05),0.5); rr(c,hx-u*0.3,hy+u*0.02,u*0.72,u*0.3,u*0.1); c.stroke();
    c.strokeStyle="#9aa3b2"; c.lineWidth=u*0.09;
    c.beginPath(); c.moveTo(hx+sd*u*0.06,hy+u*0.04); c.lineTo(hx+sd*u*0.16,hy-u*0.42); c.stroke();
    c.fillStyle="#e04a4a"; ell(c,hx+sd*u*0.18,hy-u*0.5,u*0.16,u*0.16); c.fill();
    c.fillStyle="rgba(255,255,255,.85)"; ell(c,hx+sd*u*0.12,hy-u*0.57,u*0.05,u*0.05); c.fill();
  }else if(prop==="marble"){                /* 彈珠 */
    celBall(c,hx+sd*u*0.16,hy-u*0.16,u*0.2,"#4dd8ff");
  }else if(prop==="spatula"){               /* 鍋鏟 */
    c.strokeStyle="#8a5a33"; c.lineWidth=u*0.1;
    c.beginPath(); c.moveTo(hx,hy); c.lineTo(hx+sd*u*0.4,hy-u*0.44); c.stroke();
    c.save(); c.translate(hx+sd*u*0.56,hy-u*0.62); c.rotate(sd*0.7);
    c.fillStyle="#c3cad4"; rr(c,-u*0.2,-u*0.26,u*0.4,u*0.52,u*0.1); c.fill();
    ink(c,Math.max(1,u*0.05),0.45); rr(c,-u*0.2,-u*0.26,u*0.4,u*0.52,u*0.1); c.stroke();
    c.restore();
  }else if(prop==="bowl"){                  /* 十八仔碗公 + 骰子 */
    c.fillStyle="#fff7e8";
    c.beginPath(); c.ellipse(hx+sd*u*0.2,hy-u*0.12,u*0.42,u*0.3,0,0,Math.PI); c.fill();
    ink(c,Math.max(1,u*0.05),0.5);
    c.beginPath(); c.ellipse(hx+sd*u*0.2,hy-u*0.12,u*0.42,u*0.3,0,0,Math.PI); c.stroke();
    c.fillStyle="#e04a4a"; c.fillRect(hx+sd*u*0.2-u*0.42,hy-u*0.18,u*0.84,u*0.08);
    c.fillStyle="#fffdf6"; rr(c,hx+sd*u*0.04,hy-u*0.52,u*0.32,u*0.32,u*0.07); c.fill();
    ink(c,Math.max(1,u*0.05),0.5); rr(c,hx+sd*u*0.04,hy-u*0.52,u*0.32,u*0.32,u*0.07); c.stroke();
    c.fillStyle="#e04a4a"; ell(c,hx+sd*u*0.2,hy-u*0.36,u*0.07,u*0.07); c.fill();
  }else if(prop==="chopsticks"){            /* 長筷夾臭豆腐 */
    c.strokeStyle="#8a5a33"; c.lineWidth=u*0.07;
    c.beginPath(); c.moveTo(hx,hy); c.lineTo(hx+sd*u*0.56,hy-u*0.46); c.stroke();
    c.beginPath(); c.moveTo(hx+sd*u*0.06,hy+u*0.12); c.lineTo(hx+sd*u*0.62,hy-u*0.34); c.stroke();
    c.fillStyle="#d9a441"; rr(c,hx+sd*u*0.5,hy-u*0.66,u*0.34,u*0.3,u*0.06); c.fill();
    ink(c,Math.max(1,u*0.05),0.45); rr(c,hx+sd*u*0.5,hy-u*0.66,u*0.34,u*0.3,u*0.06); c.stroke();
  }else if(prop==="fortune"){               /* 籤筒 */
    c.save(); c.translate(hx+sd*u*0.2,hy-u*0.18); c.rotate(sd*0.16);
    c.strokeStyle="#c94a34"; c.lineWidth=u*0.07; c.lineCap="round";
    [-0.14,-0.05,0.05,0.14].forEach(function(q,i){
      c.beginPath(); c.moveTo(u*q,-u*0.3); c.lineTo(u*q*1.5,-u*(0.78+(i%2)*0.14)); c.stroke(); });
    c.fillStyle=linGrad(c,-u*0.26,0,u*0.26,0,[[0,"#c98a4a"],[0.5,"#a86f36"],[1,"#7e5226"]]);
    rr(c,-u*0.26,-u*0.34,u*0.52,u*0.68,u*0.09); c.fill();
    ink(c,Math.max(1,u*0.05),0.5); rr(c,-u*0.26,-u*0.34,u*0.52,u*0.68,u*0.09); c.stroke();
    txt(c,"籤",0,u*0.02,u*0.34,"#fff3d6","center",900);
    c.restore();
  }else if(prop==="shaker"){                /* 雪克杯 */
    c.fillStyle=linGrad(c,hx,hy-u*0.6,hx+sd*u*0.5,hy+u*0.2,[[0,"#e6ecf3"],[0.55,"#9aa3b2"],[1,"#5d6675"]]);
    poly(c,[[hx+sd*u*0.06,hy-u*0.34],[hx+sd*u*0.48,hy-u*0.34],[hx+sd*u*0.42,hy+u*0.24],[hx+sd*u*0.12,hy+u*0.24]]); c.fill();
    ink(c,Math.max(1,u*0.05),0.45);
    poly(c,[[hx+sd*u*0.06,hy-u*0.34],[hx+sd*u*0.48,hy-u*0.34],[hx+sd*u*0.42,hy+u*0.24],[hx+sd*u*0.12,hy+u*0.24]]); c.stroke();
    c.fillStyle="#39404d"; rr(c,hx+sd*u*0.13,hy-u*0.58,u*0.28,u*0.26,u*0.07); c.fill();
  }
}
function drawPerson(c,x,y,u,opt){
  /* x,y = 腰部中心；u = 單位（頭寬約 1.9u） */
  var skin=opt.skin||"#f6c79b", shirt=opt.shirt||"#c94f4f", hair=opt.hair||"#2b2118";
  var iris=opt.eyes||"#5a3a22", ow=Math.max(1.2,u*0.055);
  var hy=y-u*2.55, ey=hy+u*0.18;               /* 頭心 / 眼睛（頭高 60% 處） */
  c.lineCap="round"; c.lineJoin="round";
  function outline(){ ink(c,ow,0.5); c.stroke(); }
  /* 長髮後層 */
  if(opt.hairStyle==="long"){
    c.fillStyle=hair;
    c.beginPath();
    c.moveTo(x-u*1.08,y-u*0.7);
    c.quadraticCurveTo(x-u*1.18,hy-u*0.4,x-u*0.6,hy-u*0.95);
    c.quadraticCurveTo(x,hy-u*1.18,x+u*0.6,hy-u*0.95);
    c.quadraticCurveTo(x+u*1.18,hy-u*0.4,x+u*1.08,y-u*0.7);
    c.quadraticCurveTo(x+u*0.7,y-u*0.95,x+u*0.55,y-u*0.72);
    c.lineTo(x-u*0.55,y-u*0.72);
    c.quadraticCurveTo(x-u*0.7,y-u*0.95,x-u*1.08,y-u*0.7);
    c.fill(); outline();
  }
  /* 短粗手臂（袖管）+ 袖口：雙手垂放攤台高度，不抬手 */
  [-1,1].forEach(function(sd){
    c.strokeStyle="rgba(58,36,24,.5)"; c.lineWidth=u*0.47;
    c.beginPath(); c.moveTo(x+sd*u*0.8,y-u*1.52);
    c.quadraticCurveTo(x+sd*u*1.1,y-u*1.24,x+sd*u*0.8,y-u*1.0); c.stroke();
    c.strokeStyle=shade(shirt,-0.1); c.lineWidth=u*0.36;
    c.beginPath(); c.moveTo(x+sd*u*0.8,y-u*1.52);
    c.quadraticCurveTo(x+sd*u*1.1,y-u*1.24,x+sd*u*0.8,y-u*1.0); c.stroke();
    c.fillStyle=shade(shirt,0.38);
    ell(c,x+sd*u*0.8,y-u*1.04,u*0.21,u*0.2); c.fill(); outline();
  });
  /* 豆子形軀幹（平塗 + 一檔陰影） */
  function torsoPath(){
    c.beginPath();
    c.moveTo(x-u*0.92,y-u*1.5);
    c.quadraticCurveTo(x-u*0.94,y-u*1.9,x-u*0.42,y-u*1.92);
    c.lineTo(x+u*0.42,y-u*1.92);
    c.quadraticCurveTo(x+u*0.94,y-u*1.9,x+u*0.92,y-u*1.5);
    c.quadraticCurveTo(x+u*1.14,y-u*0.4,x+u*1.08,y+u*0.58);
    c.quadraticCurveTo(x,y+u*0.84,x-u*1.08,y+u*0.58);
    c.quadraticCurveTo(x-u*1.14,y-u*0.4,x-u*0.92,y-u*1.5);
    c.closePath();
  }
  c.fillStyle=shirt; torsoPath(); c.fill();
  c.save(); torsoPath(); c.clip();
  c.fillStyle="rgba(40,16,30,.17)"; c.fillRect(x+u*0.48,y-u*2,u*0.75,u*3);
  c.fillStyle="rgba(255,243,214,.16)"; c.fillRect(x-u*1.14,y-u*2,u*0.34,u*3);
  c.restore(); torsoPath(); outline();
  /* 圓領 */
  c.strokeStyle="rgba(255,243,214,.9)"; c.lineWidth=Math.max(1.2,u*0.09);
  c.beginPath(); c.arc(x,y-u*1.98,u*0.34,Math.PI*0.18,Math.PI*0.82); c.stroke();
  if(opt.apron){
    c.fillStyle="#fff6e2";
    c.beginPath();
    c.moveTo(x-u*0.56,y-u*1.52); c.lineTo(x+u*0.56,y-u*1.52);
    c.quadraticCurveTo(x+u*0.8,y-u*0.4,x+u*0.76,y+u*0.6);
    c.quadraticCurveTo(x,y+u*0.78,x-u*0.76,y+u*0.6);
    c.quadraticCurveTo(x-u*0.8,y-u*0.4,x-u*0.56,y-u*1.52);
    c.closePath(); c.fill();
    c.save(); c.clip();
    c.fillStyle="rgba(170,130,80,.2)"; c.fillRect(x+u*0.34,y-u*1.6,u*0.5,u*2.4);
    c.restore();
    c.beginPath();
    c.moveTo(x-u*0.56,y-u*1.52); c.lineTo(x+u*0.56,y-u*1.52);
    c.quadraticCurveTo(x+u*0.8,y-u*0.4,x+u*0.76,y+u*0.6);
    c.quadraticCurveTo(x,y+u*0.78,x-u*0.76,y+u*0.6);
    c.quadraticCurveTo(x-u*0.8,y-u*0.4,x-u*0.56,y-u*1.52);
    c.closePath(); outline();
    c.strokeStyle="rgba(150,120,70,.6)"; c.lineWidth=Math.max(1,u*0.05);
    rr(c,x-u*0.3,y-u*0.28,u*0.6,u*0.52,u*0.1); c.stroke();
    c.beginPath(); c.moveTo(x-u*0.56,y-u*1.52); c.lineTo(x-u*0.24,y-u*1.92);
    c.moveTo(x+u*0.56,y-u*1.52); c.lineTo(x+u*0.24,y-u*1.92); c.stroke();
  }
  if(opt.necklace){
    c.strokeStyle="#ffd166"; c.lineWidth=Math.max(1.4,u*0.09);
    c.beginPath(); c.arc(x,y-u*1.94,u*0.46,Math.PI*0.16,Math.PI*0.84); c.stroke();
    c.fillStyle=opt.pendant||"#ff9ecb"; ell(c,x,y-u*1.42,u*0.15,u*0.19); c.fill();
    ink(c,Math.max(1,u*0.05),0.45); ell(c,x,y-u*1.42,u*0.15,u*0.19); c.stroke();
  }
  if(opt.headphones){                        /* 耳機掛脖 */
    c.strokeStyle="#2b2f3a"; c.lineWidth=u*0.13;
    c.beginPath(); c.arc(x,y-u*1.9,u*0.52,Math.PI*0.12,Math.PI*0.88); c.stroke();
    [-1,1].forEach(function(sd){
      c.fillStyle="#39404d"; ell(c,x+sd*u*0.52,y-u*1.32,u*0.17,u*0.23); c.fill(); outline();
      c.fillStyle="#e4572e"; ell(c,x+sd*u*0.52,y-u*1.32,u*0.08,u*0.12); c.fill();
    });
  }
  /* 脖子 + 耳朵（與眼睛同高） */
  c.fillStyle=shade(skin,-0.1); c.fillRect(x-u*0.22,y-u*2.02,u*0.44,u*0.34);
  [-1,1].forEach(function(sd){
    c.fillStyle=skin; ell(c,x+sd*u*0.94,ey+u*0.03,u*0.17,u*0.2); c.fill(); outline();
    c.fillStyle="rgba(255,150,140,.5)"; ell(c,x+sd*u*0.95,ey+u*0.05,u*0.08,u*0.11); c.fill();
  });
  /* 圓臉（平塗 + 一檔頰側陰影，不用寫實漸層） */
  c.fillStyle=skin; ell(c,x,hy,u*0.95,u*0.88); c.fill();
  c.save(); ell(c,x,hy,u*0.95,u*0.88); c.clip();
  c.fillStyle="rgba(190,110,60,.13)"; ell(c,x+u*0.78,hy+u*0.3,u*0.42,u*0.72); c.fill();
  c.restore();
  ell(c,x,hy,u*0.95,u*0.88); outline();
  /* ---------- 髮型 / 帽子（大塊髮束，帽簷在眉毛上方） ---------- */
  function fringeCap(edgeY,scallop){
    c.fillStyle=hair;
    c.beginPath();
    c.moveTo(x-u*0.98,hy+u*0.1);
    c.quadraticCurveTo(x-u*1.02,hy-u*0.72,x-u*0.55,hy-u*0.94);
    c.quadraticCurveTo(x,hy-u*1.1,x+u*0.55,hy-u*0.94);
    c.quadraticCurveTo(x+u*1.02,hy-u*0.72,x+u*0.98,hy+u*0.1);
    if(scallop){
      c.quadraticCurveTo(x+u*0.74,hy+edgeY-u*0.3,x+u*0.5,hy+edgeY-u*0.24);
      c.quadraticCurveTo(x+u*0.32,hy+edgeY-u*0.5,x+u*0.13,hy+edgeY-u*0.28);
      c.quadraticCurveTo(x-u*0.04,hy+edgeY-u*0.54,x-u*0.24,hy+edgeY-u*0.3);
      c.quadraticCurveTo(x-u*0.46,hy+edgeY-u*0.54,x-u*0.63,hy+edgeY-u*0.26);
      c.quadraticCurveTo(x-u*0.84,hy+edgeY-u*0.36,x-u*0.98,hy+u*0.1);
    }else{
      c.quadraticCurveTo(x+u*0.55,hy+edgeY-u*0.16,x,hy+edgeY);
      c.quadraticCurveTo(x-u*0.55,hy+edgeY-u*0.16,x-u*0.98,hy+u*0.1);
    }
    c.closePath(); c.fill(); outline();
    /* 一檔髮光 */
    c.strokeStyle="rgba(255,240,215,.28)"; c.lineWidth=u*0.15;
    c.beginPath(); c.ellipse(x,hy-u*0.08,u*0.7,u*0.6,0,Math.PI*1.18,Math.PI*1.58); c.stroke();
  }
  function sideLocks(ry){
    c.fillStyle=hair;
    [-1,1].forEach(function(sd){
      ell(c,x+sd*u*0.9,hy+u*0.08,u*0.17,u*(ry||0.34)); c.fill(); outline();
    });
  }
  var hs=opt.hairStyle||"short";
  if(hs==="bun"){
    c.fillStyle=hair; ell(c,x,hy-u*1.04,u*0.36,u*0.33); c.fill(); outline();
    c.strokeStyle="rgba(255,240,215,.3)"; c.lineWidth=u*0.11;
    c.beginPath(); c.ellipse(x,hy-u*1.04,u*0.24,u*0.21,0,Math.PI*1.15,Math.PI*1.6); c.stroke();
    fringeCap(-u*0.34,false); sideLocks(0.3);
    c.fillStyle=opt.tie||"#e4572e"; ell(c,x,hy-u*0.76,u*0.17,u*0.11); c.fill(); outline();
    if(opt.bow){
      c.fillStyle=opt.bow;
      poly(c,[[x+u*0.3,hy-u*0.82],[x+u*0.66,hy-u*1.04],[x+u*0.68,hy-u*0.6]]); c.fill(); outline();
      poly(c,[[x+u*0.3,hy-u*0.82],[x+u*0.02,hy-u*1.08],[x-u*0.04,hy-u*0.62]]); c.fill(); outline();
      ell(c,x+u*0.3,hy-u*0.82,u*0.12,u*0.12); c.fill(); outline();
    }
    if(opt.hairpin){
      c.strokeStyle="#ffd166"; c.lineWidth=u*0.07;
      c.beginPath(); c.moveTo(x+u*0.08,hy-u*1.12); c.lineTo(x+u*0.72,hy-u*0.88); c.stroke();
      c.fillStyle="#ff9ecb"; ell(c,x+u*0.76,hy-u*0.86,u*0.11,u*0.14); c.fill(); outline();
    }
  }else if(hs==="pony"){
    c.save(); c.translate(x+u*1.0,hy-u*0.5); c.rotate(-0.32);
    c.fillStyle=hair; ell(c,0,u*0.34,u*0.27,u*0.56); c.fill(); outline();
    c.strokeStyle="rgba(255,240,215,.28)"; c.lineWidth=u*0.1;
    c.beginPath(); c.ellipse(0,u*0.3,u*0.16,u*0.4,0,Math.PI*1.1,Math.PI*1.55); c.stroke();
    c.restore();
    fringeCap(-u*0.1,true); sideLocks(0.3);
    c.fillStyle=opt.tie||"#8e5bb5"; ell(c,x+u*0.92,hy-u*0.66,u*0.15,u*0.15); c.fill(); outline();
  }else if(hs==="long"){
    fringeCap(-u*0.14,true);
    c.fillStyle=hair;
    [-1,1].forEach(function(sd){
      ell(c,x+sd*u*0.88,hy+u*0.42,u*0.2,u*0.64); c.fill(); outline();
    });
  }else if(hs==="messy"){
    fringeCap(-u*0.06,true); sideLocks(0.3);
    c.fillStyle=hair;
    [[-0.5,-0.92,-0.78,-1.3,-0.18,-1.02],[0.02,-1.04,0.1,-1.42,0.42,-1.06],[0.55,-0.94,0.86,-1.24,0.8,-0.8]]
    .forEach(function(q){
      poly(c,[[x+u*q[0],hy+u*q[1]],[x+u*q[2],hy+u*q[3]],[x+u*q[4],hy+u*q[5]]]); c.fill(); outline();
    });
  }else if(hs==="cap"||hs==="capBack"){
    sideLocks(0.26);
    var capC=opt.capColor||"#2e5a7a";
    if(hs==="capBack"){                      /* 反戴：帽簷在後側 */
      c.save(); c.translate(x+u*0.86,hy-u*0.6); c.rotate(0.3);
      c.fillStyle=shade(capC,-0.18); ell(c,0,0,u*0.52,u*0.16); c.fill(); outline();
      c.restore();
    }
    c.fillStyle=capC;
    c.beginPath(); c.ellipse(x,hy-u*0.56,u*0.99,u*0.62,0,Math.PI,0); c.closePath(); c.fill(); outline();
    c.strokeStyle="rgba(255,243,214,.35)"; c.lineWidth=Math.max(1,u*0.045);
    [-0.45,0,0.45].forEach(function(q){
      c.beginPath(); c.moveTo(x+u*q,hy-u*1.12);
      c.quadraticCurveTo(x+u*q*1.7,hy-u*0.9,x+u*q*1.95,hy-u*0.58); c.stroke();
    });
    c.fillStyle=shade(capC,-0.25); ell(c,x,hy-u*1.17,u*0.11,u*0.08); c.fill();
    if(hs==="cap"){
      c.fillStyle=shade(capC,-0.16); ell(c,x,hy-u*0.56,u*1.1,u*0.2); c.fill(); outline();
      if(opt.capChar) txt(c,opt.capChar,x,hy-u*0.88,u*0.44,"#fff3d6","center",900);
    }else{
      c.strokeStyle=shade(capC,-0.3); c.lineWidth=u*0.14;
      c.beginPath(); c.ellipse(x,hy-u*0.5,u*0.94,u*0.56,0,Math.PI*1.06,Math.PI*1.94); c.stroke();
    }
  }else if(hs==="bandana"){
    sideLocks(0.26);
    var bc=opt.capColor||"#8e2f22";
    c.fillStyle=bc;
    c.beginPath(); c.ellipse(x,hy-u*0.5,u*0.99,u*0.68,0,Math.PI,0); c.closePath(); c.fill(); outline();
    c.fillStyle="rgba(255,243,214,.55)";
    [[-0.55,-0.85],[-0.15,-1.02],[0.3,-0.9],[0.62,-0.72],[-0.35,-0.66],[0.08,-0.72]].forEach(function(q){
      ell(c,x+u*q[0],hy+u*q[1],u*0.06,u*0.06); c.fill(); });
    c.strokeStyle=shade(bc,-0.28); c.lineWidth=u*0.16;
    c.beginPath(); c.ellipse(x,hy-u*0.44,u*0.95,u*0.6,0,Math.PI*1.04,Math.PI*1.96); c.stroke();
    c.fillStyle=bc; ell(c,x+u*0.94,hy-u*0.62,u*0.17,u*0.17); c.fill(); outline();
    poly(c,[[x+u*1.0,hy-u*0.52],[x+u*1.24,hy-u*0.1],[x+u*0.94,hy-u*0.24]]); c.fill(); outline();
    /* 頭巾下露出一小撮瀏海 */
    c.fillStyle=hair;
    c.beginPath(); c.ellipse(x-u*0.2,hy-u*0.4,u*0.34,u*0.16,0,0,Math.PI); c.fill();
  }else if(hs==="towel"){
    fringeCap(-u*0.3,false); sideLocks(0.26);
    c.strokeStyle="#fff6e2"; c.lineWidth=u*0.34;
    c.beginPath(); c.ellipse(x,hy-u*0.14,u*0.96,u*0.84,0,Math.PI*1.08,Math.PI*1.92); c.stroke();
    c.strokeStyle="#2e86ab"; c.lineWidth=u*0.09;
    c.beginPath(); c.ellipse(x,hy-u*0.14,u*0.96,u*0.84,0,Math.PI*1.14,Math.PI*1.86); c.stroke();
    c.save(); c.translate(x+u*0.34,hy-u*1.02); c.rotate(0.5);
    c.fillStyle="#fff6e2"; ell(c,0,0,u*0.2,u*0.13); c.fill(); outline();
    c.restore();
  }else{                                     /* short */
    fringeCap(-u*0.08,true); sideLocks(0.3);
  }
  /* ---------- 五官（集中臉下半部） ---------- */
  c.fillStyle="rgba(255,128,138,.5)";        /* 圓腮紅 */
  ell(c,x-u*0.64,hy+u*0.46,u*0.19,u*0.115); c.fill();
  ell(c,x+u*0.64,hy+u*0.46,u*0.19,u*0.115); c.fill();
  c.fillStyle="rgba(255,110,125,.4)";
  ell(c,x-u*0.64,hy+u*0.46,u*0.11,u*0.07); c.fill();
  ell(c,x+u*0.64,hy+u*0.46,u*0.11,u*0.07); c.fill();
  [-1,1].forEach(function(sd){
    var ex=x+sd*u*0.42;
    if(opt.eyesClosed){                      /* 慈祥笑眼 ∩ ∩ */
      c.strokeStyle="#2b1c12"; c.lineWidth=u*0.095;
      c.beginPath(); c.arc(ex,ey+u*0.12,u*0.21,Math.PI*1.14,Math.PI*1.86); c.stroke();
    }else if(opt.blink){
      c.strokeStyle="#2b1c12"; c.lineWidth=u*0.085;
      c.beginPath(); c.arc(ex,ey-u*0.1,u*0.21,Math.PI*0.18,Math.PI*0.82); c.stroke();
    }else{
      var ig=c.createLinearGradient(ex,ey-u*0.3,ex,ey+u*0.3);
      ig.addColorStop(0,shade(iris,-0.5)); ig.addColorStop(0.55,iris);
      ig.addColorStop(1,shade(iris,0.32));
      c.fillStyle=ig; ell(c,ex,ey,u*0.235,u*0.29); c.fill();
      ink(c,Math.max(1,u*0.045),0.65); ell(c,ex,ey,u*0.235,u*0.29); c.stroke();
      c.fillStyle="#241611"; ell(c,ex,ey+u*0.03,u*0.11,u*0.165); c.fill();
      c.fillStyle="rgba(255,255,255,.96)";   /* 大高光（兩眼同側） */
      ell(c,ex-u*0.075,ey-u*0.12,u*0.082,u*0.082); c.fill();
      c.fillStyle="rgba(255,255,255,.85)";   /* 小高光 */
      ell(c,ex+u*0.085,ey+u*0.14,u*0.04,u*0.04); c.fill();
      c.strokeStyle="#2b1c12"; c.lineWidth=u*0.09;   /* 上眼線加粗 */
      c.beginPath(); c.ellipse(ex,ey,u*0.245,u*0.3,0,Math.PI*1.1,Math.PI*1.9); c.stroke();
      c.lineWidth=u*0.07;                    /* 眼尾小睫毛 */
      c.beginPath(); c.moveTo(ex+sd*u*0.21,ey-u*0.19);
      c.lineTo(ex+sd*u*0.32,ey-u*0.28); c.stroke();
      c.strokeStyle="rgba(120,70,45,.4)"; c.lineWidth=Math.max(1,u*0.04);
      c.beginPath(); c.ellipse(ex,ey,u*0.23,u*0.285,0,Math.PI*0.22,Math.PI*0.78); c.stroke();
    }
    /* 柔和短眉 */
    c.strokeStyle=opt.brow||shade(hair,-0.05); c.globalAlpha=0.85;
    c.lineWidth=u*0.062;
    c.beginPath(); c.moveTo(ex-u*0.18,ey-u*0.42);
    c.quadraticCurveTo(ex,ey-u*0.53,ex+u*0.18,ey-u*0.42); c.stroke();
    c.globalAlpha=1;
  });
  /* 鼻子：一個小點 */
  c.fillStyle="rgba(190,120,80,.6)"; ell(c,x,hy+u*0.46,u*0.038,u*0.052); c.fill();
  if(opt.wrinkles){                          /* 最多兩條柔和笑紋 */
    c.strokeStyle="rgba(170,105,65,.55)"; c.lineWidth=Math.max(1,u*0.042);
    c.beginPath(); c.moveTo(x-u*0.4,hy+u*0.42);
    c.quadraticCurveTo(x-u*0.46,hy+u*0.58,x-u*0.36,hy+u*0.68); c.stroke();
    c.beginPath(); c.moveTo(x+u*0.4,hy+u*0.42);
    c.quadraticCurveTo(x+u*0.46,hy+u*0.58,x+u*0.36,hy+u*0.68); c.stroke();
  }
  if(opt.mustache){
    c.fillStyle=hair;
    ell(c,x-u*0.17,hy+u*0.55,u*0.19,u*0.09); c.fill();
    ell(c,x+u*0.17,hy+u*0.55,u*0.19,u*0.09); c.fill();
  }
  /* 小嘴巴 */
  var my=hy+u*0.62;
  if(opt.mouth==="open"){                    /* 爽朗張嘴笑 */
    c.fillStyle="#8e3b34";
    c.beginPath(); c.ellipse(x,my-u*0.06,u*0.17,u*0.2,0,0,Math.PI); c.closePath(); c.fill();
    c.fillStyle="#ff9d9d"; ell(c,x,my+u*0.07,u*0.1,u*0.06); c.fill();
    ink(c,Math.max(1,u*0.05),0.5);
    c.beginPath(); c.ellipse(x,my-u*0.06,u*0.17,u*0.2,0,0,Math.PI); c.closePath(); c.stroke();
  }else if(opt.mouth==="cat"){
    c.strokeStyle="#a34a3a"; c.lineWidth=u*0.065;
    c.beginPath(); c.arc(x-u*0.11,my-u*0.08,u*0.11,Math.PI*0.15,Math.PI*0.9); c.stroke();
    c.beginPath(); c.arc(x+u*0.11,my-u*0.08,u*0.11,Math.PI*0.1,Math.PI*0.85); c.stroke();
  }else{
    c.strokeStyle="#a34a3a"; c.lineWidth=u*0.075;
    c.beginPath(); c.arc(x,my-u*0.1,u*0.18,Math.PI*0.18,Math.PI*0.82); c.stroke();
  }
  if(opt.glasses){                           /* 圓眼鏡 */
    c.strokeStyle="rgba(90,64,48,.9)"; c.lineWidth=Math.max(1.4,u*0.058);
    ell(c,x-u*0.42,ey,u*0.32,u*0.32); c.stroke();
    ell(c,x+u*0.42,ey,u*0.32,u*0.32); c.stroke();
    c.beginPath(); c.moveTo(x-u*0.1,ey-u*0.06);
    c.quadraticCurveTo(x,ey-u*0.14,x+u*0.1,ey-u*0.06); c.stroke();
    c.beginPath(); c.moveTo(x-u*0.74,ey-u*0.08); c.lineTo(x-u*0.94,ey-u*0.04); c.stroke();
    c.beginPath(); c.moveTo(x+u*0.74,ey-u*0.08); c.lineTo(x+u*0.94,ey-u*0.04); c.stroke();
  }
  if(opt.earring){
    [-1,1].forEach(function(sd){
      c.fillStyle="#ffd166"; ell(c,x+sd*u*0.96,ey+u*0.26,u*0.075,u*0.075); c.fill(); outline();
      c.fillStyle="#ff9ecb"; ell(c,x+sd*u*0.96,ey+u*0.42,u*0.07,u*0.1); c.fill(); outline();
    });
  }
  /* 手上道具 + 小圓手（手壓在道具握把上，不畫手指） */
  var ps=opt.propSide==null?1:opt.propSide;
  if(opt.prop) drawHeldProp(c,opt.prop,x+ps*u*0.8,y-u*0.98,u,ps);
  [-1,1].forEach(function(sd){
    c.fillStyle=skin; ell(c,x+sd*u*0.8,y-u*0.96,u*0.2,u*0.19); c.fill(); outline();
    ell(c,x+sd*u*0.64,y-u*1.06,u*0.09,u*0.09); c.fill(); outline();
  });
}
var SLOGANS={tower:"香酥現炸",treasure:"撈到賺到",balloon:"百發百中",rings:"套中大獎",
  pearls:"珍珠現煮",shrimp:"現釣現烤",claw:"夾到帶走",pinball:"彈珠換香腸",steak:"鐵板滋滋",dice:"十八仔拚輸贏"};
var VENDORS={
  tower:{shirt:"#e4572e",apron:true,hairStyle:"cap",capColor:"#b3541e",capChar:"雞",prop:"tongs",mouth:"open"},
  treasure:{shirt:"#2e86ab",apron:true,hairStyle:"short",prop:"net",skin:"#eebd8f"},
  balloon:{shirt:"#c94f7c",hairStyle:"bun",hair:"#3a2418",bow:"#ff8fb5",tie:"#ff8fb5",prop:"dart",mouth:"cat"},
  rings:{shirt:"#3d8b5f",apron:true,hairStyle:"cap",capColor:"#2e6b4a",capChar:"圈",prop:"ring"},
  pearls:{shirt:"#8e5bb5",apron:true,hairStyle:"pony",hair:"#241a12",tie:"#ffb7d9",prop:"cup",mouth:"cat"},
  shrimp:{shirt:"#d98a2b",apron:true,hairStyle:"cap",capColor:"#8a5a1e",capChar:"蝦",prop:"rod",skin:"#eebd8f"},
  claw:{shirt:"#4a6fd4",hairStyle:"short",glasses:true,prop:"joystick"},
  pinball:{shirt:"#b03a3a",apron:true,hairStyle:"short",hair:"#4a3220",mustache:true,prop:"marble"},
  steak:{shirt:"#5a3a2e",apron:true,hairStyle:"bandana",capColor:"#8e2f22",prop:"spatula",skin:"#e8b183"},
  dice:{shirt:"#5b7a2e",hairStyle:"short",necklace:true,pendant:"#ffd166",prop:"bowl",mouth:"open"},
  tofu:{shirt:"#7a5c8b",apron:true,hairStyle:"bun",hair:"#d8dbe2",tie:"#c94f7c",glasses:true,
        eyesClosed:true,wrinkles:true,brow:"#9a8a7a",skin:"#f6c79b",prop:"chopsticks"},
  fortune:{shirt:"#6b4a8b",hairStyle:"bun",hair:"#241430",tie:"#ffd166",hairpin:true,
           earring:true,necklace:true,eyes:"#6b4a9e",prop:"fortune"},
  drink:{shirt:"#2e7a6b",apron:true,hairStyle:"towel",prop:"shaker",mouth:"open",skin:"#eebd8f"},
  artist:{shirt:"#31456b",hairStyle:"capBack",capColor:"#31456b",hair:"#191410",headphones:true}
};


/* ---------- 人物素材：いらすとや（直接引用，裁切上半身） ----------
   授權：規約範圍內個人與商用免費、可編輯加工，著作權歸みふねたかし；
   商用一個作品免費上限 20 點，本作 14 位人物各 1 張、共 14 點（同一張
   用於街道攤位、NPC 對話肖像與遊戲畫面，算同一點）。素材本身不得再
   配布販售；同步 GitHub 時 README 須標明來源與點數清單（如下）。
   圖片嵌入作品本身 assets/npc/<id>.png，不熱連結 irasutoya 網站。
   載入失敗時退回自繪 drawPerson，不破圖。
   素材清單（角色 / 素材名稱 / 來源頁面）：
   tower    疊雞排塔老闆 / 揚げ物屋のイラスト
            https://www.irasutoya.com/2020/03/blog-post_639.html
   treasure 夜市撈寶老闆 / 金魚すくいの屋台のイラスト（裁切老闆）
            https://www.irasutoya.com/2018/10/blog-post_768.html
   balloon  射氣球老闆娘 / 花屋の店員さんのイラスト（職業）
            https://www.irasutoya.com/2012/12/blog-post_6094.html
   rings    套圈圈老闆 / 飴細工の屋台のイラスト（裁切老闆）
            https://www.irasutoya.com/2017/10/blog-post_239.html
   pearls   接珍珠老闆娘 / カフェの店員のイラスト（女性）
            https://www.irasutoya.com/2018/07/blog-post_579.html
   shrimp   釣蝦老闆 / 魚を釣った人のイラスト（男性）
            https://www.irasutoya.com/2019/10/blog-post_812.html
   claw     夾娃娃機老闆 / おもちゃ屋の店員のイラスト
            https://www.irasutoya.com/2015/01/blog-post_17.html
   pinball  彈珠台老闆 / 八百屋さんのイラスト
            https://www.irasutoya.com/2013/07/blog-post_2231.html
   steak    夜市牛排老闆 / シェフ・コックのイラスト（職業）
            https://www.irasutoya.com/2012/12/blog-post_7333.html
   dice     十八仔老闆 / 居酒屋で働く男性のイラスト
            https://www.irasutoya.com/2015/05/blog-post_733.html
   tofu     阿婆（臭豆腐）/ おばあちゃんのイラスト
            https://www.irasutoya.com/2012/06/blog-post_2456.html
   fortune  玉蘭阿姨（占卜）/ タロット占いのイラスト
            https://www.irasutoya.com/2015/03/blog-post_71.html
   drink    阿明哥（飲料攤）/ カフェの店員のイラスト（男性）
            https://www.irasutoya.com/2018/07/blog-post_178.html
   artist   小凱（街頭藝人）/ 立って弾き語りをする歌手のイラスト（男性）
            https://www.irasutoya.com/2019/05/blog-post_58.html
   h = 街道攤位上人物圖高（攤寬 w 的比例），依各圖頭身比微調。 */
var NPC_ART={
  /* dy：戴帽/高帽者往下移，避免帽子與眼睛被招牌遮住（攤高 h 的比例） */
  tower:{h:0.60,dy:0.04}, treasure:{h:0.53,dy:0.015}, balloon:{h:0.63,dy:0.02},
  rings:{h:0.59,dy:0.02}, pearls:{h:0.63}, shrimp:{h:0.59,dy:0.025},
  claw:{h:0.65,dy:0.025}, pinball:{h:0.63}, steak:{h:0.64,dy:0.04},
  dice:{h:0.61,dy:0.02}, tofu:{h:0.61}, fortune:{h:0.63},
  drink:{h:0.63}, artist:{h:0.65}
};
var NPC_IMG={};
Object.keys(NPC_ART).forEach(function(id){
  var im=new Image();
  im.onload=function(){
    clearStallSprites();               /* 素材到齊後重烤攤位 sprite */
    if(typeof npcCur!=="undefined"&&npcCur&&npcCur.id===id&&
       !$("npcView").classList.contains("hidden")) drawNpcPortrait(npcCur);
  };
  im.onerror=function(){ NPC_IMG[id]=null; clearStallSprites(); };
  im.src=(typeof NPC_ART_SRC!=="undefined"&&NPC_ART_SRC[id])||("assets/npc/"+id+".png");
  NPC_IMG[id]=im;
});
function clearStallSprites(){
  if(typeof sceneDirty!=="undefined")sceneDirty=true;
  if(typeof STALL_SPRITES!=="undefined"){ STALL_SPRITES={}; STALL_SPRITE_ORDER=[]; }
}
/* 把人物素材畫在攤台後方：cx=中心 x，bottomY=圖底 y（藏在攤台後），
   height=圖高。成功回傳 true；素材未載入/失敗回傳 false 由呼叫端退回自繪。 */
function drawVendorArt(c,id,cx,bottomY,height){
  var im=NPC_IMG[id];
  if(!im||!im.complete||!im.naturalWidth) return false;
  var w=height*im.naturalWidth/im.naturalHeight;
  glow(c,GLOW_WARM,cx,bottomY-height*0.55,height*0.58,0.32); /* 暖光融合 */
  c.drawImage(im,cx-w/2,bottomY-height,w,height);
  return true;
}

/* ---------- 蒸氣 ---------- */
function drawSteam(c,x,y,u,t,seed,n){
  if(ART_SPRITE_MODE) return; /* sprite 內不烤蒸氣，街道即時疊加才會動 */
  c.save(); c.lineCap="round";
  for(var i=0;i<(n||3);i++){
    var ph=(t*0.00045+seed+i*0.33)%1;
    var sx=x+(i-(n-1)/2)*u*0.9+Math.sin(ph*9+seed*7)*u*0.35;
    var sy=y-ph*u*3.4;
    c.strokeStyle="rgba(255,250,240,"+(0.5*(1-ph)).toFixed(3)+")";
    c.lineWidth=u*(0.32+ph*0.5);
    c.beginPath(); c.moveTo(sx,sy+u*0.8);
    c.quadraticCurveTo(sx+u*0.5,sy+u*0.2,sx,sy-u*0.7); c.stroke();
  }
  c.restore();
}

/* ---------- 各攤擺設道具（x,y=攤台面中心，u=攤寬/100） ---------- */
function drawProps(c,id,x,y,u,t,color){
  var i,j;
  if(id==="tower"){
    /* 炸鍋 */
    c.fillStyle=linGrad(c,x-26*u,y-16*u,x-4*u,y,[[0,"#9aa3b2"],[0.5,"#5d6675"],[1,"#39404d"]]);
    poly(c,[[x-27*u,y-15*u],[x-3*u,y-15*u],[x-6*u,y],[x-24*u,y]]); c.fill();
    c.fillStyle=linGrad(c,x-27*u,y-17*u,x-3*u,y-13*u,[[0,"#f7b733"],[1,"#d9822b"]]);
    ell(c,x-15*u,y-15*u,12*u,3.2*u); c.fill();
    c.fillStyle="rgba(255,240,200,.85)";
    for(i=0;i<9;i++){ ell(c,x-15*u+Math.sin(i*2.4+t*0.004)*8*u,y-15*u+Math.cos(i*3.1)*1.6*u,(1+((i*7)%3)*0.5)*u,(0.7+((i*5)%3)*0.4)*u); c.fill(); }
    chickenPiece(c,x-15*u,y-19*u,13*u,7*u,-0.15);
    drawSteam(c,x-15*u,y-21*u,u*1.1,t,0.2,3);
    /* 瀝油架 + 雞排 */
    c.strokeStyle="#8b95a5"; c.lineWidth=Math.max(1,u*0.55);
    for(i=0;i<4;i++){ c.beginPath(); c.moveTo(x+2*u,y-(2+i*2.4)*u); c.lineTo(x+24*u,y-(2+i*2.4)*u); c.stroke(); }
    chickenPiece(c,x+8*u,y-11*u,15*u,8*u,0.1);
    chickenPiece(c,x+19*u,y-9*u,14*u,7.5*u,-0.12);
    chickenPiece(c,x+13*u,y-16*u,13*u,7*u,0.05);
    /* 調味粉罐 */
    [[27,"#e04a4a","辣"],[34,"#f2c14e","椒"]].forEach(function(s){
      c.fillStyle=linGrad(c,x+s[0]*u,y-11*u,x+(s[0]+6)*u,y,[[0,"#f4f6f8"],[1,"#c3cad4"]]);
      rr(c,x+s[0]*u,y-11*u,6*u,11*u,1.6*u); c.fill();
      c.fillStyle=s[1]; rr(c,x+s[0]*u,y-13.5*u,6*u,3*u,1.2*u); c.fill();
      txt(c,s[2],x+(s[0]+3)*u,y-5.5*u,4.4*u,"#7a2d12");
    });
  }
  else if(id==="treasure"){
    /* 水池 */
    c.fillStyle=linGrad(c,x,y-20*u,x,y,[[0,"rgba(90,180,220,.55)"],[1,"rgba(30,110,160,.8)"]]);
    rr(c,x-34*u,y-20*u,68*u,20*u,3*u); c.fill();
    c.strokeStyle="rgba(200,240,255,.8)"; c.lineWidth=Math.max(1,u*0.7);
    c.beginPath();
    for(i=0;i<=20;i++) c.lineTo(x-33*u+i*3.3*u,y-19*u+Math.sin(i*1.4+t*0.005)*1.1*u);
    c.stroke();
    /* 漂浮寶物 */
    c.fillStyle="#e04a4a"; rr(c,x-24*u,y-17*u,9*u,12*u,1.5*u); c.fill();
    c.fillStyle="#ffd166"; ell(c,x-19.5*u,y-11*u,2.6*u,2.6*u); c.fill();
    plushBall(c,x-2*u,y-13*u,7*u,"#f2c6d8");
    c.fillStyle=linGrad(c,x+12*u,y-16*u,x+19*u,y-6*u,[[0,"#ffd166"],[1,"#e09a2b"]]);
    ell(c,x+15*u,y-11*u,6*u,6*u); c.fill();
    txt(c,"寶",x+15*u,y-11*u,6.5*u,"#7a2d12");
    c.fillStyle="rgba(255,255,255,.35)";
    ell(c,x-8*u,y-8*u,10*u,1.6*u); c.fill(); ell(c,x+20*u,y-5*u,8*u,1.3*u); c.fill();
    c.strokeStyle="rgba(220,245,255,.9)"; c.lineWidth=Math.max(1.2,u*0.8);
    rr(c,x-34*u,y-20*u,68*u,20*u,3*u); c.stroke();
    /* 撈網 */
    c.strokeStyle="#8a5a33"; c.lineWidth=Math.max(1.4,u*1.1); c.lineCap="round";
    c.beginPath(); c.moveTo(x+36*u,y-30*u); c.lineTo(x+16*u,y-15*u); c.stroke();
    c.strokeStyle="#e8f6ff"; c.lineWidth=Math.max(1.2,u*0.8);
    ell(c,x+12*u,y-14*u,7*u,4.6*u); c.stroke();
    c.strokeStyle="rgba(232,246,255,.55)"; c.lineWidth=Math.max(0.7,u*0.4);
    for(i=-2;i<=2;i++){ c.beginPath(); c.moveTo(x+(12+i*2.6)*u,y-18*u); c.lineTo(x+(12+i*2.6)*u,y-10*u); c.stroke(); }
  }
  else if(id==="balloon"){
    /* 氣球牆 */
    c.fillStyle=linGrad(c,x,y-46*u,x,y,[[0,"#4a2450"],[1,"#33173c"]]);
    rr(c,x-36*u,y-46*u,72*u,46*u,3*u); c.fill();
    c.strokeStyle="rgba(255,217,138,.5)"; c.lineWidth=Math.max(1,u*0.6);
    rr(c,x-36*u,y-46*u,72*u,46*u,3*u); c.stroke();
    var cols=["#ff6b6b","#ffd166","#6bcb77","#4d96ff","#ff9ecb","#ff9d5c"];
    for(j=0;j<3;j++) for(i=0;i<5;i++){
      var bx=x-27*u+i*13.5*u, by=y-38*u+j*13*u, col=cols[(i+j*2)%6];
      if(i===3&&j===1){ /* 被射破的位置 + 飛鏢 */
        c.strokeStyle="#ffd98a"; c.lineWidth=Math.max(1.2,u*0.8);
        c.beginPath(); c.moveTo(bx+7*u,by-8*u); c.lineTo(bx,by); c.stroke();
        c.fillStyle="#e04a4a"; poly(c,[[bx+7*u,by-8*u],[bx+11*u,by-11*u],[bx+9*u,by-5*u]]); c.fill();
        continue;
      }
      var bg2=c.createRadialGradient(bx-2.4*u,by-3*u,u,bx,by,7*u);
      bg2.addColorStop(0,shade(col,0.55)); bg2.addColorStop(0.6,col); bg2.addColorStop(1,shade(col,-0.35));
      c.fillStyle=bg2; ell(c,bx,by,5.6*u,6.6*u); c.fill();
      c.fillStyle="rgba(255,255,255,.75)"; ell(c,bx-2*u,by-2.8*u,1.5*u,2.3*u); c.fill();
      c.strokeStyle="rgba(255,255,255,.5)"; c.lineWidth=Math.max(0.7,u*0.4);
      c.beginPath(); c.moveTo(bx,by+6.6*u); c.quadraticCurveTo(bx+1.6*u,by+9*u,bx,by+11*u); c.stroke();
    }
  }
  else if(id==="rings"){
    /* 獎品陣列 */
    var prizes=[["#e04a4a","酒"],["#2e86ab","茶"],["#f2c14e","糖"],["#6bcb77","果"],["#c94f7c","娃"]];
    prizes.forEach(function(p,i2){
      var px=x-30*u+i2*15*u, ph=(i2%2?17:21)*u;
      c.fillStyle=linGrad(c,px,y-ph,px+9*u,y,[[0,shade(p[0],0.3)],[1,shade(p[0],-0.3)]]);
      rr(c,px,y-ph,9*u,ph,2*u); c.fill();
      c.fillStyle="#fff3d6"; rr(c,px+1.4*u,y-ph+4*u,6.2*u,7*u,1*u); c.fill();
      txt(c,p[1],px+4.5*u,y-ph+7.6*u,5*u,"#7a2d12");
      c.fillStyle=shade(p[0],-0.45); c.fillRect(px+2.6*u,y-ph-3*u,3.8*u,3.4*u);
    });
    /* 彩色圈圈 */
    [["#ff6b6b",-26,-24],["#ffd166",2,-30],["#4d96ff",27,-22]].forEach(function(r){
      c.strokeStyle=r[0]; c.lineWidth=Math.max(1.6,u*1.7);
      ell(c,x+r[1]*u,y+r[2]*u,8.5*u,3.4*u); c.stroke();
      c.strokeStyle="rgba(255,255,255,.65)"; c.lineWidth=Math.max(0.8,u*0.6);
      c.beginPath(); c.ellipse(x+r[1]*u,y+r[2]*u,8.5*u,3.4*u,0,Math.PI*1.1,Math.PI*1.6); c.stroke();
    });
  }
  else if(id==="pearls"){
    /* 飲料桶 */
    c.fillStyle=linGrad(c,x-36*u,y-26*u,x-16*u,y,[[0,"#d7dee8"],[0.5,"#9aa9bc"],[1,"#6b7a8f"]]);
    rr(c,x-36*u,y-26*u,19*u,26*u,3*u); c.fill();
    c.fillStyle="rgba(217,160,91,.85)"; rr(c,x-34.5*u,y-17*u,16*u,15.5*u,2*u); c.fill();
    c.fillStyle="#39404d"; c.fillRect(x-28.5*u,y-8*u,4*u,5*u);
    txt(c,"茶",x-26.5*u,y-21*u,6*u,"#31456b");
    /* 珍珠 jar */
    c.fillStyle="rgba(220,240,255,.4)"; rr(c,x+24*u,y-15*u,13*u,15*u,2.5*u); c.fill();
    c.fillStyle="#2b1a12";
    for(i=0;i<8;i++){ ell(c,x+(27+(i%3)*3.6)*u,y-(3+Math.floor(i/3)*3.4)*u,1.8*u,1.8*u); c.fill(); }
    c.strokeStyle="rgba(220,240,255,.85)"; c.lineWidth=Math.max(1,u*0.6);
    rr(c,x+24*u,y-15*u,13*u,15*u,2.5*u); c.stroke();
    /* 大珍奶杯 */
    teaCup(c,x+2*u,y,15*u,30*u);
  }
  else if(id==="shrimp"){
    /* 水槽 */
    c.fillStyle=linGrad(c,x,y-18*u,x,y,[[0,"rgba(90,190,220,.5)"],[1,"rgba(24,90,130,.85)"]]);
    rr(c,x-35*u,y-18*u,70*u,18*u,3*u); c.fill();
    c.strokeStyle="rgba(200,240,255,.85)"; c.lineWidth=Math.max(1,u*0.7);
    c.beginPath();
    for(i=0;i<=20;i++) c.lineTo(x-34*u+i*3.4*u,y-17.4*u+Math.sin(i*1.2+t*0.006)*1*u);
    c.stroke();
    shrimpShape(c,x-18*u,y-8*u,8*u,1); shrimpShape(c,x+4*u,y-6*u,7*u,-1); shrimpShape(c,x+20*u,y-10*u,6*u,1);
    c.fillStyle="rgba(255,255,255,.55)";
    for(i=0;i<7;i++){ ell(c,x-26*u+i*9*u,y-(4+((i*37+t*0.01)%11))*u,0.9*u,0.9*u); c.fill(); }
    c.strokeStyle="rgba(220,245,255,.9)"; rr(c,x-35*u,y-18*u,70*u,18*u,3*u); c.stroke();
    /* 釣竿與浮標 */
    c.strokeStyle="#8a5a33"; c.lineWidth=Math.max(1.4,u*1.1); c.lineCap="round";
    c.beginPath(); c.moveTo(x-38*u,y-34*u); c.quadraticCurveTo(x-6*u,y-40*u,x+16*u,y-30*u); c.stroke();
    c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=Math.max(0.8,u*0.45);
    c.beginPath(); c.moveTo(x+16*u,y-30*u); c.lineTo(x+16*u,y-16*u); c.stroke();
    c.fillStyle="#ff6b6b"; ell(c,x+16*u,y-15*u,2.2*u,3.4*u); c.fill();
    c.fillStyle="#fff7e8"; c.fillRect(x+13.8*u,y-16*u,4.4*u,1.8*u);
  }
  else if(id==="claw"){
    /* 玻璃機台 */
    c.fillStyle=linGrad(c,x-30*u,y-48*u,x+30*u,y,[[0,"#5a74c9"],[0.5,"#3d55a8"],[1,"#2a3a78"]]);
    rr(c,x-30*u,y-48*u,60*u,48*u,4*u); c.fill();
    c.fillStyle=linGrad(c,x,y-40*u,x,y-10*u,[[0,"rgba(190,225,255,.4)"],[1,"rgba(120,170,230,.18)"]]);
    rr(c,x-26*u,y-40*u,52*u,30*u,3*u); c.fill();
    plushBall(c,x-16*u,y-16*u,8.5*u,"#c98a5b"); plushBall(c,x-1*u,y-14*u,7.5*u,"#f2c6d8");
    plushBall(c,x+14*u,y-16*u,8*u,"#a8c8ec"); plushBall(c,x+6*u,y-22*u,6.5*u,"#ffd166");
    plushBall(c,x-9*u,y-23*u,6*u,"#b5e3b8");
    /* 夾爪 */
    c.strokeStyle="#dfe6f2"; c.lineWidth=Math.max(1.2,u*0.9);
    c.beginPath(); c.moveTo(x+4*u,y-40*u); c.lineTo(x+4*u,y-31*u); c.stroke();
    c.fillStyle="#dfe6f2"; rr(c,x-1*u,y-32*u,10*u,4*u,1.5*u); c.fill();
    c.lineWidth=Math.max(1.2,u*1);
    [[-1],[0],[1]].forEach(function(s){
      c.beginPath(); c.moveTo(x+(4+s[0]*4)*u,y-28*u);
      c.quadraticCurveTo(x+(4+s[0]*8)*u,y-23*u,x+(4+s[0]*5)*u,y-19*u); c.stroke();
    });
    /* 玻璃反光 */
    c.fillStyle="rgba(255,255,255,.16)";
    poly(c,[[x-22*u,y-40*u],[x-10*u,y-40*u],[x-20*u,y-10*u],[x-26*u,y-10*u]]); c.fill();
    /* 燈泡跑馬燈 + 操作台 */
    for(i=0;i<7;i++){
      var on=(Math.floor(t*0.004)+i)%2===0;
      c.fillStyle=on?"#ffd166":"#8a6a2e";
      ell(c,x-24*u+i*8*u,y-44*u,1.9*u,1.9*u); c.fill();
      if(on) glow(c,GLOW_WARM,x-24*u+i*8*u,y-44*u,5*u,0.55);
    }
    c.fillStyle="#22305e"; rr(c,x-26*u,y-9*u,52*u,9*u,2*u); c.fill();
    c.strokeStyle="#dfe6f2"; c.lineWidth=Math.max(1.2,u*0.9);
    c.beginPath(); c.moveTo(x-14*u,y-2*u); c.lineTo(x-16*u,y-8*u); c.stroke();
    c.fillStyle="#e04a4a"; ell(c,x-16.4*u,y-9*u,2.6*u,2.6*u); c.fill();
    c.fillStyle="#ffd166"; ell(c,x+12*u,y-4.5*u,3.4*u,2.2*u); c.fill();
    c.fillStyle="#6bcb77"; ell(c,x+21*u,y-4.5*u,3.4*u,2.2*u); c.fill();
  }
  else if(id==="pinball"){
    /* 木框台面（斜面） */
    c.fillStyle=linGrad(c,x-32*u,y-34*u,x+32*u,y,[[0,"#a06a3a"],[1,"#6e4423"]]);
    poly(c,[[x-26*u,y-36*u],[x+26*u,y-36*u],[x+34*u,y],[x-34*u,y]]); c.fill();
    c.fillStyle=linGrad(c,x,y-34*u,x,y-2*u,[[0,"#7a3a4d"],[1,"#54263a"]]);
    poly(c,[[x-22*u,y-33*u],[x+22*u,y-33*u],[x+29*u,y-3*u],[x-29*u,y-3*u]]); c.fill();
    c.fillStyle="#ffd98a";
    for(j=0;j<4;j++) for(i=0;i<5;i++){
      ell(c,x+(-17+i*8.5+(j%2)*4)*u,y-(28-j*6)*u,1.15*u,1.15*u); c.fill();
    }
    var slots=["#e04a4a","#f2c14e","#6bcb77","#4d96ff","#c94f7c"];
    slots.forEach(function(col,i2){
      c.fillStyle=col; rr(c,x+(-27+i2*11)*u,y-8*u,9.5*u,5.5*u,1*u); c.fill();
    });
    /* 彈珠 */
    var bx=x+Math.sin(t*0.0022)*14*u, by=y-24*u+Math.abs(Math.sin(t*0.0037))*12*u;
    var bg3=c.createRadialGradient(bx-1.4*u,by-1.6*u,u*0.4,bx,by,3.4*u);
    bg3.addColorStop(0,"#ffffff"); bg3.addColorStop(0.55,"#c9d2e0"); bg3.addColorStop(1,"#77839a");
    c.fillStyle=bg3; ell(c,bx,by,3.3*u,3.3*u); c.fill();
    glow(c,GLOW_WARM,x,y-20*u,26*u,0.28);
  }
  else if(id==="steak"){
    /* 鐵板 */
    c.fillStyle=linGrad(c,x-34*u,y-14*u,x+34*u,y,[[0,"#4a4a55"],[0.5,"#2b2b33"],[1,"#17171d"]]);
    ell(c,x,y-7*u,35*u,10.5*u); c.fill();
    c.strokeStyle="rgba(200,205,220,.5)"; c.lineWidth=Math.max(1,u*0.7);
    ell(c,x,y-7.6*u,33*u,9.4*u); c.stroke();
    /* 牛排 */
    c.fillStyle=linGrad(c,x-20*u,y-16*u,x+6*u,y-2*u,[[0,"#a85a44"],[0.6,"#7e3e2c"],[1,"#5c2b1e"]]);
    c.beginPath(); c.ellipse(x-7*u,y-9*u,17*u,7.5*u,-0.1,0,7); c.fill();
    c.fillStyle="rgba(255,226,196,.8)";
    c.beginPath(); c.ellipse(x-13*u,y-10.5*u,6*u,2.8*u,-0.15,0,7); c.fill();
    c.strokeStyle="rgba(46,20,10,.75)"; c.lineWidth=Math.max(1.2,u*1.1); c.lineCap="round";
    for(i=-2;i<=2;i++){ c.beginPath(); c.moveTo(x+(-16+i*6)*u,y-14.5*u); c.lineTo(x+(-11+i*6)*u,y-4*u); c.stroke(); }
    /* 荷包蛋 + 麵 */
    c.fillStyle="#fffaf0";
    c.beginPath(); c.ellipse(x+19*u,y-8*u,9*u,5*u,0.2,0,7); c.fill();
    var yg=c.createRadialGradient(x+18*u,y-9.4*u,u*0.4,x+19*u,y-8.6*u,3.6*u);
    yg.addColorStop(0,"#ffe08a"); yg.addColorStop(1,"#f29b2e");
    c.fillStyle=yg; ell(c,x+19*u,y-8.6*u,3.6*u,2.9*u); c.fill();
    c.strokeStyle="#f2d492"; c.lineWidth=Math.max(1,u*0.9);
    for(i=0;i<4;i++){ c.beginPath(); c.arc(x+(12+i*4)*u,y-3.4*u,2.6*u,Math.PI,0); c.stroke(); }
    drawSteam(c,x-4*u,y-17*u,u*1.25,t,0.55,4);
    /* 醬料瓶 */
    c.fillStyle="#e04a4a"; rr(c,x+30*u,y-14*u,5.5*u,14*u,2*u); c.fill();
    c.fillStyle="#fff3d6"; c.fillRect(x+31.4*u,y-17*u,2.8*u,3.4*u);
  }
  else if(id==="dice"){
    /* 桌布 + 碗公 */
    c.fillStyle=linGrad(c,x-36*u,y-8*u,x+36*u,y,[[0,"#a83a3a"],[1,"#7e2828"]]);
    poly(c,[[x-30*u,y-9*u],[x+30*u,y-9*u],[x+37*u,y],[x-37*u,y]]); c.fill();
    c.fillStyle="rgba(255,217,138,.8)";
    for(i=0;i<7;i++){ ell(c,x-27*u+i*9*u,y-4.5*u,1.1*u,1.1*u); c.fill(); }
    c.fillStyle=linGrad(c,x-16*u,y-16*u,x+16*u,y-6*u,[[0,"#f4f6f8"],[1,"#b9c2cf"]]);
    c.beginPath(); c.ellipse(x,y-13*u,17*u,5.4*u,0,0,Math.PI); c.fill();
    c.fillStyle="#31456b"; ell(c,x,y-13*u,17*u,5.4*u); c.fill();
    c.fillStyle="#e9eef5"; ell(c,x,y-13.4*u,14.6*u,4.2*u); c.fill();
    dieCube(c,x-8*u,y-19*u,7.5*u,6); dieCube(c,x+3*u,y-21*u,7.5*u,1); dieCube(c,x+13*u,y-17*u,6.5*u,4);
    /* 籌碼/硬幣 */
    for(i=0;i<3;i++){
      c.fillStyle=i%2?"#ffd166":"#f2b93c";
      ell(c,x-27*u,y-(2.5+i*2.2)*u,5*u,2*u); c.fill();
      c.strokeStyle="#b97f1e"; c.lineWidth=Math.max(0.8,u*0.5);
      ell(c,x-27*u,y-(2.5+i*2.2)*u,5*u,2*u); c.stroke();
    }
    txt(c,"香腸",x+27*u,y-6*u,5.4*u,"#ffe9bd");
    c.fillStyle="#c96a4a"; rr(c,x+19*u,y-13*u,16*u,4.6*u,2.3*u); c.fill();
    c.strokeStyle="rgba(255,230,200,.8)"; c.lineWidth=Math.max(0.8,u*0.6);
    for(i=0;i<3;i++){ c.beginPath(); c.moveTo(x+(23+i*4.5)*u,y-13*u); c.lineTo(x+(24.5+i*4.5)*u,y-8.6*u); c.stroke(); }
  }
  else if(id==="tofu"){
    /* 臭豆腐鍋 */
    c.fillStyle=linGrad(c,x-26*u,y-17*u,x+2*u,y,[[0,"#8b95a5"],[0.5,"#5d6675"],[1,"#39404d"]]);
    poly(c,[[x-27*u,y-16*u],[x+1*u,y-16*u],[x-3*u,y],[x-23*u,y]]); c.fill();
    c.fillStyle=linGrad(c,x-27*u,y-18*u,x+1*u,y-14*u,[[0,"#c98a3a"],[1,"#9a6425"]]);
    ell(c,x-13*u,y-16*u,14*u,3.6*u); c.fill();
    for(i=0;i<5;i++){
      c.fillStyle=i%2?"#e8b45c":"#d99a3e";
      rr(c,x+(-23+i*5.4)*u,y-(19+(i%2)*1.6)*u,5*u,4.6*u,1*u); c.fill();
      c.strokeStyle="rgba(140,90,30,.7)"; c.lineWidth=Math.max(0.7,u*0.45);
      rr(c,x+(-23+i*5.4)*u,y-(19+(i%2)*1.6)*u,5*u,4.6*u,1*u); c.stroke();
    }
    drawSteam(c,x-13*u,y-21*u,u*1.15,t,0.8,3);
    /* 泡菜罐 + 辣椒醬 */
    c.fillStyle="rgba(220,240,255,.4)"; rr(c,x+7*u,y-16*u,13*u,16*u,2.5*u); c.fill();
    c.fillStyle="#a8c66b";
    for(i=0;i<6;i++){ ell(c,x+(10+(i%3)*3.8)*u,y-(4+Math.floor(i/3)*5)*u,2.1*u,2.6*u); c.fill(); }
    c.strokeStyle="rgba(220,240,255,.85)"; c.lineWidth=Math.max(1,u*0.6);
    rr(c,x+7*u,y-16*u,13*u,16*u,2.5*u); c.stroke();
    c.fillStyle="#c93a2e"; rr(c,x+24*u,y-13*u,6*u,13*u,2*u); c.fill();
    txt(c,"辣",x+27*u,y-6.5*u,5*u,"#fff3d6");
    txt(c,"泡菜",x+13.5*u,y-19*u,5*u,"#ffe9bd");
  }
  else if(id==="fortune"){
    /* 占卜桌布 */
    c.fillStyle=linGrad(c,x-36*u,y-9*u,x+36*u,y,[[0,"#5a3a7d"],[1,"#3d2660"]]);
    poly(c,[[x-30*u,y-9*u],[x+30*u,y-9*u],[x+37*u,y],[x-37*u,y]]); c.fill();
    c.fillStyle="#ffd98a";
    [[-24,-5],[-8,-3],[10,-5],[25,-3]].forEach(function(s){
      c.beginPath();
      for(i=0;i<5;i++){ var a=-Math.PI/2+i*Math.PI*4/5;
        c.lineTo(x+s[0]*u+Math.cos(a)*2*u,y+s[1]*u+Math.sin(a)*2*u); }
      c.closePath(); c.fill();
    });
    /* 水晶球 */
    glow(c,GLOW_COOL,x-8*u,y-20*u,17*u,0.75);
    var cg=c.createRadialGradient(x-12*u,y-25*u,u,x-8*u,y-20*u,11*u);
    cg.addColorStop(0,"rgba(255,255,255,.95)"); cg.addColorStop(0.4,"rgba(170,210,255,.75)");
    cg.addColorStop(1,"rgba(90,110,220,.85)");
    c.fillStyle=cg; ell(c,x-8*u,y-20*u,10.5*u,10.5*u); c.fill();
    c.fillStyle="rgba(255,255,255,.9)"; ell(c,x-12*u,y-24.5*u,2.6*u,3.6*u); c.fill();
    c.fillStyle="#8a6a2e"; poly(c,[[x-15*u,y-11*u],[x-1*u,y-11*u],[x-3*u,y-6*u],[x-13*u,y-6*u]]); c.fill();
    /* 籤筒 */
    c.fillStyle=linGrad(c,x+14*u,y-18*u,x+27*u,y,[[0,"#a06a3a"],[1,"#6e4423"]]);
    rr(c,x+14*u,y-18*u,13*u,18*u,2*u); c.fill();
    c.strokeStyle="#e8cf9e"; c.lineWidth=Math.max(1,u*0.8); c.lineCap="round";
    for(i=0;i<6;i++){ c.beginPath(); c.moveTo(x+(16.5+i*1.9)*u,y-17*u);
      c.lineTo(x+(15.5+i*2.2)*u,y-(25+((i*13)%5))*u); c.stroke(); }
    c.fillStyle="#e04a4a"; ell(c,x+20.5*u,y-9*u,4.4*u,4.4*u); c.fill();
    txt(c,"籤",x+20.5*u,y-9*u,5.4*u,"#fff3d6");
    /* 牌卡扇 */
    for(i=-1;i<=1;i++){
      c.save(); c.translate(x-27*u,y-3*u); c.rotate(i*0.32);
      c.fillStyle="#fff7e8"; rr(c,-4.5*u,-13*u,9*u,13*u,1.4*u); c.fill();
      c.strokeStyle="#8e5bb5"; c.lineWidth=Math.max(0.8,u*0.55);
      rr(c,-3.4*u,-11.8*u,6.8*u,10.6*u,1*u); c.stroke();
      c.fillStyle="#8e5bb5"; ell(c,0,-6.5*u,1.9*u,1.9*u); c.fill();
      c.restore();
    }
  }
  else if(id==="drink"){
    /* 兩個飲料桶 */
    [["#7a9a4d","青草",-34],["#d98a2b","冬瓜",-9]].forEach(function(d){
      c.fillStyle=linGrad(c,x+d[2]*u,y-30*u,x+(d[2]+21)*u,y,[[0,"#e6ecf3"],[0.5,"#aab7c8"],[1,"#77879c"]]);
      rr(c,x+d[2]*u,y-30*u,21*u,30*u,3.5*u); c.fill();
      c.fillStyle=d[0]; c.globalAlpha=0.82;
      rr(c,x+(d[2]+2)*u,y-19*u,17*u,17*u,2.5*u); c.fill(); c.globalAlpha=1;
      c.fillStyle="rgba(255,255,255,.5)"; c.fillRect(x+(d[2]+3.5)*u,y-28*u,3.4*u,26*u);
      c.fillStyle="#39404d"; c.fillRect(x+(d[2]+8)*u,y-7*u,5*u,6*u);
      txt(c,d[1],x+(d[2]+10.5)*u,y-24.5*u,6*u,"#31456b");
    });
    /* 杯子疊 + 吸管 */
    for(i=0;i<3;i++){
      c.fillStyle="rgba(255,248,232,.92)";
      poly(c,[[x+19*u,y-(4+i*4.6)*u],[x+30*u,y-(4+i*4.6)*u],[x+28.4*u,y-(0.5+i*4.6)*u],[x+20.6*u,y-(0.5+i*4.6)*u]]); c.fill();
      c.strokeStyle="rgba(160,130,90,.6)"; c.lineWidth=Math.max(0.7,u*0.45); c.stroke();
    }
    c.strokeStyle="#e04a4a"; c.lineWidth=Math.max(1.2,u*1); c.lineCap="round";
    for(i=0;i<4;i++){ c.beginPath(); c.moveTo(x+(33+i*1.8)*u,y-2*u);
      c.lineTo(x+(31+i*2.4)*u,y-17*u); c.stroke(); }
    teaCup(c,x+24*u,y-13*u,8*u,15*u);
  }
  else if(id==="artist"){
    /* 音箱 + 打賞罐（吉他與麥克風在いらすとや人物素材裡） */
    c.fillStyle=linGrad(c,x-34*u,y-24*u,x-12*u,y,[[0,"#3a3f4d"],[1,"#1d2029"]]);
    rr(c,x-34*u,y-24*u,22*u,24*u,3*u); c.fill();
    c.strokeStyle="rgba(255,217,138,.55)"; c.lineWidth=Math.max(1,u*0.6);
    rr(c,x-34*u,y-24*u,22*u,24*u,3*u); c.stroke();
    c.fillStyle="#14161d"; ell(c,x-23*u,y-11*u,7.6*u,7.6*u); c.fill();
    c.strokeStyle="#5d6675"; ell(c,x-23*u,y-11*u,5*u,5*u); c.stroke();
    ell(c,x-23*u,y-11*u,2.2*u,2.2*u); c.stroke();
    c.fillStyle="#ffd166"; ell(c,x-28*u,y-20.5*u,1.3*u,1.3*u); c.fill();
    c.fillStyle="#6bcb77"; ell(c,x-23*u,y-20.5*u,1.3*u,1.3*u); c.fill();
    /* 打賞罐 */
    c.fillStyle="rgba(220,240,255,.4)"; rr(c,x+8*u,y-13*u,11*u,13*u,2*u); c.fill();
    c.fillStyle="#ffd166";
    for(i=0;i<5;i++){ ell(c,x+(11+(i%2)*4.4)*u,y-(3+Math.floor(i/2)*2.6)*u,2.6*u,1.1*u); c.fill(); }
    c.strokeStyle="rgba(220,240,255,.85)"; c.lineWidth=Math.max(1,u*0.6);
    rr(c,x+8*u,y-13*u,11*u,13*u,2*u); c.stroke();
    txt(c,"打賞",x+13.5*u,y-16*u,5*u,"#ffe9bd");
  }
  drawPropsExtra(c,id,x,y,u,t,color);
}
function chickenPiece(c,x,y,w,h,rot){
  /* 雞排：不規則酥皮輪廓 + 焦脆描邊 + 顆粒 + 油光，不是橢圓餅乾 */
  c.save(); c.translate(x,y); c.rotate(rot||0);
  var gr=c.createRadialGradient(-w*0.22,-h*0.34,w*0.08,0,0,w*0.64);
  gr.addColorStop(0,"#f4bc62"); gr.addColorStop(0.55,"#dd9238"); gr.addColorStop(1,"#9c5718");
  c.fillStyle=gr;
  c.beginPath();
  var bumps=14;
  for(var bi=0;bi<=bumps;bi++){
    var a=bi/bumps*Math.PI*2;
    var rr2=1+Math.sin(bi*2.7)*0.055+Math.cos(bi*4.3)*0.04;
    var bx=Math.cos(a)*w/2*rr2, by=Math.sin(a)*h/2*rr2;
    if(bi===0)c.moveTo(bx,by);
    else{
      var pa=(bi-0.5)/bumps*Math.PI*2;
      var pr2=1+Math.sin((bi-0.5)*2.7)*0.055+Math.cos((bi-0.5)*4.3)*0.04;
      c.quadraticCurveTo(Math.cos(pa)*w/2*pr2*1.04,Math.sin(pa)*h/2*pr2*1.1,bx,by);
    }
  }
  c.closePath(); c.fill();
  c.strokeStyle="rgba(110,54,12,.9)"; c.lineWidth=Math.max(1.2,w*0.028); c.stroke();
  /* 酥皮顆粒（大小不一，亮暗兩層） */
  var gn=w>90?42:16;
  for(var i=0;i<gn;i++){
    var px=Math.sin(i*12.9898)*w*0.42, py=Math.cos(i*7.233)*h*0.34;
    var gs=Math.min(w*0.035,3.2)*(0.7+((i*37)%10)/14);
    c.fillStyle=i%3?"rgba(255,226,164,.9)":"rgba(146,82,22,.65)";
    ell(c,px,py,gs,gs*0.78); c.fill();
  }
  /* 油光 + 胡椒粉 */
  c.fillStyle="rgba(255,240,200,.34)";
  c.beginPath(); c.ellipse(-w*0.18,-h*0.22,w*0.3,h*0.2,-0.18,0,7); c.fill();
  c.fillStyle="rgba(70,40,16,.75)";
  for(var j=0;j<gn*0.55;j++){
    ell(c,Math.cos(j*9.7)*w*0.4,Math.sin(j*5.3)*h*0.36,Math.max(0.7,w*0.008),Math.max(0.7,w*0.008));
    c.fill();
  }
  c.restore();
}
function plushBall(c,x,y,r,color){
  c.fillStyle=shade(color,-0.08);
  ell(c,x-r*0.62,y-r*0.72,r*0.34,r*0.34); c.fill();
  ell(c,x+r*0.62,y-r*0.72,r*0.34,r*0.34); c.fill();
  c.fillStyle=shade(color,0.35);
  ell(c,x-r*0.62,y-r*0.72,r*0.17,r*0.17); c.fill();
  ell(c,x+r*0.62,y-r*0.72,r*0.17,r*0.17); c.fill();
  var gr=c.createRadialGradient(x-r*0.35,y-r*0.4,r*0.2,x,y,r*1.05);
  gr.addColorStop(0,shade(color,0.4)); gr.addColorStop(1,shade(color,-0.18));
  c.fillStyle=gr; ell(c,x,y,r,r*0.94); c.fill();
  ink(c,Math.max(1,r*0.06),0.42); ell(c,x,y,r,r*0.94); c.stroke();
  c.strokeStyle="rgba(255,217,138,.5)"; c.lineWidth=Math.max(1,r*0.08); c.lineCap="round";
  c.beginPath(); c.ellipse(x,y,r*0.94,r*0.88,0,Math.PI*0.15,Math.PI*0.55); c.stroke();
  c.fillStyle="#2b1a12";
  ell(c,x-r*0.32,y-r*0.08,r*0.09,r*0.13); c.fill();
  ell(c,x+r*0.32,y-r*0.08,r*0.09,r*0.13); c.fill();
  c.fillStyle="rgba(255,255,255,.9)";
  ell(c,x-r*0.29,y-r*0.13,r*0.03,r*0.045); c.fill();
  ell(c,x+r*0.35,y-r*0.13,r*0.03,r*0.045); c.fill();
  c.strokeStyle="#8a5a4a"; c.lineWidth=Math.max(1,r*0.07); c.lineCap="round";
  c.beginPath(); c.arc(x,y+r*0.16,r*0.26,Math.PI*0.2,Math.PI*0.8); c.stroke();
  c.fillStyle="rgba(255,140,150,.5)";
  ell(c,x-r*0.56,y+r*0.24,r*0.18,r*0.11); c.fill();
  ell(c,x+r*0.56,y+r*0.24,r*0.18,r*0.11); c.fill();
}
function teaCup(c,x,yTopBase,hw,hh){
  /* x 中心, yTopBase = 杯底 y, hw 半寬, hh 高 */
  var top=yTopBase-hh;
  c.fillStyle=linGrad(c,x-hw,top,x+hw,yTopBase,[[0,"rgba(255,244,220,.95)"],[1,"rgba(240,220,190,.9)"]]);
  poly(c,[[x-hw,top],[x+hw,top],[x+hw*0.76,yTopBase],[x-hw*0.76,yTopBase]]); c.fill();
  ink(c,Math.max(1,hw*0.07),0.45);
  poly(c,[[x-hw,top],[x+hw,top],[x+hw*0.76,yTopBase],[x-hw*0.76,yTopBase]]); c.stroke();
  c.fillStyle=linGrad(c,x,top+hh*0.22,x,yTopBase,[[0,"#e8b877"],[1,"#c98a45"]]);
  poly(c,[[x-hw*0.94,top+hh*0.24],[x+hw*0.94,top+hh*0.24],[x+hw*0.76,yTopBase],[x-hw*0.76,yTopBase]]); c.fill();
  c.fillStyle="#2b1a12";
  for(var i=0;i<9;i++){
    ell(c,x-hw*0.55+(i%4)*hw*0.36,yTopBase-hh*0.07-Math.floor(i/4)*hh*0.11,hw*0.14,hw*0.14); c.fill();
  }
  c.fillStyle="rgba(255,255,255,.4)";
  poly(c,[[x-hw*0.72,top+hh*0.06],[x-hw*0.4,top+hh*0.06],[x-hw*0.5,yTopBase-hh*0.05],[x-hw*0.66,yTopBase-hh*0.05]]); c.fill();
  c.fillStyle="#fff7e8"; ell(c,x,top,hw,hw*0.24); c.fill();
  c.strokeStyle="rgba(170,130,80,.7)"; c.lineWidth=Math.max(1,hw*0.06);
  ell(c,x,top,hw,hw*0.24); c.stroke();
  /* 吸管 */
  c.save(); c.translate(x+hw*0.34,top); c.rotate(0.32);
  c.fillStyle="#e04a6b"; rr(c,-hw*0.13,-hh*0.52,hw*0.26,hh*0.56,hw*0.1); c.fill();
  c.fillStyle="rgba(255,255,255,.75)";
  for(var j=0;j<3;j++) c.fillRect(-hw*0.13,-hh*(0.44-j*0.15),hw*0.26,hh*0.055);
  c.restore();
}
function shrimpShape(c,x,y,s,dir){
  c.save(); c.translate(x,y); c.scale(dir,1);
  c.strokeStyle="#f08a5c"; c.lineCap="round";
  for(var i=0;i<4;i++){
    c.lineWidth=s*(0.34-i*0.05);
    c.beginPath(); c.arc(-s*0.1+i*s*0.34,-Math.sin(i*0.9)*s*0.22,s*0.3,Math.PI*0.9,Math.PI*1.9); c.stroke();
  }
  c.strokeStyle="rgba(255,220,190,.9)"; c.lineWidth=s*0.09;
  c.beginPath(); c.moveTo(s*0.95,-s*0.3); c.quadraticCurveTo(s*1.7,-s*0.85,s*2.1,-s*0.7); c.stroke();
  c.beginPath(); c.moveTo(s*0.95,-s*0.18); c.quadraticCurveTo(s*1.6,-s*0.4,s*2.05,-s*0.18); c.stroke();
  c.fillStyle="#7a2d12"; ell(c,s*0.92,-s*0.32,s*0.1,s*0.1); c.fill();
  c.restore();
}
function dieCube(c,x,y,s,v){
  /* 等角骰子：頂面+正面+側面 */
  c.fillStyle="#f7f2e4";
  poly(c,[[x-s,y-s*0.5],[x,y-s],[x+s,y-s*0.5],[x,y]]); c.fill();
  c.fillStyle="#fffaf0";
  poly(c,[[x-s,y-s*0.5],[x,y],[x,y+s],[x-s,y+s*0.5]]); c.fill();
  c.fillStyle="#e3dac6";
  poly(c,[[x,y],[x+s,y-s*0.5],[x+s,y+s*0.5],[x,y+s]]); c.fill();
  c.strokeStyle="rgba(150,130,95,.7)"; c.lineWidth=Math.max(0.8,s*0.07);
  poly(c,[[x-s,y-s*0.5],[x,y-s],[x+s,y-s*0.5],[x+s,y+s*0.5],[x,y+s],[x-s,y+s*0.5]]); c.stroke();
  c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+s);
  c.moveTo(x-s,y-s*0.5); c.lineTo(x,y); c.lineTo(x+s,y-s*0.5); c.stroke();
  var P={1:[[0,0]],2:[[-0.42,-0.42],[0.42,0.42]],3:[[-0.45,-0.45],[0,0],[0.45,0.45]],
    4:[[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]],
    5:[[-0.48,-0.48],[0.48,-0.48],[0,0],[-0.48,0.48],[0.48,0.48]],
    6:[[-0.48,-0.55],[0.48,-0.55],[-0.48,0],[0.48,0],[-0.48,0.55],[0.48,0.55]]};
  c.fillStyle=v===1?"#e04a4a":"#2b2b33";
  /* 正面（左下）點數 */
  P[v].forEach(function(p){
    ell(c,x-s*0.5+p[0]*s*0.72,y+s*0.28+p[1]*s*0.72-Math.abs(p[0])*s*0.18,s*0.13,s*0.15); c.fill();
  });
  /* 頂面兩點 */
  c.fillStyle="#2b2b33";
  ell(c,x-s*0.34,y-s*0.52,s*0.11,s*0.07); c.fill();
  ell(c,x+s*0.34,y-s*0.52,s*0.11,s*0.07); c.fill();
}
function drawGuitar(c,x,y,u,rot){
  c.save(); c.translate(x,y); c.rotate(rot||-0.5);
  var gr=c.createRadialGradient(-u*1.2,-u*1.4,u*0.4,0,0,u*4.4);
  gr.addColorStop(0,"#e0a55c"); gr.addColorStop(0.65,"#b97a35"); gr.addColorStop(1,"#8a5520");
  c.fillStyle=gr;
  c.beginPath();
  c.ellipse(0,u*1.5,u*2.9,u*2.5,0,0,7); c.fill();
  c.beginPath(); c.ellipse(0,-u*0.9,u*2.15,u*1.95,0,0,7); c.fill();
  c.strokeStyle="rgba(90,50,16,.85)"; c.lineWidth=u*0.22;
  c.beginPath(); c.ellipse(0,u*1.5,u*2.9,u*2.5,0,0,7); c.stroke();
  c.fillStyle="#2b1a0e"; ell(c,0,-u*0.35,u*1.05,u*1.05); c.fill();
  c.strokeStyle="#f2d492"; c.lineWidth=u*0.16;
  ell(c,0,-u*0.35,u*1.28,u*1.28); c.stroke();
  c.fillStyle="#5a3a1e"; rr(c,-u*0.55,-u*7.6,u*1.1,u*5.4,u*0.3); c.fill();
  c.fillStyle="#3a2412"; rr(c,-u*0.72,-u*8.7,u*1.44,u*1.3,u*0.3); c.fill();
  c.strokeStyle="rgba(255,240,200,.85)"; c.lineWidth=Math.max(0.7,u*0.09);
  for(var i=-2;i<=2;i++){
    c.beginPath(); c.moveTo(i*u*0.22,-u*8.4); c.lineTo(i*u*0.3,u*2.6); c.stroke();
  }
  c.fillStyle="#3a2412"; rr(c,-u*1.5,u*2.3,u*3,u*0.55,u*0.2); c.fill();
  c.restore();
}


/* ---------- 攤位 sprite 快取 ----------
   每攤正面預渲染到 1024px offscreen（結構＋招牌＋擺設＋老闆），
   街道上依透視縮放貼上；眨眼/蒸氣/燈光呼吸即時疊加。
   只快取近中距離攤位（w>64），LRU 上限 8 張控制記憶體。 */
var STALL_SPRITES={}, STALL_SPRITE_ORDER=[];
var SPRITE_W=704, SPRITE_H=904, SPRITE_STALL_W=568, SPRITE_CX=352, SPRITE_GY=858;
