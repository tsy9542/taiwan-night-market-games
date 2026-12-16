/* 今晚逛夜市 — 主街：buildStreet、街道進度與拖曳、view 切換 */
"use strict";

/* ================= 主街 ================= */
function buildStreet(){
  var wrap=$("streetScroll"); wrap.innerHTML="";
  STREET.forEach(function(key){
    var btn=document.createElement("button");
    if(key.indexOf("npc:")===0){
      var n=NPC_BY_ID[key.slice(4)];
      btn.className="stall npc";
      btn.innerHTML=
        '<div class="awning" style="--awn:'+n.color+';background:repeating-linear-gradient(90deg,'+n.color+' 0 22px,#f3ead2 22px 44px)"></div>'+
        '<div class="body">'+
          '<div class="sign">'+n.stall+'</div>'+
          '<div class="who">'+n.name+'・'+n.role+'</div>'+
          '<div class="rule">沒有遊戲，來跟老闆聊聊天</div><div class="bigChar">'+n.char+'</div>'+
          '<div class="meta"><span class="best">'+(state.npcDone[n.id]?"已聊過天":"還沒聊過")+'</span>'+
          '<span class="stampBadge heart'+(state.npcDone[n.id]?" got":"")+'">'+(state.npcDone[n.id]?"人情味":"聊天")+'</span></div>'+
        '</div><div class="counter"></div>';
      btn.onclick=function(){sfx("click");openNpc(n.id);};
    }else{
      var g=GAME_BY_ID[key];
      var got=!!state.stamps[g.id];
      btn.className="stall";
      btn.innerHTML=
        '<div class="awning" style="--awn:'+g.awn+';background:repeating-linear-gradient(90deg,'+g.awn+' 0 22px,#fff3d6 22px 44px)"></div>'+
        '<div class="body">'+
          '<div class="sign">'+g.name+'</div>'+
          '<div class="rule">'+g.rule+'</div><div class="bigChar">'+g.char+'</div>'+
          '<div class="meta"><span class="best">'+(state.best[g.id]!=null?"最佳 <b>"+g.fmt(state.best[g.id])+"</b>":"還沒玩過")+'</span>'+
          '<span class="stampBadge'+(got?" got":"")+'">'+(got?"已蓋章":"未蓋章")+'</span></div>'+
        '</div><div class="counter"></div>';
      btn.onclick=function(){sfx("click");openGame(g.id);};
    }
    wrap.appendChild(btn);
  });
  updateTop();
}
function updateTop(){
  var n=stampCount();
  $("stampCount").textContent="已蓋章 "+n+" / 10";
  var dots=document.querySelectorAll("#missionBar .dot");
  dots.forEach(function(d,i){ d.classList.toggle("on", i<Math.min(n,3)); });
  $("missionText").textContent = n>=3 ? "今日任務完成：特殊章到手！" : "今日任務：玩任意 3 攤蓋特殊章（"+n+"/3）";
}
(function lanterns(){
  var box=$("lanterns"), html="";
  for(var i=0;i<14;i++){
    var x=2+i*7.2, y=8+Math.sin(i*1.3)*10+ (i%2)*14;
    html+='<div class="lantern" style="left:'+x+'%;top:'+y+'px"></div>';
  }
  box.innerHTML=html;
})();
/* 街道進度 + 桌機拖曳 */
(function(){
  var sc=$("streetScroll");
  sc.addEventListener("scroll",function(){
    var max=sc.scrollWidth-sc.clientWidth;
    var p=max>0? sc.scrollLeft/max : 0;
    $("streetProgress").style.width=(8+p*92)+"%";
  });
  var down=false,startX=0,startL=0,moved=false;
  sc.addEventListener("pointerdown",function(e){
    if(e.pointerType!=="mouse")return;
    down=true;moved=false;startX=e.clientX;startL=sc.scrollLeft;
  });
  window.addEventListener("pointermove",function(e){
    if(!down)return;
    var dx=e.clientX-startX;
    if(Math.abs(dx)>6){moved=true;sc.classList.add("dragging");}
    sc.scrollLeft=startL-dx;
  });
  window.addEventListener("pointerup",function(){
    if(down&&moved){
      var kill=function(ev){ev.stopPropagation();ev.preventDefault();sc.removeEventListener("click",kill,true);};
      sc.addEventListener("click",kill,true);
    }
    down=false;sc.classList.remove("dragging");
  });
})();

function showView(name){
  $("streetView").classList.toggle("hidden",name!=="street");
  $("gameView").classList.toggle("hidden",name!=="game");
  $("npcView").classList.toggle("hidden",name!=="npc");
  $("streetProgressWrap").style.display = name==="street" ? "" : "none";
  window.scrollTo(0,0);
}
function goStreet(){ stopGame(); buildStreet(); showView("street"); }
