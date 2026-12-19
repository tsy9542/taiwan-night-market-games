/* 今晚逛夜市 — 第一人稱街道與 RWD 視角 */
"use strict";

/* ================= 第一人稱主街 =================
   兩側攤位面向走道。換排時沿中線平移，固定水平線。 */
var STALLS = STREET.map(function(key,i){
  var isNpc = key.indexOf("npc:")===0;
  return { key:key, isNpc:isNpc, idx:i,
    id: isNpc ? key.slice(4) : key,
    side: i%2===0 ? -1 : 1,          /* -1 左手邊 / 1 右手邊 */
    data: isNpc ? NPC_BY_ID[key.slice(4)] : GAME_BY_ID[key] };
});
var stopIndex=0, focusStall=STALLS[0], hitRects=[], streetActive=false;
var streetCv = $("streetCanvas"), sctx = streetCv.getContext("2d");
var introCv = $("introCanvas"), ictx = introCv.getContext("2d");
var viewW = 0, viewH = 0, introActive = false, introStart = 0;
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
  ART_SPRITE_MODE=true;
  try{ drawStall(c,st,SPRITE_CX,SPRITE_GY,SPRITE_STALL_W,1200+st.idx*700); }
  finally{ ART_SPRITE_MODE=false; }
  STALL_SPRITES[st.id]=cv; STALL_SPRITE_ORDER.push(st.id);
  while(STALL_SPRITE_ORDER.length>10){
    var evict=STALL_SPRITE_ORDER.shift();
    delete STALL_SPRITES[evict];
  }
  return cv;
}
/* 人物為いらすとや靜態素材，不再疊加自繪眨眼（會蓋住素材臉部） */
function drawStallFx(c,st,cx,gy,w,h,counterY,t){
  /* 即時動態疊加：蒸氣 / 水光 / 燈條 / 招牌呼吸 / 音符 */
  var u=w/100, propsX=cx-st.side*w*0.22, propsY=counterY-h*0.015;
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
/* ---------- 攤位本體 ---------- */
function drawStall(c,st,cx,gy,w,t){
  var h=w*1.42,top=gy-h;
  var u=w/100, color=st.data.color||st.data.awn||"#c94f4f";
  var innerX=cx-st.side*w/2, outerX=cx+st.side*w/2;
  var counterY=gy-h*0.34;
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
  /* 攤台側面 + 台面 */
  c.fillStyle=shade(color,-0.45);
  poly(c,[[innerX,counterY],[innerX-st.side*w*0.17,counterY-h*0.045],
          [innerX-st.side*w*0.17,gy-h*0.03],[innerX,gy]]); c.fill();
  c.fillStyle=linGrad(c,cx,counterY-h*0.05,cx,counterY+h*0.02,[[0,"#c9d2de"],[0.5,"#8b95a5"],[1,"#5d6675"]]);
  poly(c,[[cx-w/2,counterY],[innerX-st.side*w*0.17,counterY-h*0.045],
          [outerX,counterY-h*0.045],[cx+w/2,counterY]]); c.fill();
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

/* 遠景的屋頂、水塔與窗燈僅在尺寸改變時重畫。 */
function drawBackdrop(c,w,h){
  var mid=w/2, horizon=h*.56, u=Math.min(w,h);
  c.save();
  c.fillStyle=linGrad(c,0,0,0,horizon,[[0,"#071925"],[.44,"#18405a"],[.8,"#63758b"],[1,"#f4a675"]]);
  c.fillRect(0,0,w,h);
  STARS.forEach(function(s){
    c.fillStyle="rgba(255,237,196,.62)";
    ell(c,w*s.x,h*s.y,s.r*.75,s.r*.75);c.fill();
  });
  var mx=mid+u*.093,my=h*.337;
  glow(c,GLOW_WARM,mx,my,u*.16,.62);
  c.fillStyle="#ffedbf";ell(c,mx,my,u*.044,u*.044);c.fill();
  for(var j=0;j<10;j++){
    c.fillStyle="rgba(239,204,182,.23)";
    ell(c,mid+Math.sin(82*j)*w*.45,h*(.26+.016*j),u*(.04+.03*(j%5)),u*.002);c.fill();
  }
  /* 街尾的山稜 */
  for(var row=0;row<2;row++){
    c.fillStyle=["#495d75","#344d64"][row];
    c.beginPath();c.moveTo(0,horizon);
    for(var i=0;i<=32;i++) c.lineTo(i*w/32,h*(.43+row*.05+Math.sin(i*.83+row)*.018+Math.cos(i*4)*.012));
    c.lineTo(w,horizon);c.fill();
  }
  [-1,1].forEach(function(side){
    var step=u*.085;
    for(var i=0;i*step<w/2;i++){
      var x=mid+side*(i+.5)*step-step/2,k=i*31+side*5;
      var y=h*(.51-Math.min(i,6)*.036-.06*Math.abs(Math.sin(k*.7)));
      c.fillStyle=i<3?"#253f54":"#142f43";
      c.fillRect(x-.5,y,step+1,horizon-y);
      c.fillRect(x-2,y-3,step+4,4);
      if(i%3===1){
        c.fillRect(x+step*.3,y-step*.37,step*.41,step*.37);
        ell(c,x+step*.505,y-step*.37,step*.205,step*.07);c.fill();
        c.fillStyle="#496175";
        for(var b=1;b<4;b++) c.fillRect(x+step*.3,y-step*.09*b,step*.4,1);
      }else{
        c.fillRect(x+step*.5,y-u*.038,1.5,u*.038);
        c.fillRect(x+step*.4,y-u*.03,step*.25,1);
      }
      for(var r=0;r<6;r++) for(var col=0;col<3;col++){
        c.fillStyle=(k+col*7+r*5)%4===0?"#eec089":(k+col*3+r)%3===0?"#678796":"#0c2235";
        c.fillRect(x+step*(.13+col*.28),y+step*(.14+.32*r),step*.135,step*.19);
      }
    }
  });
  /* 塔樓 */
  var tx=mid-u*.07,ty=h*.463;
  c.fillStyle="#184455";c.fillRect(tx-1,ty-h*.186,2,h*.2);
  c.fillRect(tx-u*.012,ty-h*.15,u*.024,h*.16);
  for(var f=0;f<8;f++){
    var yy=ty-f*h*.016;
    c.fillStyle="#14394d";poly(c,[[tx-u*.022,yy],[tx+u*.022,yy],[tx+u*.028,yy-h*.017],[tx-u*.028,yy-h*.017]]);c.fill();
    c.fillStyle="#7ac1bf";c.fillRect(tx-u*.027,yy-h*.016,u*.054,1.2);
    c.fillStyle="#ffcb86";c.fillRect(tx+u*.013,yy-h*.01,1.8,1.8);
  }
  c.fillStyle="#ff866c";ell(c,tx,ty-h*.186,1.7,1.7);c.fill();
  glow(c,GLOW_WARM,mid,horizon,h*.21,.5);
  c.fillStyle=linGrad(c,0,horizon,0,h,[[0,"#675059"],[.28,"#344354"],[1,"#0c202e"]]);
  c.fillRect(0,horizon,w,h-horizon);
  if(c!==scenery.getContext("2d"))drawPaving(c,w,h,0);
  /* 前後兩排燈串，前排有紅紙燈籠和小燈泡 */
  for(var row=0;row<2;row++){
    var count=Math.max(5,Math.round(w/(u*.13))|1),base=h*(row?.075:.18),sag=h*(row?.104:.084);
    c.strokeStyle="#0a1d2b";c.lineWidth=row?2.5:1.5;
    c.beginPath();c.moveTo(0,base);c.quadraticCurveTo(mid,base+sag*2,w,base);c.stroke();
    for(var j=0;j<count;j++){
      var frac=(j+.5)/count,lx=w*frac,ly=base+4*frac*(1-frac)*sag;
      var big=row&&j%2===0,rad=u*(big?.027:row?.008:.005);
      c.fillStyle="#081a29";c.fillRect(lx-1,ly,2,rad*.85);
      if(big)lantern(c,lx,ly+rad*1.78,rad,rad*1.22,1,2000+j);
      else {
        glow(c,GLOW_WARM,lx,ly+rad,rad*5,.86);
        c.fillStyle="#ffe3ac";ell(c,lx,ly+rad,rad*.82,rad);c.fill();
      }
    }
  }
  c.fillStyle=linGrad(c,0,h*.88,0,h,[[0,"rgba(12,32,46,0)"],[1,"#0c202e"]]);
  c.fillRect(0,h*.88,w,h*.12+1);
  c.restore();
}

/* 地面用連續的世界座標，每排四列磚，遠處移得慢、近處移得快。 */
function drawPaving(c,w,h,position){
  var mid=w/2,vp=h*.56,unit=Math.min(w,h);
  var travel=position*4;
  c.save();
  c.lineWidth=1;
  for(var i=0;i<=16;i++){
    var d=i+travel%2;
    var y=vp+h*.00168*d*d,yy=vp+h*.00168*(d+1)*(d+1);
    if(y>=h)break;
    var tile=unit*(.025+.009*d),limit=Math.min(22,Math.ceil(mid/tile));
    c.strokeStyle="rgba(5,22,35,.37)";
    c.beginPath();c.moveTo(0,y);c.lineTo(w,y);
    for(var j=-limit;j<=limit;j++){
      var n=j+(i%2)*.5;
      c.moveTo(mid+n*tile,y);c.lineTo(mid+n*(tile+unit*.009),yy);
    }
    c.stroke();
    c.fillStyle="rgba(215,233,218,.085)";c.fillRect(0,y+1,w,1);
  }
  for(var k=0;k<110;k++){
    var z=(k*.618034+position*.25)%1;
    var x=mid+Math.sin(k*32)*(.04+z*z*.32)*unit;
    c.fillStyle=k%3?"rgba(255,201,132,.2)":"rgba(194,229,244,.23)";
    c.fillRect(x,vp+z*z*h*.43,(.003+(k%5)*.004)*unit,1+z);
  }
  c.fillStyle=linGrad(c,0,h*.87,0,h,[[0,"rgba(12,32,46,0)"],[1,"#0c202e"]]);
  c.fillRect(0,h*.87,w,h*.13+1);c.restore();
}
var scenery=document.createElement("canvas"),lastFrameT=0,sceneHeight=0,sceneDirty=true;
var walk=null,streetPos=0,walkway={};
var lastRow=Math.floor((STALLS.length-1)/2);
function finishWalk(){
  walk=null;streetPos=Math.floor(stopIndex/2);
  $("pavement").classList.remove("stepping");sceneDirty=true;
}
function tickWalk(t){
  if(!walk)return;
  if(quietStreet()){finishWalk();return;}
  /* 遇到慢裝置或中途掉格，限制單幀位移，不跳過整段腳步。 */
  if(walk.previous!=null&&t-walk.previous>58)walk.start+=t-walk.previous-58;
  walk.previous=t;
  var p=clamp((t-walk.start)/walk.duration,0,1);
  /* 起步和停下時速度皆為零。一次只走一排，不累積慣性。 */
  streetPos=walk.from+(walk.to-walk.from)*p*p*(3-2*p);
  if(p>.51&&!walk.second){walk.second=true;footfall(true);}
  if(p>=1)finishWalk();
}
function placeWalkway(w,h){
  var end=$("focusCard").getBoundingClientRect().top;
  var height=clamp(end-h*.68-10,84,150),mid=w/2;
  var top=end-height-5;
  var nav=$("pavement");
  nav.style.top=top+"px";nav.style.height=height+"px";
  walkway={split:top+height/2,top:Math.max(h*.625,top-22),bottom:end,mid:mid,span:Math.min(w*.504,h*1.18)};
}
function floorDirection(x,y){
  var lane=walkway;
  if(!lane.span||y<lane.top||y>=lane.bottom)return 0;
  var half=lane.span*(y/sceneHeight-.56)/.337;
  if(Math.abs(x-lane.mid)>half*.96)return 0;
  var row=Math.floor(stopIndex/2);
  return row===0?1:row===lastRow?-1:y<lane.split?1:-1;
}
/* 近景改用有界的深度曲線，避免攤位接近鏡頭時突然放大。 */
function streetDepth(distance,r){
  if(distance>=1)return 1/(1+distance*(1/r-1));
  if(distance<0)return 1-distance*(1-r);
  return 1-(1-r)*distance*(1+(1-r)*distance*(1-distance));
}
/* 道具和攤面各自快取，走動時不逐幀重建複雜的向量路徑。 */
var propCache={};
function propsFor(st){
  if(propCache[st.id])return propCache[st.id];
  var pic=document.createElement("canvas");
  pic.width=400;pic.height=380;
  ART_SPRITE_MODE=true;
  try{drawProps(pic.getContext("2d"),st.id,200,310,5,1200,st.data.color);}
  finally{ART_SPRITE_MODE=false;}
  propCache[st.id]=pic;return pic;
}
/* 攤口與街道平行，法線朝向走道。每一列共用消失點，
   依深度反算貼圖座標，讓屋簷、檯面和落地線都朝街尾收束。 */
var marketLayer=document.createElement("canvas"),cachedRow=-1,cachedSprites,fronts=[];
var transitBackdrop=document.createElement("canvas"),savedScenery=null;
/* 走動時只換掉前景。縮小的背景在螢幕尺寸改變時才重畫。 */
function movingScenery(){
  if(savedScenery!==scenery.width+"x"+scenery.height+"/"+sceneHeight){
    savedScenery=scenery.width+"x"+scenery.height+"/"+sceneHeight;
    var scale=Math.min(1,Math.sqrt(500000/(scenery.width*scenery.height)));
    transitBackdrop.width=Math.round(scenery.width*scale);
    transitBackdrop.height=Math.round(scenery.height*scale);
    transitBackdrop.getContext("2d").drawImage(scenery,0,0,transitBackdrop.width,transitBackdrop.height);
  }
  return transitBackdrop;
}
function renderRow(position,w,h){
  var pair=Math.floor(position);
  var ground=walk?movingScenery():scenery;
  if(marketLayer.width!==ground.width)marketLayer.width=ground.width;
  if(marketLayer.height!==ground.height)marketLayer.height=ground.height;
  var dpr=marketLayer.width/w;
  var c=marketLayer.getContext("2d");
  c.setTransform(1,0,0,1,0,0);
  c.drawImage(ground,0,0);
  c.scale(dpr,dpr);
  drawPaving(c,w,h,position);
  var mid=w/2,vp=h*.56,wide=clamp(w/h-.68,0,1);
  var span=Math.min(w*.504,h*1.18),ratio=.30+wide*.12;
  var height=Math.min(h*.61,w*1.06),floor=h*.897,roof=floor-height;
  fronts=[];hitRects=[];
  /* 街口牌樓在遠處形成視覺終點。 */
  var archHeight=Math.min(h*.13,w*.145);
  c.save();c.translate(mid,vp+archHeight*.55);
  var size=archHeight/260;
  c.scale(size,size);
  var pr=proj(8,520,740);
  c.translate(-260,-pr.gy);
  drawArch(c,0,520,740,1200,8,"夜市",1,.88);c.restore();
  /* 散步人影 */
  [-1,1,1].forEach(function(dir,i){
    var stride=position*Math.PI*4+i,step=walk?Math.sin(stride-i):0;
    var lane=dir*(i===2?2.14:1)+.32*Math.sin(position*.81+i);
    var depth=1+.1*Math.sin(position*1.45+i);
    var x=mid+lane*Math.min(w*.041,h*.057),y=vp+h*(i===0?.101:.076)*depth;
    var u=Math.min(h,w)*(i===0?.142:i===2?.082:.11)*depth/100;
    c.save();c.translate(x,y);c.scale(u,u);
    c.fillStyle="rgba(10,25,36,.48)";ell(c,0,1,24,4);c.fill();
    c.lineWidth=8;c.strokeStyle="#152538";c.lineCap="round";
    c.beginPath();c.moveTo(-7,-30);c.lineTo(-8+step*3,Math.min(0,step*5));c.moveTo(6,-30);c.lineTo(10-step*3,-2-Math.max(0,step*5));c.stroke();
    c.strokeStyle=["#386473","#934e41","#a87447","#39556d","#805e74"][i];c.lineWidth=7;
    c.beginPath();c.moveTo(-9,-58);c.lineTo(-17,-32);c.moveTo(9,-58);c.lineTo(16,-32);c.stroke();
    c.fillStyle=c.strokeStyle;rr(c,-13,-71,26,45,9);c.fill();
    c.fillStyle="#192e3c";ell(c,0,-82,13,15);c.fill();
    c.strokeStyle="#ffc988";c.lineWidth=1.6;c.beginPath();c.arc(0,-82,14,3.2,5.5);c.stroke();
    if(i===0){c.fillStyle="#193c50";rr(c,-10,-62,21,27,6);c.fill();c.fillStyle="#3c5866";rr(c,-8,-49,17,12,4);c.fill();}
    c.restore();
  });
  for(var row=walk?4:3;row>=0;row--){
    var distanceToRow=pair+row-position;
    var z=streetDepth(distanceToRow,ratio),far=streetDepth(distanceToRow+1,ratio);
    var visibility=clamp(4-distanceToRow,0,1)*clamp(4*(1+distanceToRow),0,1);
    if(visibility<=0)continue;
    var nearX=span*z,farX=span*far,nearY=vp+(floor-vp)*z,farY=vp+(floor-vp)*far;
    var top=vp+(roof-vp)*z;
    for(var k=0;k<2;k++){
      var st=STALLS[2*(pair+row)+k];if(!st)continue;
      var side=st.side,nx=mid+side*nearX,fx=mid+side*farX;
      var spr=getStallSprite(st);
      c.save();c.globalAlpha=visibility;
      c.fillStyle="#0d202b";
      poly(c,[[nx,top],[fx,vp+(roof-vp)*far],[fx,farY],[nx,nearY]]);c.fill();
      c.fillStyle="rgba(1,11,20,.52)";
      poly(c,[[nx,nearY-1],[fx,farY-1],[fx-side*farX*.14,farY+2],[nx-side*nearX*.13,nearY+9*z]]);c.fill();
      glow(c,GLOW_WARM,(nx+fx)/2,top+height*.34*z,height*.62*z,.27);
      c.save();c.translate(nx-side*nearX*.19,nearY+4);c.scale(1,.27);
      glow(c,GLOW_WARM,0,0,(nearX-farX)*.65,.52);c.restore();
      c.globalAlpha=(1-Math.max(0,distanceToRow)*.12)*visibility;
      /* 行進時合併相鄰像素，停穩後回到完整解析度。 */
      c.save();c.setTransform(1,0,0,1,0,0);
      var left=Math.max(0,Math.floor(Math.min(nx,fx)*dpr));
      var right=Math.min(marketLayer.width,Math.ceil(Math.max(nx,fx)*dpr));
      var strip=walk?Math.max(2,Math.ceil(marketLayer.width/300)):1;
      for(var col=left;col<right;col+=strip){
        var run=Math.min(strip,right-col);
        var distance=Math.abs((col+run*.5)/dpr-mid);
        var along=clamp((nearX/distance-1)/(nearX/farX-1),0,1);
        var src=SPRITE_CX+side*(.5-along)*SPRITE_STALL_W;
        var slice=SPRITE_STALL_W*run*nearX/(distance*distance*(nearX/farX-1)*dpr);
        var scale=distance/span,sy=vp+(roof-vp)*scale;
        var sliceH=height*scale*dpr;
        c.drawImage(spr,src-slice/2,SPRITE_GY-SPRITE_STALL_W*1.42,Math.max(1,slice),SPRITE_STALL_W*1.42,
          col,sy*dpr,run,sliceH);
      }
      c.restore();
      c.strokeStyle="#513630";c.lineWidth=Math.max(1,4*z);
      c.beginPath();c.moveTo(nx,top);c.lineTo(nx,nearY);c.stroke();
      /* 人物與食物是立體擺設，維持原比例，並沿著檯緣裁切。 */
      var length=nearX-farX, ledge=floor-height*.34-vp;
      var vx=nx-side*length*.32, vy=vp+ledge*(nearX-length*.32)/span;
      var vh=Math.min(length*.84,height*Math.min(z,1.08)*.36);
      if(st.id==="treasure")vh*=.8;
      if(st.id==="rings")vh*=.91;
      var depth=(st.id==="rings"||st.id==="treasure")?.75:.715;
      var px=nx-side*length*depth, py=vp+ledge*(nearX-length*depth)/span;
      var propUnit=Math.min(length/126,height*Math.min(z,1.12)/181)*(depth===.75?.81:1);
      c.save();
      c.beginPath();c.moveTo(nx,top);c.lineTo(fx,top);
      c.lineTo(fx,vp+ledge*far+1);c.lineTo(nx,vp+ledge*z+1);c.closePath();c.clip();
      /* 兩張原始人物圖只到額頭，在攤景中補上頭巾頂端。 */
      if((st.id==="treasure"||st.id==="rings")&&NPC_IMG[st.id]&&NPC_IMG[st.id].naturalWidth){
        var band=st.id==="treasure";
        var capX=vx+vh*(band?.076:.19),capY=vy-vh*.78,capW=vh*(band?.376:.241);
        c.fillStyle=band?"#e7e5df":"#1e405b";
        ell(c,capX,capY,capW,vh*.123);c.fill();
        c.strokeStyle=band?"#fffaf1":"#456078";c.lineWidth=vh*.024;
        c.beginPath();c.moveTo(capX-capW*.82,capY-vh*.018);
        c.quadraticCurveTo(capX,capY-vh*.056,capX+capW*.82,capY-vh*.018);c.stroke();
      }
      if(!drawVendorArt(c,st.id,vx,vy+vh*.22,vh)){
        drawPerson(c,vx,vy+vh*.07,vh*.14,VENDORS[st.id]);
      }
      c.restore();
      c.drawImage(propsFor(st),px-40*propUnit,py-62*propUnit,80*propUnit,76*propUnit);
      /* 向走道伸出的雙面燈箱，讓文字保持正面。 */
      var sx=mid+side*(nearX*.42+farX*.58);
      var sz=Math.min(1.05,z);
      var sy=top+height*z*.065,sw=Math.max(8,Math.min(nearX-farX-3,Math.min(166,w*.296)*sz)),sh=Math.min(44,h*.067)*sz;
      var anchor=nx-side*(nearX-farX)*.09;
      var inset=Math.max(0,mid*.296+10-mid+span*(.42+ratio*.58));
      sx-=side*inset*Math.min(1,z*z);
      c.strokeStyle="#122c37";c.lineWidth=4*z;
      c.beginPath();c.moveTo(anchor,sy+sh*.8);c.lineTo(anchor,sy+sh*.22);c.lineTo(sx,sy+sh*.22);c.stroke();
      glow(c,GLOW_WARM,sx,sy+sh/2,sw*.78,.5);
      c.fillStyle="#493029";rr(c,sx-sw/2-2*z,sy-2*z,sw+4*z,sh+7*z,7*z);c.fill();
      c.fillStyle="#ffe6ac";rr(c,sx-sw/2,sy,sw,sh,5*z);c.fill();
      c.strokeStyle=shade(st.data.color,-.2);c.lineWidth=1.7*z;
      rr(c,sx-sw/2+3*z,sy+3*z,sw-6*z,sh-6*z,3*z);c.stroke();
      var name=stallName(st);
      txt(c,name,sx,sy+sh*.54,Math.min(sh*.54,(sw-12*z)/(name.length+.35)),shade(st.data.color,-.38));
      if(!row&&!walk){
        var centerScale=(nearX+farX)*.5/span;
        fronts.push({st:st,signX:sx,signY:sy,x:px+side*22*propUnit,w:100*propUnit,h:height*centerScale,base:py+height*centerScale*.355});
      }
      hitRects.push({idx:st.idx,x:Math.min(nx,fx,sx-sw/2),y:top,w:Math.max(nx,fx,sx+sw/2)-Math.min(nx,fx,sx-sw/2),h:nearY-top});
      c.restore();
    }
  }
  var cat=$("marketCat"),catRow=Math.round(position/3)*3;
  var offset=position-catRow;
  cat.classList.toggle("hidden",Math.abs(offset)>=.88);
  cat.classList.toggle("met",!!state.cats[catRow]);
  cat.style.pointerEvents=walk?"none":"";
  cat.style.opacity=clamp(1-Math.abs(offset)*1.18,0,1);
  var catX=clamp(w*.215,84,Math.max(100,h*.24));
  cat.style.left=(mid+(catRow===3?-1:1)*catX*(1+offset*.48))+"px";
  cat.style.top=h*(.818+.128*offset)+"px";
  cat.style.transform="translate(-50%,-50%) scale("+(1+offset*.28)+")";
  cachedRow=walk?-1:pair;cachedSprites=STALL_SPRITES;
}
function drawStreetFrame(t){
  if(!streetActive||!viewW)return;
  tickWalk(t);
  var c=sctx,w=viewW,ratio=streetCv.width/w;
  var h=Math.min(viewH,$("focusCard").getBoundingClientRect().top+Math.min(50,viewH*.055));
  if(sceneHeight!==h||scenery.width!==streetCv.width||scenery.height!==streetCv.height){
    sceneHeight=h;placeWalkway(w,h);
    scenery.width=streetCv.width;scenery.height=streetCv.height;
    var ctxB=scenery.getContext("2d");
    ctxB.scale(ratio,ratio);
    ctxB.fillStyle="#0c202e";ctxB.fillRect(0,0,w,viewH+1);
    drawBackdrop(ctxB,w,h);
    movingScenery();
    cachedRow=-1;
  }
  if(cachedSprites!==STALL_SPRITES)propCache={};
  if(walk||cachedRow!==streetPos||cachedSprites!==STALL_SPRITES){
    renderRow(streetPos,w,h);
  }
  c.drawImage(marketLayer,0,0,w,viewH);
  var currentTime=quietStreet()?1200:t*.65;
  fronts.forEach(function(f){
    var st=f.st;
    drawStallFx(c,st,f.x,f.base,f.w,f.h,f.base-f.h*.34,currentTime);
    var goal=st.key===radioTarget();
    if(st.idx===stopIndex||goal){
      var x=f.signX,my=Math.max(70,f.signY-19);
      if(goal){
        c.fillStyle="#ad3823";rr(c,x-26,my-13,52,24,8);c.fill();
        poly(c,[[x-6,my+10],[x+6,my+10],[x,my+17]]);c.fill();
        txt(c,"任務",x,my,14,"#fff4dc");
        return;
      }
      c.fillStyle="#ffdf9b";rr(c,x-21,my-13,42,24,8);c.fill();
      poly(c,[[x-6,my+10],[x+6,my+10],[x,my+17]]);c.fill();
      txt(c,serial(st.idx),x,my,14,"#59341e");
    }
  });
  sceneDirty=false;
}
$("marketCat").onclick=function(){
  if(!canMove()||walk)return;
  var pair=Math.floor(stopIndex/2);
  var again=state.cats[pair];
  state.cats[pair]=true;saveProgress();
  this.classList.add("met");
  var count=Object.keys(state.cats).length;
  var line=({0:"橘仔聞到雞排，跟著你走了幾步",3:"橘仔在蝦池旁假裝看風景",6:"小凱一彈吉他，橘仔就坐下來了"})[pair];
  toast(count===3&&!again?"橘仔在你的護照上蓋了個小肉球！":line+" · "+count+"/3");
  tone(523,.16,"sine",.07);setTimeout(function(){tone(659,.24,"sine",.08);},80);
};
function serial(i){return String(i+1).padStart(2,"0");}
function stallName(st){return st.isNpc?st.data.stall:st.data.name;}
function visited(st){return !!(st.isNpc?known(st.data):state.stamps[st.id]);}
function selectStop(idx,animate){
  idx=clamp(idx,0,STALLS.length-1);
  var target=Math.floor(idx/2),now=performance.now();
  if(animate&&walk&&target!==walk.to&&Math.abs(target-streetPos)>1)return;
  stopIndex=idx;focusStall=STALLS[idx];
  var distance=Math.abs(target-streetPos);
  if(animate&&streetActive&&!quietStreet()&&distance>.005&&distance<=1){
    if(!walk||walk.to!==target){
      walk={from:streetPos,to:target,start:now,duration:Math.max(290,940*Math.sqrt(distance)),second:false};
      $("pavement").classList.add("stepping");
      footfall(false);
    }
  }else finishWalk();
  if(streetActive){refreshFocus();drawStreetFrame(now);}
}
function walkRow(dir){
  if(!canMove()||!dir||walk)return;
  var next=stopIndex+dir*2;
  if(next>=0&&next<STALLS.length)selectStop(next,true);
}
function refreshFocus(){
  var st=focusStall;
  $("focusPos").textContent=serial(st.idx)+" / "+STALLS.length;
  $("focusSide").textContent=(st.side<0?"左側":"右側")+"  ·  "+(st.isNpc?"人物":"遊戲");
  $("focusName").textContent=stallName(st);
  $("focusRule").textContent=st.data.rule;
  $("focusStamp").textContent=visited(st)?(st.isNpc?"已結識":"已蓋章"):(st.isNpc?"初次見面":"未蓋章");
  $("focusStamp").classList.toggle("got",visited(st));
  $("focusBest").textContent=st.isNpc?st.data.name:(state.best[st.id]!=null?"最佳 "+st.data.fmt(state.best[st.id]):"");
  $("enterBtn").textContent=st.isNpc?"找"+st.data.name+"聊天":"進攤位玩";
  radioFocus(st);
  var row=Math.floor(stopIndex/2);
  $("walkBack").disabled=row===0;
  $("walkAhead").disabled=row===lastRow;
  $("pavement").classList.toggle("one-way",row===0||row===lastRow);
  $("btnBack").disabled=stopIndex===0;
  $("btnFwd").disabled=stopIndex===STALLS.length-1;
}
function updateTop(){
  $("passCount").textContent="護照 "+stampCount()+"/10";
}
function enterStall(key){
  var idx=STREET.indexOf(key);
  if(idx<0)return;
  var target=STALLS[idx];sfx("click");
  if(target.isNpc)openNpc(target.id);else openGame(target.id);
}
$("enterBtn").onclick=function(){enterStall(focusStall.key);};
$("mapBtn").onclick=function(){
  interruptWalk();var box=$("mapList");
  box.replaceChildren();
  STALLS.forEach(function(st){
    var btn=document.createElement("button");
    btn.innerHTML="<span>"+serial(st.idx)+"</span>"+stallName(st)+(visited(st)?" ✓":"");
    if(st.idx===stopIndex)btn.setAttribute("aria-current","location");
    if(st.isNpc)btn.className="person";
    if(st.key===radioTarget()){
      btn.classList.add("mission");
      btn.setAttribute("aria-label",stallName(st)+"，電台任務");
    }
    btn.onclick=function(){$("mapModal").close();selectStop(st.idx);$("enterBtn").focus();};
    box.appendChild(btn);
  });
  $("stillMode").checked=quietStreet();
  $("stillMode").disabled=motionPref.matches;
  $("mapModal").showModal();
};
$("mapClose").onclick=function(){$("mapModal").close();};
$("stillMode").onchange=function(){state.still=this.checked;saveProgress();finishWalk();};
motionPref.addEventListener("change",function(){finishWalk();});

/* 同一次滑動或觸控板慣性只換一攤，放開、離開頁籤或開對話框立即停止連走。 */
function canMove(){
  return streetActive&&!introActive&&!document.hidden&&!$("mapModal").open&&!$("passportModal").open&&!$("radio").open;
}
var heldTimer,gesture=null;
function cancelWalk(){clearTimeout(heldTimer);gesture=null;}
function stepBy(dir){if(canMove())selectStop(stopIndex+dir,true);}
[["btnFwd",1],["btnBack",-1]].forEach(function(pair){
  var btn=$(pair[0]),dir=pair[1];
  btn.onclick=function(e){if(e.detail===0)stepBy(dir);};
  btn.onpointerdown=function(e){
    if(!e.isPrimary||e.button!==0||!canMove())return;
    cancelWalk();btn.setPointerCapture(e.pointerId);
    function step(){
      stepBy(dir);
      if(canMove()&&!btn.disabled)heldTimer=setTimeout(step,walk?1010:530);
    }
    step();
  };
  btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=cancelWalk;
  btn.oncontextmenu=function(e){e.preventDefault();};
});
function interruptWalk(){cancelWalk();finishWalk();}
window.addEventListener("blur",interruptWalk);
document.addEventListener("visibilitychange",interruptWalk);
function beginGesture(e){
  if(!e.isPrimary){cancelWalk();return;}
  if(e.button!==0||!canMove())return;
  e.currentTarget.setPointerCapture(e.pointerId);
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId,moving:!!walk};
};
function endGesture(e){
  if(!gesture||gesture.id!==e.pointerId||!canMove())return;
  var dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,moving=gesture.moving;
  gesture=null;
  if(moving||walk)return;
  if(Math.abs(dy)>32&&Math.abs(dy)>Math.abs(dx))return walkRow(dy<0?1:-1);
  if(Math.hypot(dx,dy)>10)return;
  if(e.currentTarget!==streetCv)return walkRow(e.currentTarget===$("walkAhead")?1:-1);
  var dir=floorDirection(e.clientX,e.clientY);
  if(dir)return walkRow(dir);
  for(var i=hitRects.length-1;i>=0;i--){
    var r=hitRects[i];
    if(e.clientX>=r.x&&e.clientX<=r.x+r.w&&e.clientY>=r.y&&e.clientY<=r.y+r.h){
      if(r.idx===stopIndex)enterStall(focusStall.key);
      else selectStop(r.idx,true);
      break;
    }
  }
};
[streetCv,$("walkAhead"),$("walkBack")].forEach(function(el){
  el.onpointerdown=beginGesture;el.onpointercancel=cancelWalk;el.onpointerup=endGesture;
});
$("walkAhead").onclick=function(e){if(e.detail===0)walkRow(1);};
$("walkBack").onclick=function(e){if(e.detail===0)walkRow(-1);};
function aimAt(dir){
  $("walkAhead").classList.toggle("aimed",dir===1);
  $("walkBack").classList.toggle("aimed",dir===-1);
}
streetCv.onpointermove=function(e){
  if(!walk&&e.pointerType==="mouse")aimAt(floorDirection(e.clientX,e.clientY));
};
streetCv.onpointerleave=function(){aimAt(0);};
window.addEventListener("keydown",function(e){
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(introActive&&(e.key==="Escape"||e.key==="Enter")){finishIntro();return;}
  if($("radio").open)return;
  if(!streetActive&&e.key==="Escape"){goStreet();return;}
  if(!canMove())return;
  var dir={ArrowUp:1,ArrowRight:1,w:1,W:1,ArrowDown:-1,ArrowLeft:-1,s:-1,S:-1}[e.key];
  if(dir){
    e.preventDefault();if(e.repeat)return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft")stepBy(dir);else walkRow(dir);
  }
});
var wheelLast=-Infinity,wheelSum=0,wheelLocked=false;
$("streetView").addEventListener("wheel",function(e){
  if(!canMove()||e.ctrlKey)return;
  e.preventDefault();
  var now=performance.now();
  if(now-wheelLast>155){wheelSum=0;wheelLocked=false;}
  wheelLast=now;
  wheelSum+=e.deltaY*(e.deltaMode?32:1);
  if(!wheelLocked&&Math.abs(wheelSum)>26){walkRow(Math.sign(wheelSum));wheelLocked=true;}
},{passive:false});

function streetLoop(t){
  requestAnimationFrame(streetLoop);
  if(introActive){drawIntroFrame(t);return;}
  if(canMove()&&(sceneDirty||walk||(!quietStreet()&&t-lastFrameT>=50))){
    drawStreetFrame(t);lastFrameT=t;
  }
}
function initStreet(){
  if(tape.to&&!tape.ending)selectStop(STREET.indexOf(radioTarget()));
  showView("street");
  if(quietStreet())$("intro").classList.add("hidden");
  else{
    $("streetView").inert=true;
    introActive=true;introStart=performance.now();fitCanvas(introCv);
  }
  requestAnimationFrame(streetLoop);
}
function showView(name){
  interruptWalk();$("toast").classList.remove("show");
  ["street","game","npc"].forEach(function(key){$(key+"View").classList.toggle("hidden",key!==name);});
  streetActive=name==="street";
  if(streetActive){resizeStreet();refreshFocus();updateTop();drawStreetFrame(performance.now());}
}
function goStreet(){stopSong();stopGame();showView("street");$("enterBtn").focus({preventScroll:true});}
