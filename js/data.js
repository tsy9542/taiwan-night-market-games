/* 今晚逛夜市 — 攤位與 NPC 對話資料：GAMES / NPCS / STREET */
"use strict";

/* ================= 資料 ================= */
var GAMES = [
  {id:"tower",  name:"疊雞排塔", char:"雞", color:"#e4572e", awn:"#e4572e",
   rule:"點一下放下左右移動的雞排，沒對準的部分切掉，疊越高越好。",
   action:"放下雞排", hint:"點畫面、按按鈕或空白鍵都可以",
   fmt:function(s){return s+" 層";},
   comment:function(s){return s>=14?"這塔高到攤位老闆都要仰頭看，雞排塔大師！":s>=9?"疊得不錯，已經是夜市小有名氣的雞排塔了。":s>=5?"有模有樣，再穩一點就能疊更高。":"塔倒了沒關係，雞排還是可以吃。";}},
  {id:"treasure",name:"夜市撈寶", char:"寶", color:"#2e86ab", awn:"#2e86ab",
   rule:"60 秒，撈網擺盪時點一下放下抓寶物，越值錢拉回越慢，小心炸彈扣錢。",
   action:"放下撈網", hint:"點畫面、按按鈕或空白鍵都可以",
   fmt:function(s){return "$"+s;},
   comment:function(s){return s>=900?"今晚戰利品滿滿，老闆看到你都怕。":s>=550?"撈得不錯，袋子都快裝不下了。":s>=250?"小有收穫，再撈一次說不定有公仔。":"今晚手氣普通，炸彈倒是很捧場。";}},
  {id:"balloon",name:"射氣球", char:"球", color:"#c94f7c", awn:"#c94f7c",
   rule:"10 支鏢，點哪顆氣球就射哪顆，小氣球分數高，沒射中也算一支。",
   action:"", hint:"直接點畫面上的氣球",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=260?"神射手！老闆默默把大獎往後藏。":s>=170?"手很穩，娃娃牆要被你搬空了。":s>=90?"有中幾顆，手感再練一下。":"氣球們今晚全身而退。";}},
  {id:"rings",  name:"套圈圈", char:"圈", color:"#3d8b5f", awn:"#3d8b5f",
   rule:"按住集氣、放開丟圈，力道決定落點，後排獎品分數高，共 5 個圈。",
   action:"按住集氣，放開丟圈", hint:"按住畫面或按鈕集氣，放開丟出",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=300?"圈圈套中大獎，圍觀群眾都鼓掌了！":s>=180?"套得不錯，獎品抱回家。":s>=70?"有套中小獎，不虧。":"圈圈今晚比較有自己的想法。";}},
  {id:"pearls", name:"接珍珠", char:"珠", color:"#8e5bb5", awn:"#8e5bb5",
   rule:"30 秒拖曳杯子接珍珠，接到冰塊扣分，看你能裝多滿。",
   action:"", hint:"按住畫面左右拖曳杯子",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=320?"整杯滿滿珍珠，老闆都想跟你學。":s>=200?"珍珠量很有誠意，這杯值了。":s>=100?"半杯珍珠，還可以。":"冰塊比珍珠多，這杯是清冰。";}},
  {id:"shrimp", name:"釣蝦", char:"蝦", color:"#d98a2b", awn:"#d98a2b",
   rule:"盯著浮標，它一沉下去就立刻點按拉竿，太早太晚蝦都跑掉，共 5 次。",
   action:"拉竿！", hint:"浮標下沉的瞬間點畫面或按鈕",
   fmt:function(s){return s+" 隻";},
   comment:function(s){return s>=4?"釣蝦高手，今晚加菜！":s>=2?"有釣到，現烤現吃最香。":s>=1?"至少沒空手，蝦子表示尊重。":"蝦子們今晚集體放假。";}},
  {id:"claw",   name:"夾娃娃機", char:"娃", color:"#4a6fd4", awn:"#4a6fd4",
   rule:"夾爪自動左右移動，點一下放下，對準娃娃才夾得起來，共 3 次。",
   action:"放下夾爪", hint:"點畫面、按按鈕或空白鍵都可以",
   fmt:function(s){return "$"+s;},
   comment:function(s){return s>=500?"夾到大獎娃娃，機台老闆心在滴血。":s>=200?"有夾到娃娃，今晚不虧。":s>0?"小娃娃也是娃娃，帶回家。":"夾爪今晚只夾到空氣和夢想。";}},
  {id:"pinball",name:"彈珠台", char:"彈", color:"#b03a3a", awn:"#b03a3a",
   rule:"按住拉桿蓄力、放開發射彈珠，彈珠落入的分數格就是得分，共 5 顆。",
   action:"按住蓄力，放開發射", hint:"按住畫面或按鈕蓄力，放開彈珠就衝出去",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=500?"彈珠台之王，分數格都被你包了！":s>=300?"手氣不錯，香腸換起來。":s>=150?"有進帳，再接再厲。":"彈珠今晚比較喜歡低分格。";}},
  {id:"steak",  name:"夜市牛排", char:"牛", color:"#a0522d", awn:"#a0522d",
   rule:"煎烤進度跑動時，在完美區間點按翻面，兩面都煎好才高分。",
   action:"翻面！", hint:"進度到綠色區間時點畫面或按鈕",
   fmt:function(s){return s+" 分";},
   comment:function(s){return s>=88?"完美五分熟，鐵板滋滋作響，客人排隊了！":s>=70?"煎得不錯，夜市牛排的靈魂有了。":s>=45?"熟度有點隨緣，但還是好吃。":"這塊牛排經歷了太多。";}},
  {id:"dice",   name:"十八仔骰子", char:"骰", color:"#5b7a2e", awn:"#5b7a2e",
   rule:"你和老闆各擲 3 顆骰子比總和，大者贏一回合，共 5 回合。",
   action:"擲骰子", hint:"點畫面、按按鈕或空白鍵擲骰",
   fmt:function(s){return "贏 "+s+" 回合";},
   comment:function(s){return s>=4?"骰運旺到老闆想收攤，今晚你最大！":s>=3?"贏多輸少，香腸歸你。":s>=2?"互有勝負，手氣平平。":"老闆笑呵呵，改天再來討回來。";}}
];
var GAME_BY_ID={}; GAMES.forEach(function(g){GAME_BY_ID[g.id]=g;});

var NPCS = [
  {id:"tofu", stall:"阿婆臭豆腐", name:"阿婆", role:"賣了 30 年臭豆腐", char:"婆", color:"#7a5c2e",
   greet:"少年仔，臭豆腐要辣嗎？阿婆的泡菜是自己醃的，外面吃不到啦。",
   rounds:[
     {opts:[
       {label:"要辣，越辣越好", reply:"好膽識！阿婆跟你說，辣醬加太多會蓋掉豆腐香，剛剛好才內行。你是懂吃的。"},
       {label:"不要辣，我怕辣", reply:"沒關係啦，很多人第一次都這樣。泡菜多給你一點，酸酸甜甜配起來剛好。"}]},
     {opts:[
       {label:"阿婆，夜市哪攤最好玩？", reply:"射氣球那攤啦，老闆人好，氣球又大顆。不過你手要穩，鏢不要亂丟，丟到老闆他會記仇。"},
       {label:"這攤開多久了？", reply:"三十年囉，從我女兒還在讀國小賣到現在。她現在都當媽媽了，我還在炸豆腐，哈哈。"}]}],
   gift:"阿婆多塞了一塊臭豆腐給你，人情味 +1"},
  {id:"fortune", stall:"命理占卜", name:"玉蘭阿姨", role:"占卜攤・看手相", char:"蘭", color:"#6b4a8b",
   greet:"來來來，坐下。阿姨看你印堂發亮，今晚運勢不錯喔，要不要抽一支籤？",
   rounds:[
     {opts:[
       {label:"好啊，抽一支", reply:"上上籤！籤詩說：『夜市燈火明，貴人攤邊行。』今晚你玩什麼都順，記得先去釣蝦，手氣正旺。"},
       {label:"阿姨，我不信這個", reply:"不信沒關係，阿姨也不收你錢。人生嘛，有時候就是需要有人跟你說一句『你會順的』。"}]},
     {opts:[
       {label:"那我的桃花運呢？", reply:"桃花在東邊……就是街尾那邊啦。去逛逛，說不定在套圈圈那攤遇到。阿姨只能幫你到這裡。"},
       {label:"事業運如何？", reply:"你這手相，勞碌命但是越忙越有錢。記得忙歸忙，飯要吃，夜市逛完早點睡。"}]}],
   gift:"玉蘭阿姨送你一句好話，人情味 +1"},
  {id:"drink", stall:"青草茶・冬瓜茶", name:"阿明哥", role:"飲料攤老闆", char:"明", color:"#2e7a6b",
   greet:"帥哥美女，青草茶退火、冬瓜茶解渴，要哪一杯？我們家不加香精的喔。",
   rounds:[
     {opts:[
       {label:"青草茶，謝謝", reply:"內行！剛吃完炸的喝青草茶最對。阿明哥跟你說，逛夜市的順序是先鹹後甜，飲料要最後買，不然手沒空玩。"},
       {label:"冬瓜茶，少冰", reply:"好，少冰。冬瓜是自己熬的，甜度剛好。你這種點法一看就是常逛夜市的人。"}]},
     {opts:[
       {label:"哪攤排隊最值得？", reply:"疊雞排那攤啦，雞排現炸的，排十分鐘值得。不過先去玩夾娃娃，晚了大獎就被夾走了。"},
       {label:"今天生意好嗎？", reply:"還不錯啦，週末人多。你們年輕人願意來逛，我們這些攤子才活得下去，謝謝啦。"}]}],
   gift:"阿明哥把飲料裝到滿出來，人情味 +1"},
  {id:"artist", stall:"街頭藝人", name:"小凱", role:"吉他彈唱・街頭藝人", char:"凱", color:"#8b4a2e",
   greet:"（吉他聲）……謝謝大家。下一首歌，送給今晚來逛夜市的每一個人。",
   rounds:[
     {opts:[
       {label:"點一首老歌", reply:"老歌好啊，夜市就是要配老歌。我唱給你聽，你慢慢逛，逛完一圈回來剛好聽完。"},
       {label:"你唱得真好", reply:"謝謝啦，唱了五年夜市，第一次有人走過來跟我說這句。今晚這首歌送你。"}]},
     {opts:[
       {label:"為什麼在夜市唱？", reply:"夜市的人最真，開心就停下來聽，趕時間就走過去。舞台不用大，有人停下來就夠了。"},
       {label:"可以合唱嗎？", reply:"來啊，副歌一起唱！唱不好沒關係，夜市本來就是大家開心的地方。"}]}],
   gift:"小凱為你唱了一首歌，人情味 +1"}
];
var NPC_BY_ID={}; NPCS.forEach(function(n){NPC_BY_ID[n.id]=n;});

/* 街道順序：遊戲與 NPC 穿插 */
var STREET = ["tower","npc:tofu","treasure","balloon","rings","npc:fortune","pearls","shrimp","claw","npc:drink","pinball","steak","dice","npc:artist"];
