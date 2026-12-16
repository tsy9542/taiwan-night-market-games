/* 今晚逛夜市 — NPC 對話流程：openNpc / npcSay */
"use strict";

/* ================= NPC 對話 ================= */
var npcCur=null, npcStage=0;
function openNpc(id){
  npcCur=NPC_BY_ID[id]; npcStage=0;
  $("npcStallName").textContent=npcCur.stall;
  var face=$("npcFace"); face.textContent=npcCur.char; face.style.background=npcCur.color;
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
