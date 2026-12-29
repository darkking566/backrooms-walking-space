# 貝克潤：Level 0 步行模擬

**▶ [Play / 開始玩 / 开始玩 / プレイ / 플레이 / Jugar](https://darkking566.github.io/backrooms-walking-space/)**

[繁體中文](#繁體中文) · [English](#english) · [简体中文](#简体中文) · [日本語](#日本語) · [한국어](#한국어) · [Español](#español)

### 繁體中文

在瀏覽器裡走進 Backrooms 風格的黃色房間，穿過會變動的迷宮，找到出口。免安裝，需要支援 WebGPU 的瀏覽器。WASD 移動、滑鼠環顧、Shift 跑步、E 拿起東西、H 看完整操作說明。瀏覽器語言是中文時顯示繁體中文，其他語言顯示英文。

### English

Walk through endless yellow rooms inspired by the Backrooms, make your way through a shifting maze, and find the exit. Nothing to install; you need a browser with WebGPU. WASD to move, mouse to look around, Shift to run, E to pick things up, H for all controls. The game is in English, or in Traditional Chinese if your browser is set to Chinese.

### 简体中文

在浏览器里走进 Backrooms 风格的黄色房间，穿过会变动的迷宫，找到出口。无需安装，需要支持 WebGPU 的浏览器。WASD 移动、鼠标环顾、Shift 跑步、E 拿起东西、H 查看完整操作说明。浏览器语言为中文时，游戏显示繁体中文；其他语言则显示英文。

### 日本語

Backrooms 風の黄色い部屋がどこまでも続く、ブラウザで遊べる歩行シミュレーターです。変化する迷路を抜けて出口を探しましょう。インストール不要、WebGPU 対応ブラウザが必要です。WASD で移動、マウスで見回す、Shift で走る、E で拾う、H で操作説明。ゲーム内の表示は英語です（ブラウザが中国語の場合は繁体字中国語）。

### 한국어

Backrooms 분위기의 끝없는 노란 방을 브라우저에서 걸어 다니는 게임입니다. 계속 바뀌는 미로를 지나 출구를 찾으세요. 설치는 필요 없으며 WebGPU를 지원하는 브라우저가 필요합니다. WASD 이동, 마우스 시점 전환, Shift 달리기, E 줍기, H 전체 조작법. 게임은 영어로 표시되며, 브라우저 언어가 중국어이면 번체 중국어로 표시됩니다.

### Español

Recorre desde el navegador interminables habitaciones amarillas inspiradas en los Backrooms, atraviesa un laberinto cambiante y encuentra la salida. No hay que instalar nada; necesitas un navegador compatible con WebGPU. WASD para moverte, ratón para mirar, Shift para correr, E para recoger objetos, H para ver todos los controles. El juego se muestra en inglés, o en chino tradicional si el navegador está en chino.

## 在本機執行

改自 norio 的 [tokyo-platform](https://github.com/norio/tokyo-platform)（MIT 授權），保留移動、鏡頭與光影，換掉車站場景。

需要 Node.js 24，以及支援 WebGPU 的瀏覽器。

```sh
npm ci
npm run dev
```

然後開啟 http://localhost:5326/。`npm run build` 會產生可上傳的靜態網站 `dist/`。

## 修改場景

- 地圖是 160 × 160 公尺。中央 72 公尺見方是原本的 Level 0（`core`），外圍放了 68 個地標，中間夾著不同風格的迷宮。
- `src/grand.ts`（挑高大廳）、`src/rooms.ts`（數間房大）、`src/nooks.ts`（單間房）：每個地標一段，寫明名稱、大小（房間數）、天花板高度、門的位置與擺設。加一段就多一個地標，位置會自動安排。能用的工具列在 `src/kit.ts`，家具在 `src/furniture.ts`。
- 材質：`paint(顏色, 粗糙度, 金屬度, 發光, 材料)` 會依顏色與粗糙度猜出木頭、布、金屬、石頭等，猜錯時用第五個參數指定。紋理畫在 `src/surface.ts` 的 `grains`。
- `src/shapes.ts`：軟的與長出來的形狀：`blob`（融成一體的身體）、`cushion`（軟墊）、`sheet`（布）、`limb`（枝幹、尾巴）。
- `src/scraps.ts`：普通房間角落的雜物。牆上的紙條在 `src/model.ts` 的 `scrawls`。
- `src/alive.ts`：會動的東西，以及遠處的黑色人影（靠近就消失）。
- `src/layout.ts`：地圖大小（`half`）、中央區的特殊區域（`zones`：柱廳、隔間、柱林、走廊）、燈的位置與故障區、起點。出口（`exit`）會自動放在走過去最遠的外牆房間。改 `random(2417)` 會換掉中央區，改 `random(90210)` 會重排外圍與地標。
- 同一個檔案裡的 `arcade`、`blackout`、`manilaRoom`：拱門區、全黑熄燈區與馬尼拉室的位置，以房間格數計。搬動馬尼拉室時，`manilaEntries`（四扇門）與 `glimmer`（通往 Level 1 的發亮牆面）也要一起改。
- 同一個檔案裡的 `pitArea`：深坑區的位置。掉進去會結束這一場。
- 同一個檔案裡的 `redSign`：紅室徵兆（剝落的壁紙與紅燈）的中心位置。
- `src/warp.ts`：窄走廊、柱廳與中央區西北角通道的空間錯亂（重複幾次、在哪裡觸發）。`npm test` 會從每一格走到出口，確認不會困住人。
- `src/doors.ts`：沒人看著時會變成牆、或變回來的門。只用到迷宮少了也走得通的門，所以全部關上仍走得到出口。
- `src/items.ts`：可以撿的物品（模型、名稱、描述）；位置在 `src/layout.ts` 的 `finds`。加新物品時兩邊都要寫，背包目前縫了十格（`src/stage.ts`）。
- `src/bag.ts`、`src/stage.ts`：撿拾、背包操作，以及拿在手上檢視的畫面。
- `src/sight.ts`：從鏡頭所在的房間算出隔著牆看不看得到其他房間，看不到的就不畫。只有從地板到天花板的完整牆會擋住視線。
- `src/pace.ts`：畫質設為 Auto 時，跑不到約 60 FPS 才降低解析度。按 P 可看目前用的顯示卡與解析度。
- `src/flicker.ts`：哪些燈會閃、閃爍節奏。每組每秒最多閃三次，避免誘發光敏性癲癇；系統設為「減少動態效果」時不閃。
- `src/audio.ts`：嗡鳴（會隨機變大聲）、腳步與遠處怪聲。
- `src/model.ts`：壁紙、地毯、天花板與燈板的外觀。

改了牆、燈、顏色或地標之後，要重算反彈光照（需要安裝 Chrome，視顯示卡需要數分鐘以上；`npm run bake -- 128` 可先快速預覽，畫面會有雜點），再檢查每個房間都走得到：

```sh
npm run bake
npm test
```

[MIT License](LICENSE) · [素材來源](CREDITS.md)
