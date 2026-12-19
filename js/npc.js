/* 今晚逛夜市 — NPC 對話與肖像 */
"use strict";

/* ================= NPC 對話 ================= */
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
  var layout={tofu:[-66,96],fortune:[-52,80],drink:[60,-88],artist:[6,-88]}[npc.id]||[0,0];
  if(!drawVendorArt(c,npc.id,S/2+layout[0],442,354))
    drawPerson(c,S/2+layout[0],424,76,vend);
  c.fillStyle=linGrad(c,0,424,0,S,[[0,"#8a5a33"],[1,"#57351e"]]);
  c.fillRect(0,424,S,S-424);
  c.strokeStyle="rgba(60,36,16,.55)"; c.lineWidth=3;
  for(i=1;i<6;i++){ c.beginPath(); c.moveTo(S*i/6,428); c.lineTo(S*i/6,S); c.stroke(); }
  c.fillStyle=linGrad(c,0,424,0,466,[[0,shade(npc.color,0.15)],[1,shade(npc.color,-0.25)]]);
  c.fillRect(0,424,S,42);
  txt(c,npc.name+"的攤",S/2,446,27,"#fff3d6","center",900);
  drawProps(c,npc.id,S/2+layout[1],424,3.5,1200,npc.color);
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

var npcCur=null,songTimers=[];
function stopSong(){
  songTimers.forEach(clearTimeout);songTimers=[];
  if($("nowPlaying"))$("nowPlaying").remove();
  $("radio").classList.remove("playingTape");
}
function perform(notes,beat){
  stopSong();
  notes.forEach(function(note,i){
    songTimers.push(setTimeout(function(){
      tone(note,beat/690,"triangle",.085);
      tone(note/2,beat/560,"sine",.055);
    },i*beat));
  });
}
function pick(items){return items[Math.floor(Math.random()*items.length)];}
function reply(line,choices){
  $("npcText").textContent=line;
  var box=$("npcOpts");
  box.replaceChildren();
  choices.forEach(function(pair){
    var b=document.createElement("button");b.textContent=pair[0];
    b.onclick=function(){sfx("click");pair[1].call(b);};
    box.appendChild(b);
  });
}
function complete(line,keepsake,song){
  var npc=npcCur;
  state.npcDone[npc.id]=true;
  state.souvenirs[npc.id]=keepsake;
  saveProgress();updateTop();
  if(!song)sfx("good");
  var choices=[];
  if(song){song();choices.push([state.muted?"開啟音效聽一遍":"再聽一次",function(){
    state.muted=false;refreshSound();saveProgress();song();this.textContent="再聽一次";
  }]);}
  if(!earned(npc))choices.push(["去挑戰"+taskLabel(npc),function(){stopSong();enterStall(npc.game);}]);
  choices.push(["再聊一回",function(){stopSong();stories[npc.id](state.souvenirs[npc.id]);}],["回主街繼續逛",goStreet]);
  if(npc.id===chapter().host&&tape.to&&!tape.ending){
    choices.push(["回到電台任務",function(){openNpc(npc.id);}]);
  }
  reply(line,choices);
  var note=document.createElement("div");note.className="souvenir";
  note.textContent=earned(npc)?"護照已收藏「"+npc.gift+"」":"達成「"+taskLabel(npc)+"」就能收下"+npc.gift;
  $("npcOpts").prepend(note);
}
function openNpc(id){
  stopSong();npcCur=NPC_BY_ID[id];
  selectStop(STREET.indexOf("npc:"+id));
  $("npcStallName").textContent=npcCur.stall;
  $("npcName").textContent=npcCur.name;$("npcRole").textContent=npcCur.role;
  drawNpcPortrait(npcCur);showView("npc");$("npcView").scrollTop=0;
  if(radioDialogue(npcCur))return;
  var last=state.souvenirs[id];
  stories[id](last);
  if(!tape.to&&id==="tofu"){
    var call=document.createElement("button");
    call.className="takeCall";call.textContent="接聽電台來電，開始《收攤前的安可》";
    call.onclick=function(){goStreet();openRadio();};
    $("npcOpts").append(call);
  }
}
var stories={
  tofu:function(last){
    var start=last?"上回那份「"+last+"」合胃口嗎？今天剛換了一甕泡菜。":
      pick(["聽，油鍋安靜了，這批剛好能起鍋。你平常怎麼吃？","你來得剛好，這鍋最後一份！阿婆幫你剪開，裡頭要塞什麼？"]);
    function season(name,line,ending){
      return [name,function(){
        reply(line,[
          ["阿婆，三十年前這裡也這麼熱鬧嗎？",function(){
            complete(pick(["以前整條街就三攤。下雨時，我拿鍋蓋敲兩聲，隔壁就來幫我撐棚子。","以前我女兒在攤子底下寫功課。現在換她女兒在底下，還會幫我算找零。"])+" 來，你的"+name+"。",name);
          }],
          ["我可以偷學一招嗎？",function(){complete(ending,name);}],
          ["多包一份給隔壁顧攤的",function(){
            complete("那邊疊雞排的喔？他每天都說在減肥，結果都拿兩塊雞排跟我換。這包我請，你拿過去。",name);
          }]
        ]);
      }];
    }
    reply(start,[
      season("蒜泥加辣","敢吃辣喔？我兒子調的醬，第一口說不辣，第二口就找水。","先戳個小洞，把蒜泥塞進去。辣醬最後才淋，外皮還會喀滋響。"),
      season("雙份泡菜","這甕是昨天半夜醃的。試一口，酸不酸？","高麗菜先用鹽抓一抓，擠乾才拌醋，吃起來才脆。今天多送你一小袋。"),
      season("酥炸原味","喔，專程來聽那一聲喀滋的。這份我幫你回鍋一下。","先炸透，撈起來歇一下，再用大火搶酥。記得趁熱吃，路上別把袋子綁緊。")
    ]);
  },
  fortune:function(last){
    var fortunes=[
      ["問課業或工作","手上的事，哪一件讓你最掛心？心裡想著就好。",[
        ["一燈籤","一盞燈照一張桌。今晚先做一小題，寫得出第一行就好。"],
        ["開市籤","第一聲叫賣最難喊。把那份改了又改的草稿，拿給一個信得過的人看看。"],
        ["留白籤","紙上怎麼空白？阿姨故意的啦。明天留半小時給自己，別又拿去開會了。"]]],
      ["問一個人","想到那個人了嗎？來，替你們挑一盞燈。",[
        ["雙筷籤","一雙筷子，一碗麵。下次就問「你吃過了嗎」，比想半天開場白快。"],
        ["月台籤","一班車走了，還有下一班。先看看對方有沒有也在往你這邊走。"],
        ["借傘籤","雨還沒下，就有人把傘往你這邊挪。想想最近誰偷偷照顧了你。"]]],
      ["問今晚的手氣","我這裡只管夜市裡的運氣。想好今晚要帶什麼回家了嗎？",[
        ["浮標籤","水面動，手別動。去找釣蝦攤，等浮標整個沉下去再拉。"],
        ["金圈籤","圓圓的東西裡藏著好運。射氣球時，留意那圈金光。"],
        ["掌心籤","今天有個小東西會跟你回家。去夾娃娃，盯緊爪子底下那條線。"]]]
    ];
    reply(last?"上次替你解了「"+last+"」，這回想問什麼？":"竹籤都在筒子裡了。挑一件你最近掛心的事吧。",fortunes.map(function(topic){
      return [topic[0],function(){
        var offset=Math.floor(Math.random()*3);
        reply(topic[1],["紅燈籠","白紙燈","金絲燈"].map(function(label,i){
          return [label,function(){
            var slip=topic[2][(i+offset)%3];
            if(slip[0]===last)slip=topic[2][(i+offset+1)%3];
            complete("「"+slip[0]+"」\n"+slip[1],slip[0]);
          }];
        }));
      }];
    }));
  },
  drink:function(last){
    var tofu=state.souvenirs.tofu;
    var hello=tofu==="蒜泥加辣"?"阿婆又說她的辣醬只有小辣齁？來，先喝一口冰的。":
      tofu?"我聞到阿婆的"+tofu+"了。配杯茶吧？":last?"還記得上次那杯「"+last+"」嗎？今天也來調一杯吧。":"鍋子旁邊那杯是我自己喝的。想試試看我的喝法，還是你來配？";
    function mix(tea,line,recipes){
      return [tea,function(){reply(line,recipes.map(function(r){
        return [r[0],function(){complete("這杯叫「"+r[1]+"」。"+r[2],r[1]);}];
      }));}];
    }
    reply(hello,[
      mix("冬瓜茶","鍋底的冬瓜糖熬到剛好有點焦香。你要加什麼？",[
        ["擠半顆檸檬","巷口的夏天","先酸後甜，跟我小時候放學偷跑去打彈珠一樣，怕被抓又很開心。"],
        ["加一匙小珍珠","琥珀彈珠","你看，珍珠沾了糖漿，對著燈看會透光。吸管記得拿粗的。"],
        ["加鮮奶","月色冬瓜","我先不幫你攪，牛奶沉下去的樣子，像不像月亮倒映在河裡？"]]),
      mix("青草茶","這鍋薄荷放得多，喝完連呼吸都是涼的。想配什麼？",[
        ["加蜂蜜","蜂飛過草地","先喝一口再搖，杯底還留了一小層蜜。"],
        ["加仙草凍","青草地","我女兒幫它取的名字。她說仙草切小一點，每一口都吃得到。"],
        ["原味去冰","晚風","回甘要等一下，走到街尾再喝第二口。"]]),
      ["你平常怎麼喝？",function(){
        reply("收攤前兩鍋各剩一點，我就拿來對半調。別跟隔壁說，怕他每天來等。",
          ["那就對半調","留一杯給街尾的小凱"].map(function(label,i){return [label,function(){
            complete(i?"好，我替他裝保溫瓶。上次他唱到一半吸到珍珠，整段副歌都在咳。":"這杯叫「收攤」。青草味過了才喝得到冬瓜甜，你慢慢喝。",i?"街尾特調":"收攤");
          }];}));
      }]
    ]);
  },
  artist:function(last){
    var hello=state.souvenirs.drink==="街尾特調"?"阿明哥說茶是你請的。這首換我請，幫我挑個拍子吧！":last?"上次那首〈"+last+"〉，隔壁收攤時還在哼。今天想來點什麼？":"我正在寫一首收攤的歌。你幫我選前半段，後面我們一起接。";
    var phrases=[
      ["慢慢走的拍子","腳步",340,[262,330,392,330]],
      ["雨點落在棚子上","雨聲",210,[440,392,330,392]],
      ["彈珠碰到釘子","彈珠",165,[330,494,392,523]]
    ];
    reply(hello,phrases.map(function(p){
      return [p[0],function(){
        perform(p[3],p[2]);
        reply("前四個音就這樣。最後一句，你想讓它停在哪裡？"+(state.muted?"（音效已關閉，可以在下一步開啟。）":""),[
          ["讓它輕輕落下","回家", [392,330,294,262],"像走到巷口，抬頭發現家裡的燈還亮著。"],
          ["再往上唱一點","追月",[392,440,494,523],"這句我得站起來唱。你聽，連後面收桌子的聲音都跟上了。"],
          ["留個沒唱完的尾音","未完",[330,294,392,440],"那最後一個音就留到下次吧。說好了，下次還來。"]
        ].map(function(end){return [end[0],function(){
          var title=p[1]+"・"+end[1];
          complete("〈"+title+"〉\n"+end[3],title,function(){perform(p[3].concat(end[2]),p[2]);});
        }];}));
      }];
    }));
  }
};
$("npcBack").onclick=function(){sfx("click");goStreet();};
