/* 今晚逛夜市 — NPC 對話流程與 Q 版肖像：openNpc / npcSay */
"use strict";

/* ================= NPC 對話 ================= */
var npcCur=null, npcStage=0;
function openNpc(id){
  npcCur=NPC_BY_ID[id]; npcStage=0;
  $("npcStallName").textContent=npcCur.stall;
  drawNpcPortrait(npcCur);
  $("npcName").textContent=npcCur.name;
  $("npcRole").textContent=npcCur.role;
  showView("npc");
  npcSay(npcCur.greet, npcCur.rounds[0].opts, function(opt){
    npcStage=1;
    npcSay(opt.reply, npcCur.rounds[1].opts, function(opt2){
      var first=!state.npcDone[npcCur.id];
      state.npcDone[npcCur.id]=true;
      sfx("good");
      $("npcText").textContent=opt2.reply;
      var opts=$("npcOpts"); opts.innerHTML="";
      var note=document.createElement("div");
      note.style.cssText="text-align:center;color:#ffb7d9;font-weight:800;padding:4px";
      note.textContent=(first?"♥ ":"")+npcCur.gift;
      opts.appendChild(note);
      var b1=document.createElement("button"); b1.textContent="再聊一次";
      b1.onclick=function(){openNpc(npcCur.id);};
      var b2=document.createElement("button"); b2.textContent="回主街繼續逛 →";
      b2.onclick=function(){sfx("click");goStreet();};
      opts.appendChild(b1); opts.appendChild(b2);
      updateTop();
    });
  });
}

function drawNpcPortrait(npc){
  /* NPC 肖像：與街道同一畫風（攤位背景 + 老闆 + 擺設），不用單字圓圈 */
  var face=$("npcFace"); face.innerHTML="";
  var cv=document.createElement("canvas"); cv.width=cv.height=480;
  face.appendChild(cv);
  var c=cv.getContext("2d"), S=480;
  c.fillStyle=linGrad(c,0,0,0,S,[[0,shade(npc.color,-0.55)],[0.6,shade(npc.color,-0.72)],[1,"#1b1547"]]);
  c.fillRect(0,0,S,S);
  glow(c,GLOW_WARM,S/2,S*0.42,S*0.52,0.75);
  /* 條紋遮雨棚 */
  for(var i=0;i<9;i++){
    c.fillStyle=i%2?"#fff3d6":npc.color;
    poly(c,[[i*S/9,86],[i*S/9+16,0],[(i+1)*S/9+16,0],[(i+1)*S/9,86]]); c.fill();
  }
  c.fillStyle=linGrad(c,0,0,0,86,[[0,"rgba(255,255,255,.25)"],[1,"rgba(20,10,40,.4)"]]);
  c.fillRect(0,0,S,86);
  ink(c,3,0.5); c.beginPath(); c.moveTo(0,86); c.lineTo(S,86); c.stroke();
  for(i=0;i<9;i++){
    c.fillStyle=i%2?shade(npc.color,-0.15):"#e9dcc0";
    c.beginPath(); c.ellipse((i+0.5)*S/9,86,S/18,13,0,0,Math.PI); c.fill();
  }
  /* 吊燈 */
  [-1,0,1].forEach(function(k){
    var lx=S/2+k*130;
    c.strokeStyle="rgba(20,14,40,.85)"; c.lineWidth=3;
    c.beginPath(); c.moveTo(lx,92); c.lineTo(lx,116); c.stroke();
    glow(c,GLOW_WARM,lx,126,44,0.85);
    c.fillStyle="#ffe9a8"; ell(c,lx,126,10,13); c.fill();
    c.fillStyle="#fff8e0"; ell(c,lx-3,121,3.6,5); c.fill();
  });
  /* 老闆 + 吉他 + 擺設 + 攤台 */
  var vend=VENDORS[npc.id]||{shirt:npc.color,apron:true,hairStyle:"short"};
  var layout={tofu:[-52,80],fortune:[-44,72],drink:[54,-84],artist:[-30,-40]}[npc.id]||[0,0];
  drawPerson(c,S/2+layout[0],424,76,vend);
  if(npc.id==="artist") drawGuitar(c,S/2+122,432,15,-0.3);
  c.fillStyle=linGrad(c,0,424,0,S,[[0,"#8a5a33"],[1,"#57351e"]]);
  c.fillRect(0,424,S,S-424);
  c.strokeStyle="rgba(60,36,16,.55)"; c.lineWidth=3;
  for(i=1;i<6;i++){ c.beginPath(); c.moveTo(S*i/6,428); c.lineTo(S*i/6,S); c.stroke(); }
  c.fillStyle=linGrad(c,0,424,0,466,[[0,shade(npc.color,0.15)],[1,shade(npc.color,-0.25)]]);
  c.fillRect(0,424,S,42);
  txt(c,npc.name+"的攤",S/2,446,27,"#fff3d6","center",900);
  drawProps(c,npc.id,S/2+layout[1],424,4.3,1200,npc.color);
  /* 章字徽章 */
  c.fillStyle="#e04a4a"; ell(c,S-52,140,34,34); c.fill();
  ink(c,3,0.5); ell(c,S-52,140,34,34); c.stroke();
  c.strokeStyle="rgba(255,243,214,.9)"; c.lineWidth=2.4;
  ell(c,S-52,140,27,27); c.stroke();
  txt(c,npc.char,S-52,142,34,"#fff3d6","center",900);
  var vg=c.createRadialGradient(S/2,S*0.46,S*0.34,S/2,S*0.52,S*0.78);
  vg.addColorStop(0,"rgba(8,5,26,0)"); vg.addColorStop(1,"rgba(8,5,26,.38)");
  c.fillStyle=vg; c.fillRect(0,0,S,S);
}

function npcSay(text, options, onPick){
  $("npcText").textContent=text;
  var box=$("npcOpts"); box.innerHTML="";
  options.forEach(function(opt){
    var b=document.createElement("button");
    b.textContent=opt.label;
    b.onclick=function(){sfx("click");onPick(opt);};
    box.appendChild(b);
  });
}
$("npcBack").onclick=function(){sfx("click");goStreet();};
