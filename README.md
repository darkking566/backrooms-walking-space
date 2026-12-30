# 貝克潤：Level 0 與 Level 1 步行模擬

**▶ [Play / 開始玩 / 开始玩 / プレイ / 플레이 / Jugar](https://darkking566.github.io/backrooms-walking-space/)**

[繁體中文](#繁體中文) · [English](#english) · [简体中文](#简体中文) · [日本語](#日本語) · [한국어](#한국어) · [Español](#español)

### 繁體中文

在瀏覽器裡走進 Backrooms 風格的黃色房間，穿過會變動的迷宮，找到出口，再走進會停電的 Level 1。免安裝，需要支援 WebGPU 的瀏覽器。WASD 移動、滑鼠環顧、Shift 跑步、E 拿起東西、K 拿起相機拍照、H 看完整操作說明。瀏覽器語言是中文時顯示繁體中文，其他語言顯示英文。

### English

Walk through endless yellow rooms inspired by the Backrooms, make your way through a shifting maze, find the exit, and go on to Level 1, where the lights fail. Nothing to install; you need a browser with WebGPU. WASD to move, mouse to look around, Shift to run, E to pick things up, K to raise the camera and take photos, H for all controls. The game is in English, or in Traditional Chinese if your browser is set to Chinese.

### 简体中文

在浏览器里走进 Backrooms 风格的黄色房间，穿过会变动的迷宫，找到出口，再走进会停电的 Level 1。无需安装，需要支持 WebGPU 的浏览器。WASD 移动、鼠标环顾、Shift 跑步、E 拿起东西、K 拿起相机拍照、H 查看完整操作说明。浏览器语言为中文时，游戏显示繁体中文；其他语言则显示英文。

### 日本語

Backrooms 風の黄色い部屋がどこまでも続く、ブラウザで遊べる歩行シミュレーターです。変化する迷路を抜けて出口を探し、停電の起こる Level 1 へ進みましょう。インストール不要、WebGPU 対応ブラウザが必要です。WASD で移動、マウスで見回す、Shift で走る、E で拾う、K でカメラ、H で操作説明。ゲーム内の表示は英語です（ブラウザが中国語の場合は繁体字中国語）。

### 한국어

Backrooms 분위기의 끝없는 노란 방을 브라우저에서 걸어 다니는 게임입니다. 계속 바뀌는 미로를 지나 출구를 찾고, 정전이 일어나는 Level 1로 나아가세요. 설치는 필요 없으며 WebGPU를 지원하는 브라우저가 필요합니다. WASD 이동, 마우스 시점 전환, Shift 달리기, E 줍기, K 카메라, H 전체 조작법. 게임은 영어로 표시되며, 브라우저 언어가 중국어이면 번체 중국어로 표시됩니다.

### Español

Recorre desde el navegador interminables habitaciones amarillas inspiradas en los Backrooms, atraviesa un laberinto cambiante, encuentra la salida y sigue hasta el Level 1, donde se va la luz. No hay que instalar nada; necesitas un navegador compatible con WebGPU. WASD para moverte, ratón para mirar, Shift para correr, E para recoger objetos, K para sacar la cámara, H para ver todos los controles. El juego se muestra en inglés, o en chino tradicional si el navegador está en chino.

## 在本機執行

改自 norio 的 [tokyo-platform](https://github.com/norio/tokyo-platform)（MIT 授權），保留移動、鏡頭與光影，換掉車站場景。

需要 Node.js 24，以及支援 WebGPU 的瀏覽器。

```sh
npm ci
npm run dev
```

然後開啟 http://localhost:5326/ 。直接看 Level 1：http://localhost:5326/?level=1 。`npm run build` 會產生可上傳的靜態網站 `dist/`。

## 修改場景

兩層樓各有自己的地圖、外觀與烘焙光照，其餘程式共用。網址有 `?level=1` 就是 Level 1（`src/level.ts`），共用的程式一律從 `src/here.ts` 讀目前這層的地圖。`?level=1&top` 是 Level 1 的露天頂層，`?level=1&storey=數字` 從指定的樓層開始。換樓層會重新載入頁面，背包不會帶過去；在 Level 1 內走坡道上下不用重新載入。

### Level 1

- 地圖是 160 × 160 公尺。中央 96 公尺見方是照維基圖片做的各段（`core`），外圍一圈放了 93 個地標，中間夾著四種連接區：車廠段、住下來的人、永遠的工地、排水層。
- `src/grand1.ts`（15 座大廳與中庭，最高 14 公尺）、`src/rooms1.ts`（數間房大）、`src/nooks1.ts`（單間房）：每個地標一段，寫法和 Level 0 相同，另外用 `look` 指定牆、地板、天花板的材質（名稱在 `src/model1.ts`）。位置會自動安排。
- `src/outer1.ts`：外圍的地圖邏輯。`gates` 是舊外牆上通往外圍的開口，`manners` 是每一區房間之間有多開闊。改 `random(1999)` 會重排全部地標；放不下時載入會直接報錯。
- `src/between1.ts`：連接區裡的車、鷹架、沙發、管線、紙條等。`src/props2.ts` 是這些地標共用的道具。
- `src/level1.ts`：中央區的地圖，也把外圍接上去。每一段都照維基上那一張圖做。`areas` 是各段的範圍，`zones` 是外觀不同的分區與天花板高度，`ways` 是段與段之間的大門和小門，`lamps` 是燈（`kind` 是燈的樣式，`power` 是亮度倍數，`steady` 是停電也不熄）；起點、出口、擺設、物品、會消失的箱子與遠處的人影也在這裡。
- 同一個檔案裡的 `drive`：天鷹段的車道。往前走會先被拉回原處一次，再一次往前送很遠，離開後重來。
- 同一個檔案裡的 `ramps`：往上與往下的坡道。每一層用同一張地圖，走到轉角燈會熄一下，人被移到另一座坡道的同一個轉角，層數加一或減一。第 1999 層往上是頂層；起始層數與最高層在 `src/level.ts`。
- 同一個檔案裡的 `lockerArea`、`aisles`：儲物櫃群。走過通道一半會接到另一條一樣的通道。
- 同一個檔案裡的 `pits`：錯誤的水洼。踩進去會結束這一場。
- `src/roof.ts`、`src/roofModel.ts`：露天頂層的地圖，以及天空與下方樓層的外觀。它有自己的光照檔。
- `src/model1.ts`：每個分區的地板、牆、天花板、柱子與燈具的外觀。混凝土、地坪、剝落的白漆、波浪板與木板的紋理在 `src/concrete.ts`。
- `src/props1.ts`、`src/sets1.ts`：Level 1 的道具（貨架、鷹架、攤位；木箱、理髮椅、帳篷、捲門、風管、藤葉等）。
- `src/wet.ts`、`src/mirror.ts`：地上哪裡積水、哪裡是輪胎印，以及水面的倒影（倒影畫在 `src/optics.ts` 的 `mirrorPass`）。
- `src/sun.ts`：花園段、外側中庭與頂層的陽光方向、顏色與影子。改了要重算光照。
- `src/flicker.ts` 的 `blackouts`：停電多久來一次、持續多久；庫房有自己的時間。`ember` 是停電時剩下的微光。`mists`：水窪多久起一次霧。

### Level 0

- `src/plot.ts`：把地標轉到位並接上地圖，兩層共用。
- 地圖是 160 × 160 公尺。中央 72 公尺見方是原本的 Level 0（`core`），外圍放了 115 個地標，中間夾著不同風格的迷宮。
- `src/grand.ts`（挑高大廳）、`src/rooms.ts`（數間房大）、`src/nooks.ts`（單間房），以及後來加的 `src/wonders.ts`（大廳與數間房大）、`src/oddments.ts`（單間房）：每個地標一段，寫明名稱、大小（房間數）、天花板高度、門的位置與擺設。加一段就多一個地標，位置會自動安排。能用的工具列在 `src/kit.ts`，家具在 `src/furniture.ts`。
- 材質：`paint(顏色, 粗糙度, 金屬度, 發光, 材料)` 會依顏色與粗糙度猜出木頭、布、金屬、石頭等，猜錯時用第五個參數指定。紋理畫在 `src/surface.ts` 的 `grains`。
- `src/shapes.ts`：軟的與長出來的形狀：`blob`（融成一體的身體）、`cushion`（軟墊）、`sheet`（布）、`limb`（枝幹、尾巴）。
- `src/scraps.ts`：普通房間角落的雜物。牆上的紙條在 `src/model.ts` 的 `scrawls`。
- `src/alive.ts`：會動的東西，以及遠處的黑色人影（靠近就消失）。在 P 面板打開「有東西會追你」後，它會追過來：`pace` 是它的速度，比走路快、比跑步慢；它不進馬尼拉室。繞路的算法在 `src/hunt.ts`。
- `src/together.ts`：和朋友一起走（P 面板的「邀請朋友」），瀏覽器直接互連，靠 [Trystero](https://github.com/dmotz/trystero) 經公開中繼站牽線。按下之前不會連線。同行時 Level 0 的門固定打開；停電、撿到的東西與追人的影子各玩各的。
- `src/layout.ts`：地圖大小（`half`，最多約 85：光照貼圖的邊長有上限）、中央區的特殊區域（`zones`：柱廳、隔間、柱林、走廊）、燈的位置與故障區、起點。出口（`exit`）會自動放在走過去最遠的外牆房間。改 `random(2417)` 會換掉中央區，改 `random(90210)` 會重排外圍與地標。
- 同一個檔案裡的 `arcade`、`blackout`、`manilaRoom`：拱門區、全黑熄燈區與馬尼拉室的位置，以房間格數計。搬動馬尼拉室時，`manilaEntries`（四扇門）與 `glimmer`（通往 Level 1 的發亮牆面）也要一起改。
- 同一個檔案裡的 `pitArea`：深坑區的位置。掉進去會結束這一場。
- 同一個檔案裡的 `redSign`：紅室徵兆（剝落的壁紙與紅燈）的中心位置。
- `src/warp.ts`：窄走廊、柱廳與中央區西北角通道的空間錯亂（重複幾次、在哪裡觸發）。`npm test` 會從每一格走到出口，確認不會困住人。
- `src/doors.ts`：沒人看著時會變成牆、或變回來的門。只用到迷宮少了也走得通的門，所以全部關上仍走得到出口。
- `src/items.ts`：可以撿的物品（模型、名稱、描述）；位置在 `src/layout.ts` 的 `finds`。加新物品時兩邊都要寫，背包目前縫了十格（`src/stage.ts`）。
- `src/bag.ts`、`src/stage.ts`：撿拾、背包操作，以及拿在手上檢視的畫面。
- `src/sight.ts`：從鏡頭所在的房間算出隔著牆看不看得到其他房間，看不到的就不畫。只有從地板到天花板的完整牆會擋住視線。
- `src/pace.ts`：畫質設為 Auto 時，跑不到約 60 FPS 才降低解析度。按 P 可看目前用的顯示卡與解析度。
- `finerPass`（`src/optics.ts`）：解析度調低時，把前幾幀的畫面累積回螢幕的解析度，比直接拉大清楚。手機不啟用。`node scripts/compare.mjs 輸出資料夾 "level=1"` 會拍下各種畫法並量時間。
- 相機（K）：`src/photoKit.ts` 是鏡頭、閃光燈、底片配方與所有設定的清單，加一行就多一個選項，介面會自動長出來；自動曝光的算法也在這裡，`node scripts/checkphoto.mjs` 會檢查。`src/photoLens.ts` 是景深、散景、長曝光累積與調色的畫法，`src/photo.ts` 是快門流程與觀景窗，`src/flash.ts` 是閃光燈照在房間裡的光。照片存在玩家自己的瀏覽器（`src/photoAlbum.ts`），不會上傳。
- `film.tape`（`src/optics.ts`）：錄影帶畫面，在 P 面板的「畫面風格」選擇。
- `film.between`（`src/optics.ts`）：補幀，每畫一幀，就把它移到最新的鏡頭位置再多顯示一到三次（×2、×3、×4）。看得到角色時不補；會動的東西只在真正畫的那一幀更新。在 P 面板選擇或關閉，預設 ×2，手機不啟用。
- `src/flicker.ts`：哪些燈會閃、閃爍節奏。每組每秒最多閃三次，避免誘發光敏性癲癇；系統設為「減少動態效果」時不閃。
- `src/audio.ts`：嗡鳴（會隨機變大聲）、腳步與遠處怪聲。聲音用雙耳定位，戴耳機分得出前後；隔著牆會變悶。
- `public/avatar.bin`：預設角色，第一次按 V 才下載。由 `python scripts/avatar.py 原檔.vrm public/avatar.bin` 產生（需要 Pillow）。
- `src/model.ts`：壁紙、地毯、天花板與燈板的外觀。

改了牆、燈、顏色或地標之後，要重算反彈光照（需要安裝 Chrome，視顯示卡需要數分鐘以上；`npm run bake -- 128` 可先快速預覽，畫面會有雜點），再檢查每個房間都走得到：

```sh
npm run bake
npm run bake -- 2048 1
npm run bake -- 2048 top
npm test
```

前三行依序算 Level 0、Level 1 與它的頂層，只需要重算改過的那一層。

[MIT License](LICENSE) · [素材來源](CREDITS.md)
