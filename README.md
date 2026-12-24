# 今晚逛夜市

[支持這個專案](https://sponsor.madebyseren.com/support?project=taiwan-night-market-games)

第一人稱夜市角色扮演遊戲。你是第一次跑外景的電台新人，要在夜市裡錄下三個聲音，和街尾的吉他手一起做出今晚的片尾曲。

線上玩：https://tsy9542.github.io/taiwan-night-market-games/

## 《收攤前的安可》

1. 點主街上方的錄音帶接聽來電，選擇要把歌送給誰。
2. 找阿婆、玉蘭阿姨、阿明哥。聽他們的故事，每幕選一種聲音，透過該攤遊戲完成錄音。相同任務連試兩次沒達標，攤主會示範，分數仍照實記錄。
3. 帶著錄音帶找小凱，選擇輕聲演奏或全街合奏。三種獻歌對象與兩種演奏方式對應六種結局。沿途挑選的聲音會改變對話和旋律。
4. 點護照重聽已收藏的片尾曲。點主街錄音帶可以再跑一次外景，同一結局保留最近一次編曲。

主線沒有倒數限制。隨時可以回主街自由逛，也能從錄音帶查看方向、換任務或直達攤位。音效由瀏覽器合成，無須麥克風。主線、結局與護照儲存在本機瀏覽器，清除網站資料會清除進度。

## 攤位一覽

| 攤位 | 玩法 | 成績 |
| --- | --- | --- |
| 疊雞排塔 | 連續兩次對齊可補寬，沒對準的邊會被切掉 | 層數 |
| 夜市撈寶 | 60 秒內撈寶，連撈三件多 $100，收網時再按一下可放掉炸彈 | 總價值 |
| 射氣球 | 10 支鏢，金環多 30 分，連擊再加分 | 分數 |
| 套圈圈 | 按住控制落點，準星變綠時放手，獎品只能拿一次 | 分數 |
| 接珍珠 | 拖曳杯子接珍珠，金珠擋一次冰塊，限時 30 秒 | 分數 |
| 釣蝦 | 輕晃時先等，浮標下沉後拉竿，共 5 次 | 隻數 |
| 夾娃娃機 | 虛線變綠時下爪，正中再加 $50，每局重新排放 | 總價值 |
| 彈珠台 | 蓄力發射，金色分數格會加倍，每球換位置 | 總分 |
| 夜市牛排 | 看訂單熟度，在綠區翻面，第二面火候更快 | 熟度分數 |
| 十八仔骰子 | 各擲三顆，每回合可以挑一顆重擲，或直接比大小 | 勝場 |

找阿婆選醬料、向玉蘭阿姨求籤、請阿明哥配茶，或跟小凱一起寫首短曲。每位攤主有不同的挑戰和收藏品，先達標再聊天也能拿到。橘仔出沒在三處，摸摸牠還能多集一個肉球章。

## 操作

- 點地上的「往前走／往回走」或上下滑動，沿同一側移動一排。地磚、燈箱、攤位隨腳步移動，視線維持水平。電腦也可以用上下鍵、W / S 或滾輪。
- 固定的「上一攤／下一攤」和左右鍵逐攤切換。點選兩側攤位先看介紹，再點同一攤或中間按鈕進入。
- 主街和遊戲操作區防止誤觸縮放。對話、任務和護照可用雙指放大。
- 「攤位圖」可以直接選攤和開啟靜態街景。系統偏好減少動態效果時，會自動略過入場動畫並停用街景動態。
- 遊戲可隨時暫停，切換頁籤會自動暫停。可用空白鍵操作有按鈕的遊戲，骰子支援數字鍵 1 到 3，接珍珠可用左右鍵。
- 音效與街頭演奏由瀏覽器合成。護照可以複製分享文字或下載圖片。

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
js/intro.js         入場牌樓動畫（牌樓點燈、淡入主街）
js/street.js        第一人稱透視街道（投影、走路輸入、聚焦卡、人群）
js/npc.js           NPC 對話流程
js/story.js         電台主線、錄音任務、片尾編曲與結局收藏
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

- 護照、對話選擇和偏好設定儲存在這個瀏覽器的本機儲存空間（localStorage）。清除網站資料會一併清除進度。停用儲存時仍可遊玩，但進度只保留到關閉或重新整理。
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
