# 容量體積探險

香港小學六年級「容量與體積」教學網站。三個關卡都是遊戲，不是單純選擇題：迷宮單位轉換、倒水文字題，以及在杯子側視圖畫出水位線。

全站使用繁體中文和香港小學常用說法。容量單位寫成 **L** 和 **mL**，體積單位寫成 **cm³** 和 **m³**。頁面是靜態檔案，沒有登入、沒有追蹤，執行時也不會連到外部伺服器。

## 本地預覽

在這個資料夾啟動一個靜態網頁伺服器，然後用瀏覽器打開。不要直接用檔案總管雙擊 `index.html`，因為迷宮和倒水關卡要讀取圖片，部分瀏覽器會擋住 `file://` 的讀圖。

```bash
python3 -m http.server 43123
```

然後開啟 [http://127.0.0.1:43123](http://127.0.0.1:43123)。

平板直向和橫向都可以玩。主要操作是點按、拖移和滑動；電腦亦可用滑鼠和方向鍵。

## 三個關卡

進入任何關卡之前，學生先在「校服主角」頁選男探險家（校服）或女探險家（校服）。選擇存在這一次瀏覽的 sessionStorage，換關不會失去；關閉分頁後要再選。主頁的關卡列表可以返回該頁更換主角。

三個關卡的上半畫面是同一套戰鬥場面：所選主角對該關魔王。平時是待機圖。答對時主角換上攻擊圖、魔王換上受擊圖；答錯時魔王換上攻擊圖、主角換上受擊圖。技能名稱、傷害數字、閃光和戰鬥區震動仍疊在這些圖上。答對會減少魔王體力；答錯會減少自己的體力。體力歸零可以再試一次；魔王體力歸零會慶祝，並可進入下一關或回主頁。

1. **單位轉換**（Phaser 3 迷宮）  
   五間實驗房。前四間分別練習 cm³ ⇄ mL、L ⇄ cm³、cm³ ⇄ L、m³ ⇄ L，第五間把 cm³、mL、L 和 m³ 放在一起換算。走到閘門，選對答案閘門才會打開，並攻擊魔王。記住：1 cm³ = 1 mL，1 L = 1000 mL = 1000 cm³，1 m³ = 1000 L。

2. **文字題解題**（Phaser 3 水砲）  
   分清「升高了／下降了」和「升高至／下降至」。  
   「了」是變化的數量：新水位 = 原來 ± 那個數。  
   「至」是變化後的刻度：新水位就是句子裡那個數。  
   上下拖動對準刻度，在水砲上向後拉再放手，或按「倒入這個水位」。

3. **畫圖與判斷**（HTML Canvas，側視圖）  
   杯子是平面梯形側視圖，不是立體燒杯，水面也不是橢圓。刻度數字畫在杯身內側。學生只可在杯內畫一條水平直線，由一邊內緣畫到另一邊內緣。350 mL 的正確高度在 300 與 400 刻度的正中間，由刻度計算，不是固定像素。判斷題的錯例都留在杯內：線未接到兩邊杯緣、水面傾斜、沒有由杯緣開始。底部按鈕是「提交答案」和「清除重畫」。刻度單位跟隨題目，寫成 L 或 mL。

第一次答對得 3 顆星，第二次得 2 顆，其後得 1 顆。星星存在這部裝置的瀏覽器裡，可在「遊戲說明」清除。

## 發布到 GitHub Pages

所有連結、圖片、字型、Phaser 都是相對路徑，所以下面兩種發布方式都可以：

1. 倉庫根目錄：Settings → Pages → Build and deployment → Deploy from a branch，選 `main` 和 `/ (root)`。
2. `docs` 資料夾：把網站檔案放進 `docs/`（或把 `docs` 指到這個目錄），Pages 選 `/docs`。

專案網站的網址會是 `https://<user>.github.io/<repo>/`。不要把連結改成以 `/` 開頭的絕對路徑，否則在專案網站會找不到檔案。本倉庫已放上 `.nojekyll`，避免 GitHub Pages 的 Jekyll 略過某些檔案。

Phaser 3.85.2 已放在 `vendor/phaser.min.js`。Noto Sans TC 已放在 `fonts/`。發布後不需要另設 CDN。

## 替換素材

戰鬥人物是官方透明 PNG（1024×1024，含透明底），不是去背靜圖。男、女主角穿校服：白格上衣、橙色鈕扣門襟、卡其短褲或裙子、白襪、白波鞋。第一關是容量魔王，第二關是水位魔王，第三關是刻度魔王。每個角色都有待機、攻擊、受擊三張。

| 檔案 | 官方原檔 | 用途 |
| --- | --- | --- |
| `assets/battle/player-boy-idle.png` | `rpg-hero-boy-uniform-idle.png` | 男探險家待機 |
| `assets/battle/player-boy-attack.png` | `rpg-hero-boy-uniform-attack.png` | 男探險家攻擊 |
| `assets/battle/player-boy-hit.png` | `rpg-hero-boy-uniform-hit.png` | 男探險家受擊 |
| `assets/battle/player-girl-idle.png` | `rpg-hero-girl-uniform-idle.png` | 女探險家待機 |
| `assets/battle/player-girl-attack.png` | `rpg-hero-girl-uniform-attack.png` | 女探險家攻擊 |
| `assets/battle/player-girl-hit.png` | `rpg-hero-girl-uniform-hit.png` | 女探險家受擊 |
| `assets/battle/boss-level1-idle.png` | `rpg-boss1-capacity-idle.png` | 容量魔王待機 |
| `assets/battle/boss-level1-attack.png` | `rpg-boss1-capacity-attack.png` | 容量魔王攻擊 |
| `assets/battle/boss-level1-hit.png` | `rpg-boss1-capacity-hit.png` | 容量魔王受擊 |
| `assets/battle/boss-level2-idle.png` | `rpg-boss2-level-idle.png` | 水位魔王待機 |
| `assets/battle/boss-level2-attack.png` | `rpg-boss2-level-attack.png` | 水位魔王攻擊 |
| `assets/battle/boss-level2-hit.png` | `rpg-boss2-level-hit.png` | 水位魔王受擊 |
| `assets/battle/boss-level3-idle.png` | `rpg-boss3-scale-idle.png` | 刻度魔王待機 |
| `assets/battle/boss-level3-attack.png` | `rpg-boss3-scale-attack.png` | 刻度魔王攻擊 |
| `assets/battle/boss-level3-hit.png` | `rpg-boss3-scale-hit.png` | 刻度魔王受擊 |

其餘素材：

| 檔案 | 用途 |
| --- | --- |
| `assets/battle/arena.png` | 戰鬥背景。沒有角色，方便日後只換人物 |
| `assets/mascot/idle.png` | 主頁角色 |
| `assets/mascot/point.png` | 畫水位提示 |
| `assets/mascot/cheer.png` | 答對、迷宮角色 |
| `assets/mascot/oops.png` | 答錯 |
| `assets/tiles/floor-teal-dots.png` | 迷宮地板，64×64 |
| `assets/tiles/wall-open-teal.png` | 迷宮牆壁，64×64 |
| `assets/tiles/door-locked.png` | 未開啟的閘門，64×64 |
| `assets/tiles/door-open.png` | 已開啟的閘門，64×64 |
| `assets/tiles/icon-flag.png` | 出口，64×64 |
| `assets/tiles/icon-droplet.png` | 水滴，64×64 |
| `assets/objects/cup-2d-empty-600mL.png` | 2D 空杯參考（刻度在杯內） |
| `assets/objects/judge-correct-edge-to-edge.png` | 判斷題正確例 |
| `assets/objects/judge-wrong-floating.png` | 線在杯內但未接到杯緣 |
| `assets/objects/judge-wrong-slanted.png` | 水面傾斜 |
| `assets/objects/judge-wrong-not-from-edge.png` | 沒有由杯緣開始 |
| `assets/sprites/splash.png` | 畫錯時的溢出 |

互動杯子由 `js/cupdraw.js` 按題目單位畫出，刻度在杯壁內側，所以不能只換一張固定 600 mL 的圖來改全部題目。上述杯子 PNG 是造型和判斷題的參考。

`tools/make_assets.py` 可以用來重新產生現有的幾何占位圖。正式圖檔請保持透明背景和原來的檔名。

## 目錄

- `index.html` 主頁
- `select.html` 校服主角
- `level1.html`、`level2.html`、`level3.html` 三個關卡
- `js/` 題目、評分和遊戲
- `css/style.css` 視覺樣式（主色 `#0E9AA7`、背景 `#E8F6FC`、橙色 `#FF7A1A`、文字 `#163A45`）
- `tests/check.js` 用 Node 檢查換算、迷宮能否通關，以及水位線判斷
