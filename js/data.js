/* 今晚逛夜市 — 攤位與 NPC 對話資料 */
"use strict";

/* ================= 資料 ================= */
var GAMES = [
  {id:"tower",  name:"疊雞排塔", char:"雞", color:"#e4572e", awn:"#e4572e",
   rule:"抓準時機放下雞排。連續兩次對齊，就能補回寬度。",
   action:"放下雞排", hint:"點畫面或按空白鍵放下，沒對準的邊會被切掉",
   fmt:function(s){return s+" 層";},
   comment:function(s){return s>=14?"這塔高到攤位老闆都要仰頭看，雞排塔大師！":s>=9?"疊得不錯，已經是夜市小有名氣的雞排塔了。":s>=5?"有模有樣，再穩一點就能疊更高。":"塔倒了沒關係，雞排還是可以吃。";}},
  {id:"treasure",name:"夜市撈寶", char:"寶", color:"#2e86ab", awn:"#2e86ab",
   rule:"60 秒內放網撈寶。連撈三件好貨有獎金，撈到炸彈可以丟掉。",
   action:"放下撈網", hint:"點一下放網，收網途中再點可丟掉手上的東西",
   fmt:function(s){return "$"+s;},
   comment:function(s){return s>=900?"今晚戰利品滿滿，老闆看到你都怕。":s>=550?"撈得不錯，袋子都快裝不下了。":s>=250?"小有收穫，再撈一次說不定有公仔。":"今晚手氣普通，炸彈倒是很捧場。";}},
  {id:"balloon",name:"射氣球", char:"球", color:"#c94f7c", awn:"#c94f7c",
   rule:"用 10 支鏢瞄準氣球。找出金環標記，連續命中有額外加分。",
   action:"", hint:"金環每一鏢都會換位置，瞄準再點",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=260?"神射手！老闆默默把大獎往後藏。":s>=170?"手很穩，娃娃牆要被你搬空了。":s>=90?"有中幾顆，手感再練一下。":"氣球們今晚全身而退。";}},
  {id:"rings",  name:"套圈圈", char:"圈", color:"#3d8b5f", awn:"#3d8b5f",
   rule:"按住調整遠近，放開丟圈。套過的獎品會被拿走，試著挑戰後排。",
   action:"按住集氣，放開丟圈", hint:"準星會左右移動，按住讓落點前後移動，變綠就放手",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=300?"圈圈套中大獎，圍觀群眾都鼓掌了！":s>=180?"套得不錯，獎品抱回家。":s>=70?"有套中小獎，不虧。":"圈圈今晚比較有自己的想法。";}},
  {id:"pearls", name:"接珍珠", char:"珠", color:"#8e5bb5", awn:"#8e5bb5",
   rule:"拖曳杯子接珍珠，避開冰塊。金色珍珠可以擋下一次冰塊。",
   action:"", hint:"限時 30 秒，接到金珠後杯口會亮起金光",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=320?"整杯滿滿珍珠，老闆都想跟你學。":s>=200?"珍珠量很有誠意，這杯值了。":s>=100?"半杯珍珠，還可以。":"冰塊比珍珠多，這杯是清冰。";}},
  {id:"shrimp", name:"釣蝦", char:"蝦", color:"#d98a2b", awn:"#d98a2b",
   rule:"浮標輕晃是蝦在試餌，等它沉下去再拉竿。共 5 次機會。",
   action:"拉竿！", hint:"看到「拉竿」或聽見提示音就點一下",
   fmt:function(s){return s+" 隻";},
   comment:function(s){return s>=4?"釣蝦高手，今晚加菜！":s>=2?"有釣到，現烤現吃最香。":s>=1?"至少沒空手，蝦子表示尊重。":"蝦子們今晚集體放假。";}},
  {id:"claw",   name:"夾娃娃機", char:"娃", color:"#4a6fd4", awn:"#4a6fd4",
   rule:"對準就夾得起來，夾得正還有獎金。每局擺法不同，只有 3 次機會。",
   action:"放下夾爪", hint:"虛線變綠就能夾到，對準正中心再加 $50",
   fmt:function(s){return "$"+s;},
   comment:function(s){return s>=500?"夾到大獎娃娃，機台老闆心在滴血。":s>=200?"有夾到娃娃，今晚不虧。":s>0?"小娃娃也是娃娃，帶回家。":"夾爪今晚只夾到空氣和夢想。";}},
  {id:"pinball",name:"彈珠台", char:"彈", color:"#b03a3a", awn:"#b03a3a",
   rule:"按住蓄力，放開發射。瞄準亮金色的雙倍分數格，每球都會換位置。",
   action:"按住蓄力，放開發射", hint:"共 5 顆彈珠，按得越久，彈珠飛得越遠",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=500?"彈珠台之王，分數格都被你包了！":s>=300?"手氣不錯，香腸換起來。":s>=150?"有進帳，再接再厲。":"彈珠今晚比較喜歡低分格。";}},
  {id:"steak",  name:"夜市牛排", char:"牛", color:"#a0522d", awn:"#a0522d",
   rule:"看客人點的熟度，指針進入綠區就翻面。兩面都煎好才能拿滿分。",
   action:"翻面！", hint:"每份訂單的綠區位置不同，第二面升溫更快",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=88?"熟度剛剛好，鐵板滋滋作響，客人排隊了！":s>=70?"煎得不錯，夜市牛排的靈魂有了。":s>=45?"熟度有點隨緣，但還是好吃。":"這塊牛排經歷了太多。";}},
  {id:"dice",   name:"十八仔骰子", char:"骰", color:"#5b7a2e", awn:"#5b7a2e",
   rule:"和老闆比點數，每回合可挑一顆重擲，或直接比大小。共 5 回合。",
   action:"擲骰子", hint:"點自己的骰子重擲，已經領先就按「直接比大小」",
   fmt:function(s){return "贏 "+s+" 回合";},
   comment:function(s){return s>=4?"骰運旺到老闆想收攤，今晚你最大！":s>=3?"贏多輸少，香腸歸你。":s>=2?"互有勝負，手氣平平。":"老闆笑呵呵，改天再來討回來。";}}
];
var GAME_BY_ID={}; GAMES.forEach(function(g){GAME_BY_ID[g.id]=g;});

var NPCS = [
  {id:"tofu",stall:"阿婆臭豆腐",name:"阿婆",role:"在街口炸了三十年豆腐",char:"婆",color:"#926035",
   rule:"豆腐剛起鍋。挑個口味，聽阿婆說說這條街以前的事。",game:"tower",target:5,gift:"雞排加料券"},
  {id:"fortune",stall:"命理占卜",name:"玉蘭阿姨",role:"夜市解籤人",char:"蘭",color:"#76537f",
   rule:"選件掛心的事，抽一支夜市籤。玉蘭阿姨會替你解籤。",game:"shrimp",target:3,gift:"紅線小香包"},
  {id:"drink",stall:"青草茶・冬瓜茶",name:"阿明哥",role:"每天熬兩鍋茶",char:"明",color:"#2e7a6b",
   rule:"挑茶底、配小料，讓阿明哥替這杯特調取個名字。",game:"pearls",target:150,gift:"手繪杯套"},
  {id:"artist",stall:"街頭藝人",name:"小凱",role:"街尾的吉他手",char:"凱",color:"#995537",
   rule:"替小凱挑個節奏，再接一句旋律。兩個人一起寫一小段歌。",game:"balloon",target:240,gift:"簽名撥片"}
];
function earned(npc){return !!state.npcDone[npc.id] && state.best[npc.game]>=npc.target;}
function taskLabel(npc){
  var game=GAME_BY_ID[npc.game];
  return game.name+" "+game.fmt(npc.target);
}
var NPC_BY_ID={}; NPCS.forEach(function(n){NPC_BY_ID[n.id]=n;});

/* 街道順序：遊戲與 NPC 穿插 */
var STREET = ["tower","npc:tofu","treasure","balloon","rings","npc:fortune","pearls","shrimp","claw","npc:drink","pinball","steak","dice","npc:artist"];
