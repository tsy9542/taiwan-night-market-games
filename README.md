# 今晚逛夜市

手機優先的第一人稱夜市體驗：開啟先播入場動畫穿過牌樓，接著站在夜市街中間，攤位在左右兩側、近大遠小，上下滑動往前走逛街。十個小遊戲攤位穿插 NPC 老闆對話攤，每攤有符合主題的擺設；玩完一攤在夜市護照蓋一個章，完成任意三攤達成今日任務。護照可以複製分享文案、下載成直式圖片貼到社群。

線上玩：https://tsy9542.github.io/taiwan-night-market-games/

## 攤位一覽

| 攤位 | 玩法 | 成績 |
| --- | --- | --- |
| 疊雞排塔 | 點一下放下左右移動的雞排，沒對準的部分切掉，塔越窄速度越快 | 層數 |
| 夜市撈寶 | 60 秒撈網擺盪，點一下放下抓寶物，越值錢拉回越慢，小心炸彈 | 總價值 |
| 射氣球 | 10 支鏢，點哪顆氣球射哪顆，小氣球分數高 | 分數 |
| 套圈圈 | 按住集氣、放開丟圈，力道決定落點，共 5 個圈 | 分數 |
| 接珍珠 | 拖曳杯子接掉落的珍珠，接到冰塊扣分，30 秒 | 分數 |
| 釣蝦 | 浮標下沉瞬間點按拉竿，太早太晚蝦都跑掉，共 5 次 | 釣到隻數 |
| 夾娃娃機 | 夾爪左右移動，點一下放下，依對準程度決定夾起或滑落，共 3 次 | 價值 |
| 彈珠台 | 蓄力發射彈珠，在釘子間彈跳落入不同分數格，共 5 顆 | 總分 |
| 夜市牛排 | 在完美區間點按翻面，兩面都判定熟度 | 熟度分數 |
| 十八仔骰子 | 擲骰比大小，共 5 回合 | 贏的回合 |

NPC 聊天攤（沒有遊戲，可以和老闆對話）：阿婆臭豆腐、命理占卜、青草茶・冬瓜茶、街頭藝人。每位老闆有兩輪對話與分支回應，聊完收集「人情味」紀錄。

## 操作

- 手機：入場動畫點按可跳過；街道上下滑動或拖曳前進／後退，也可用前進／後退按鈕（點按走一步、長按連續走）；點靠近的攤位或底部聚焦卡的大按鈕進攤。
- 桌機：滑鼠點擊與拖曳，適用處可用空白鍵。
- 音效為 Web Audio 合成音，右上角可靜音。

## 專案結構

```
index.html          入場 / 主街 / 遊戲 / NPC / 護照的 DOM 結構
css/style.css       全部樣式
js/data.js          攤位與 NPC 對話資料（GAMES / NPCS / STREET）
js/state.js         護照狀態（蓋章、最佳成績、稱號）
js/audio.js         合成音效（tone / sfx）
js/utils.js         DOM 與格式化小工具
js/art.js           美術系統（style guide 色票、描邊、cel shading、sprite 快取）
js/props.js         各攤擺設道具（drawProps）與老闆人物（drawPerson）
js/intro.js         入場牌樓動畫（燈籠亮起、穿過牌樓）
js/street.js        第一人稱透視街道（投影、走路輸入、聚焦卡、人群）
js/npc.js           NPC 對話流程
js/framework.js     遊戲框架（開啟遊戲、主迴圈、結算、輸入、繪圖工具）
js/games/*.js       十個遊戲各一個檔案，註冊 FACTORIES.<id>
                    （tower / treasure / balloon / rings / pearls /
                      shrimp / claw / pinball / steak / dice）
js/passport.js      夜市護照、分享文案、護照圖下載
js/main.js          啟動（靜音開關、建主街、顯示主街）
```

每個遊戲是一個 factory，回傳 `update / draw / down / up / move`，由 `js/framework.js` 的主迴圈驅動；新增攤位時在 `js/data.js` 加一筆攤位資料、在 `js/games/` 加一個 factory 檔案，並在 `index.html` 加上 script 標籤即可。

## 本機執行

純靜態網站，不需要建置。任一靜態伺服器即可，例如：

```bash
python3 -m http.server 8000
# 開 http://localhost:8000
```

也可以直接用瀏覽器開啟 `index.html`。

## 備註

- Prototype 階段：蓋章與最佳成績只保存在本次開啟期間，重新整理後重置。
- 部署於 GitHub Pages（`main` 分支根目錄）。

## 人物素材來源（いらすとや，共 14 點）

人物插圖使用[いらすとや](https://www.irasutoya.com/)素材，著作權歸みふねたかし所有；依其利用規約，商用一個作品免費上限 20 點，本專案使用 14 點。素材僅作為本遊戲人物呈現，不作素材再配布。

| 角色 | 素材 | 來源 |
|---|---|---|
| 疊雞排塔 | 揚げ物屋のイラスト | https://www.irasutoya.com/2020/03/blog-post_639.html |
| 夜市撈寶 | 金魚すくいの屋台のイラスト | https://www.irasutoya.com/2018/10/blog-post_768.html |
| 射氣球 | 花屋の店員さんのイラスト | https://www.irasutoya.com/2012/12/blog-post_6094.html |
| 套圈圈 | 飴細工の屋台のイラスト | https://www.irasutoya.com/2017/10/blog-post_239.html |
| 接珍珠 | カフェの店員のイラスト（女性） | https://www.irasutoya.com/2018/07/blog-post_579.html |
| 釣蝦 | 魚を釣った人のイラスト（男性） | https://www.irasutoya.com/2019/10/blog-post_812.html |
| 夾娃娃機 | おもちゃ屋の店員のイラスト | https://www.irasutoya.com/2015/01/blog-post_17.html |
| 彈珠台 | 八百屋さんのイラスト | https://www.irasutoya.com/2013/07/blog-post_2231.html |
| 夜市牛排 | シェフ・コックのイラスト | https://www.irasutoya.com/2012/12/blog-post_7333.html |
| 十八仔 | 居酒屋で働く男性のイラスト | https://www.irasutoya.com/2015/05/blog-post_733.html |
| 阿婆 | おばあちゃんのイラスト | https://www.irasutoya.com/2012/06/blog-post_2456.html |
| 玉蘭阿姨 | タロット占いのイラスト | https://www.irasutoya.com/2015/03/blog-post_71.html |
| 阿明哥 | カフェの店員のイラスト（男性） | https://www.irasutoya.com/2018/07/blog-post_178.html |
| 小凱 | 立って弾き語りをする歌手のイラスト（男性） | https://www.irasutoya.com/2019/05/blog-post_58.html |

字體使用源泉圓體 GenSenRoundedTW（400/500/700/900），與福岡旅行規劃工具同一套。
