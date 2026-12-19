/* 夜市電台｜收攤前的安可
   進度以這卷帶子上已完成的段落為準，和自由遊玩的歷史最高分分開。 */
"use strict";

var radioChapters=[
  {host:"tofu", title:"開場", games:["tower","treasure","balloon"]},
  {host:"fortune", title:"間奏", games:["rings","shrimp","pearls"]},
  {host:"drink", title:"尾拍", games:["claw","pinball","steak","dice"]},
  {host:"artist", title:"安可", games:[]}
];
var dedications={
  late:{name:"還在顧攤的人", intro:"他們忙了一整晚，連台下長什麼樣子都沒看過。", cue:"阿婆把瓦斯轉小。今晚她想聽完一首再開火。",
    ending:[
      ["打烊以後","阿婆把鐵門拉到一半，彎腰鑽出來，坐在你旁邊。她說，這是她三十年來第一次坐在台下，聽到最後一個音。"],
      ["再一份安可","阿明哥拿著兩個空杯子打拍子，整條街跟著敲。阿婆朝你比了個一。「一份豆腐？」她搖搖頭。「再一首啦！」"]
    ]},
  first:{name:"第一次來夜市的人",intro:"我第一次來也迷路，還好有人喊我去躲雨。",cue:"街口有個孩子一直往這裡看，他想知道台上在做什麼。",
    ending:[
      ["第一盞燈","那個孩子循著前奏走到台前。他把手裡的銅板放進琴盒，輕聲問你，明天來，還找得到這首歌嗎？"],
      ["跟著節拍走","街口的孩子一路踩著拍子過來，最後兩拍踩空了。小凱重彈了一次，這回整排人都等他一起落腳。"]
    ]},
  home:{name:"很久沒回家的家人",intro:"我女兒也好久沒回來了。她以前一聽就知道我在哪一攤。",cue:"導播說，家裡那台收音機已經調到我們這一台了。",
    ending:[
      ["留一盞燈","曲子還沒播完，手機就亮了。「我聽得出來，那是以前我們常走的那條路。」你回了一句，下次一起去好嗎？"],
      ["街口見","你收到一段語音。背景是今晚的片尾曲，還有人跟著亂唱。最後一句倒是聽得很清楚。「下星期六，老地方等你。」"]
    ]}
};
/* 每攤的目標、聽感、人物回應與一小節旋律。 */
var takes={
  tower:{min:3,name:"紙袋拍聲",text:"雞排裝袋，啪、啪，阿婆跟著拍了兩下手。",reply:"這個拍子我認得，她以前就這樣哄小孩睡覺。",riff:[0,2,4,2]},
  treasure:{min:80,name:"撈網水聲",text:"撈網一提，水珠落回池子，像一場很短的雨。",reply:"那場雨啊，我跟阿婆第一次見面就在雨棚底下。",riff:[4,2,1,0]},
  balloon:{min:70,name:"氣球爆響",text:"氣球一破，後面還跟著一聲忍不住的笑。",reply:"剛才笑最大聲的是我。你可別把那段剪掉喔！",riff:[0,4,5,7]},
  rings:{min:20,name:"瓶口叮噹",text:"竹圈在瓶口晃了兩下，玻璃瓶唱出一長一短兩個音。",reply:"好像我爸以前送汽水，一煞車整箱瓶子就這樣唱。",riff:[4,7,4,2]},
  shrimp:{min:1,name:"蝦池水花",text:"浮標一沉，蝦尾拍水。手一抖，連袖子也濕了。",reply:"拿這條毛巾擦一擦，別把錄音機也泡進去了。",riff:[2,1,2,5]},
  pearls:{min:60,name:"珍珠落杯",text:"一顆、兩顆，杯底傳來圓圓的低音。",reply:"聽起來少了一顆。啊，黏在你袖子上啦。",riff:[0,0,2,4]},
  claw:{min:50,name:"娃娃機鈴聲",text:"獎品掉進洞口，機台亮起一串小小的音符。",reply:"這台我投過好多次，今天終於知道贏了會響什麼。",riff:[7,4,7,9]},
  pinball:{min:90,name:"彈珠碰釘",text:"彈珠左撞右撞，最後竟然剛好落在拍子上。",reply:"我小時候沒錢學鼓，就趴在這台旁邊聽。",riff:[4,2,5,4]},
  steak:{min:42,name:"鐵板滋啦",text:"醬汁碰到鐵板的那一秒，整條街都像在下雨。",reply:"我一聽到這聲音就餓了。等等一起去吃宵夜？",riff:[2,4,2,1]},
  dice:{min:1,name:"骰子落碗",text:"骰子繞著碗沿滾了一圈，最後輕輕一碰。",reply:"就把最後那一聲留給我，剛好接得上吉他。",riff:[5,4,2,0]}
};
function validSide(ids){
  return Array.isArray(ids)&&ids.length<=3&&ids.every(function(id,i){return radioChapters[i].games.includes(id);});
}
function validEnding(key){
  return typeof key==="string"&&/^(late|first|home)[01]$/.test(key);
}
function loadTape(raw){
  var albums={},met={};
  NPCS.forEach(function(npc){if(raw.met&&raw.met[npc.id]===true)met[npc.id]=true;});
  Object.keys(raw.albums||{}).forEach(function(key){
    var ids=raw.albums[key];
    if(validEnding(key)&&validSide(ids)&&ids.length===3)albums[key]=ids;
  });
  var to=Object.keys(dedications).includes(raw.to)?raw.to:"";
  var ids=to&&validSide(raw.ids)?raw.ids:[];
  var job=radioChapters[ids.length].games.includes(raw.job)&&to?raw.job:"";
  var ending=ids.length===3&&validEnding(raw.ending)&&raw.ending.slice(0,-1)===to?raw.ending:"";
  return {to:to,met:met,ids:ids,job:job,tries:job&&Number.isInteger(raw.tries)?Math.max(0,raw.tries):0,ending:ending,albums:albums};
}
var tape=state.radio=loadTape(state.radio);
function known(npc){return state.npcDone[npc.id]||tape.met[npc.id];}
function chapter(){return radioChapters[tape.ids.length];}
function radioTarget(){
  return tape.ending||!tape.to?"":tape.job||"npc:"+chapter().host;
}
function recording(id){return tape.job===id;}
function albumInfo(key){return dedications[key.slice(0,-1)].ending[Number(key.slice(-1))];}
function albumTitle(key){return albumInfo(key)[0];}
function recordingGoal(id){
  var goal=document.createElement("strong");
  goal.className="recGoal";goal.textContent="錄音目標 "+GAME_BY_ID[id].fmt(takes[id].min);
  return goal;
}
function direction(key){
  var i=STREET.indexOf(key), row=Math.floor(i/2)-Math.floor(stopIndex/2);
  if(i===stopIndex)return "就在這攤";
  if(!row)return "正對面";
  return (row>0?"往前":"往回")+Math.abs(row)+" 排，"+(i%2?"右":"左")+"側";
}
function radioFocus(st){
  var key=radioTarget(),match=key===st.key;
  $("storyBar").classList.toggle("calling",!tape.to);
  var delta=Math.floor(STREET.indexOf(key)/2)-Math.floor(stopIndex/2);
  var guide=delta?(delta>0?"↑":"↓")+Math.abs(delta)+"排":match?"到了":stopIndex%2?"← 左側":"右側 →";
  var goal=tape.job?GAME_BY_ID[tape.job].name:"找"+NPC_BY_ID[chapter().host].name;
  $("freq").textContent=tape.ending?"已播出":tape.to?tape.ids.length+" / 3":"收攤前的安可";
  $("onAir").textContent=tape.ending?"重聽片尾曲":tape.to?goal+" · "+guide:"接聽來電";
  $("storyBar").setAttribute("aria-label","收攤前的安可，"+$("onAir").textContent+(key?"，"+direction(key):""));
  $("focusStamp").classList.toggle("mission",match);
  if(!match)return;
  $("focusStamp").textContent="電台任務";
  $("enterBtn").textContent=tape.job?"開始錄音":"找"+st.data.name;
  $("focusRule").textContent=tape.job?"錄下「"+takes[tape.job].name+"」。本局目標 "+st.data.fmt(takes[tape.job].min)+"。":
    ["阿婆聽說你在錄片尾曲，朝你招招手。","把第一段聲音放給玉蘭阿姨聽。","阿明哥替你留了一杯茶，去問他最後一段錄什麼。","把錄音帶交給小凱，一起決定今晚怎麼演。"][tape.ids.length];
}
function radioButton(label,fn){
  var b=document.createElement("button");
  b.textContent=label;
  b.onclick=function(){sfx("click");fn();};
  $("radioOpts").append(b);
}
function showTape(ids){
  var box=$("tapeShelf");box.replaceChildren();
  radioChapters.slice(0,3).forEach(function(ch,i){
    var d=document.createElement("div"),name=document.createElement("b");
    name.textContent=ids[i]?takes[ids[i]].name:"待錄";
    d.classList.toggle("empty",!ids[i]);
    d.append("0"+(i+1)+" "+ch.title,name);box.append(d);
  });
}
function radioPage(label,title,line){
  interruptWalk();stopSong();
  $("radioLabel").textContent=label;
  $("radioTitle").textContent=title;
  $("albumName").textContent="夜 市 電 台";
  $("radioClose").textContent=tape.to?"回主街":"自由逛逛";
  $("storyCopy").textContent=line;
  $("tapeShelf").replaceChildren();
  $("radioOpts").replaceChildren();
  if(!$("radio").open)$("radio").showModal();
  $("radio").scrollTop=0;
}
function openRadio(){
  if(tape.ending){playback(tape.ending);return;}
  if(!tape.to){
    radioPage("夜市電台　/　序章","收攤前的安可",
      "第一次替電台跑外景，我才走到街口，耳機裡就傳來導播的聲音。\n「今晚的片尾曲交給你了。找阿婆問問，錄三個夜市的聲音，再帶去街尾給小凱。想把這首歌送給誰？」");
    Object.keys(dedications).forEach(function(to){
      radioButton("送給"+dedications[to].name,function(){
        tape.to=to;saveProgress();$("radio").close();
        selectStop(STREET.indexOf(radioTarget()));
        sfx("good");
      });
    });
    return;
  }
  var ch=chapter(),host=NPC_BY_ID[ch.host],key=radioTarget(),id=tape.job;
  var line=id?host.name+"推薦你錄「"+takes[id].name+"」。到"+GAME_BY_ID[id].name+"挑戰 "+GAME_BY_ID[id].fmt(takes[id].min)+" 就能錄下來。":
    ["錄音機裡還是空的。先向街口的阿婆打聽，她在這裡擺了三十年。","阿婆指著占卜攤。「去找玉蘭，她最會聽了。」","玉蘭阿姨塞了一張茶券給你，說阿明哥聽得出一首歌還缺什麼。","三個聲音都錄到了，街尾傳來試音的吉他聲。"][tape.ids.length];
  radioPage("獻給"+dedications[tape.to].name,"第 "+(tape.ids.length+1)+" 幕・"+ch.title,line);
  showTape(tape.ids);
  radioButton((id?"去"+GAME_BY_ID[id].name:"找"+host.name)+"　·　"+direction(key),function(){
    $("radio").close();enterStall(key);
  });
  if(id)radioButton("回去找"+host.name+"，換個聲音",function(){
    $("radio").close();openNpc(host.id);
  });
}
$("storyBar").onclick=function(){sfx("click");openRadio();};
$("radioClose").onclick=function(){$("radio").close();};
$("radio").addEventListener("close",function(){if(streetActive)stopSong();});

function radioDialogue(npc){
  if(!tape.to||tape.ending||npc.id!==chapter().host)return false;
  tape.met[npc.id]=true;saveProgress();
  var ch=chapter(),previous=takes[tape.ids[tape.ids.length-1]],to=dedications[tape.to];
  if(previous)soundObject(tape.ids[tape.ids.length-1]);
  $("npcRole").textContent="夜市電台　/　第 "+(tape.ids.length+1)+" 幕・"+ch.title;
  var line=[
    "想送給"+to.name+"喔？"+to.intro+" 來，錄音機拿近一點，第一聲你想錄什麼？",
    "（戴上耳機）"+(previous?previous.reply:"")+" 這支籤上寫著「好事成雙」。第二個聲音，你想配什麼？",
    (previous?previous.reply:"")+" 來，喝口冬瓜茶。最後還差一拍，我常在收攤時聽到這幾種聲音。",
    (previous?previous.reply:"")+" "+to.cue+" 你來決定，這首歌要怎麼唱？"
  ][tape.ids.length];
  function offDuty(){
    $("npcRole").textContent=npc.role;
    stories[npc.id](state.souvenirs[npc.id]);
  }
  var choices=ch.games.map(function(id){
    var game=GAME_BY_ID[id],take=takes[id];
    return [take.name+"　·　"+game.name,function(){
      if(tape.job!==id){tape.job=id;tape.tries=0;}
      saveProgress();stopSong();soundObject(id);
      reply("「"+take.name+"」就交給你了。"+(direction(id)==="正對面"?"正對面就是":direction(id)+"就是")+game.name+"。"+(id==="dice"?"這一局"+game.fmt(take.min):"這一局挑戰 "+game.fmt(take.min))+"，我幫你按錄音鍵。",[
        ["我自己走過去　·　"+direction(id),goStreet],
        ["直接去"+game.name,function(){enterStall(id);}],
        ["再聽聽其他的",function(){radioDialogue(npc);}]
      ]);
    }];
  });
  if(!ch.games.length){
    choices.push(["輕輕彈，留點空白給街上的聲音",function(){broadcast(0);}],
      ["我來帶拍，請整條街一起合奏",function(){broadcast(1); }]);
  }
  choices.push(["先跟"+npc.name+"聊點別的",offDuty]);
  reply(line,choices);
  return true;
}
function radioResult(id,score){
  if(!recording(id))return;
  var take=takes[id],success=score>=take.min;
  if(!success)tape.tries++;
  var help=!success&&tape.tries>=2;
  var next=$("resultNext"),comment=$("resultComment");
  var badge=document.createElement("strong");
  badge.className="recGoal";
  if(success||help){
    tape.ids.push(id);tape.job="";tape.tries=0;
    badge.textContent="已錄下「"+take.name+"」　"+tape.ids.length+" / 3";
    comment.replaceChildren(badge,document.createElement("br"),help?"攤主看你忙不過來，接手示範了一次。這回錄到了！":take.text);
    next.textContent="找"+NPC_BY_ID[chapter().host].name+" →";
    next.onclick=function(){stopGame();enterStall(radioTarget());};
    soundObject(id);
  }else{
    badge.textContent="再試一次，攤主會來幫忙";
    comment.replaceChildren(badge,document.createElement("br"),"目標 "+GAME_BY_ID[id].fmt(take.min)+"。這段太小聲了，可以補錄或換一攤。");
    next.textContent="換個聲音 →";
    next.onclick=function(){stopGame();openNpc(chapter().host);};
  }
  saveProgress();
}
function broadcast(style){
  var key=tape.to+style;
  tape.ending=key;tape.albums[key]=tape.ids.slice();saveProgress();
  $("npcRole").textContent="夜市電台　/　片尾曲〈"+albumTitle(key)+"〉";
  reply(albumInfo(key)[1],[
    [state.muted?"開啟音效，聽片尾曲":"再聽一遍",function(){
      unmuteRadio();this.textContent="再聽一遍";mixTape(tape.ids,key);
    }],
    ["帶著錄音帶回主街",goStreet]
  ]);
  var note=document.createElement("div");note.className="souvenir";
  note.textContent="護照已收藏〈"+albumTitle(key)+"〉　"+Object.keys(tape.albums).length+" / 6";
  $("npcOpts").prepend(note);
  mixTape(tape.ids,key);
}
function unmuteRadio(){state.muted=false;refreshSound();saveProgress();}
function playback(key){
  var ids=tape.albums[key];
  radioPage("獻給"+dedications[key.slice(0,-1)].name,"〈"+albumTitle(key)+"〉",albumInfo(key)[1]);
  $("albumName").textContent=albumTitle(key);
  $("radioClose").textContent="回主街";
  showTape(ids);
  radioButton(state.muted?"開啟音效，播放片尾曲":"播放片尾曲",function(){
    unmuteRadio();mixTape(ids,key);$("radioOpts").firstChild.textContent="從頭播放";
  });
  if(tape.ending)radioButton("再跑一次外景，保留護照和收藏",function(){
    tape=state.radio=loadTape({albums:tape.albums,met:tape.met});saveProgress();selectStop(0);openRadio();
  });
}
function listAlbums(){
  var box=$("albums");box.replaceChildren();
  var keys=Object.keys(tape.albums);
  if(!keys.length)return;
  var heading=document.createElement("b");heading.textContent="電台錄音帶　"+keys.length+" / 6";
  box.append(heading);
  keys.forEach(function(key){
    var b=document.createElement("button");
    b.textContent="▷　"+albumTitle(key);
    b.onclick=function(){$("passportModal").close();playback(key);};
    box.append(b);
  });
}

/* 每個聲音用短促的音粒、噪音或泛音合成，不要求麥克風權限。
   同一組節奏也會在片尾曲裡再次出現。 */
function radioAfter(ms,fn){songTimers.push(setTimeout(fn,ms));}
function rustle(freq,duration,volume){
  if(state.muted||!AC)return;
  var samples=AC.createBuffer(1,Math.ceil(AC.sampleRate*duration),AC.sampleRate);
  var noise=samples.getChannelData(0);
  for(var i=0;i<noise.length;i++)noise[i]=Math.random()*2-1;
  var src=AC.createBufferSource(),filter=AC.createBiquadFilter(),amp=AC.createGain();
  src.buffer=samples;filter.type="bandpass";filter.frequency.value=freq;
  amp.gain.setValueAtTime(volume,AC.currentTime);
  amp.gain.exponentialRampToValueAtTime(.001,AC.currentTime+duration);
  src.connect(filter);filter.connect(amp);amp.connect(AC.destination);src.start();
}
function soundObject(id){
  if(state.muted)return;
  function chime(f){tone(f,.38,"sine",.055);tone(f*2.02,.13,"sine",.016);}
  function drop(f){tone(f,.105,"sine",.062);radioAfter(25,function(){tone(f*1.36,.08,"sine",.046);});}
  switch(id){
    case "tower":rustle(920,.19,.33);radioAfter(145,function(){rustle(1450,.15,.27);});break;
    case "treasure":rustle(3300,.4,.13);drop(715);radioAfter(135,function(){drop(526);});break;
    case "balloon":tone(128,.08,"triangle",.12);rustle(1810,.12,.44);break;
    case "rings":chime(988);radioAfter(164,function(){chime(1318);});break;
    case "shrimp":rustle(2500,.16,.26);radioAfter(88,function(){drop(855);});break;
    case "pearls":drop(211);radioAfter(105,function(){drop(287);});break;
    case "claw":chime(659);radioAfter(95,function(){chime(830);});radioAfter(190,function(){chime(988);});break;
    case "pinball":chime(1568);radioAfter(75,function(){chime(1175);});radioAfter(155,function(){chime(1568);});break;
    case "steak":rustle(4800,.72,.2);rustle(1330,.3,.12);break;
    case "dice":[0,78,134,176,214].forEach(function(t,i){radioAfter(t,function(){
      tone(530+i*87,.045,"triangle",.05);rustle(1380,.062,.11);
    });});break;
  }
}
function mixTape(ids,key){
  stopSong();
  if(state.muted)return;
  var full=key.endsWith("1"),beat=full?226:332;
  var tonic={late:261.63,first:293.66,home:220}[key.slice(0,-1)];
  var degrees=[0,2,4,5,7,9,11,12,14,16];
  function pitch(n){return tonic*Math.pow(2,degrees[n]/12);}
  var display=$("radio").open?$("tapeShelf"):$("npcOpts");
  var player=document.createElement("div");
  player.id="nowPlaying";
  player.setAttribute("aria-hidden","true");
  if($("radio").open)$("radio").classList.add("playingTape");
  display.append(player);
  tone(tonic/2,.6,"sine",.05);
  ids.concat([null]).forEach(function(id,bar){
    var phrase=id?takes[id].riff:full?[7,5,4,7]:[4,2,1,0];
    var root=[0,5,3,4][bar];
    phrase.forEach(function(n,i){
      radioAfter((bar*8+2*i)*beat,function(){
        if(!i&&id)soundObject(id);
        player.textContent="♫　"+(id?takes[id].name:"街尾的吉他")+"　"+["● ○ ○ ○","○ ● ○ ○","○ ○ ● ○","○ ○ ○ ●"][i];
        player.style.setProperty("--played",((bar*4+i+1)/16*100)+"%");
        tone(pitch(n),beat/360,"triangle",.064);
        if(i%2===0)tone(pitch(root)/2,beat/310,"sine",.092);
        if(full)rustle(i%2?2200:440,.12,.075);
      });
      radioAfter((bar*8+2*i+1)*beat,function(){
        tone(pitch(root+(i%2?2:4))/2,.39,"sine",.047);
        if(full)tone(pitch(n)*2,.17,"sine",.017);
      });
    });
  });
  radioAfter(32*beat,function(){[.5,1,1.5,2].forEach(function(f){tone(tonic*f,1.3,"sine",.046);});});
  radioAfter(32*beat+930,stopSong);
}
