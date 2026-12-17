# 全球政權光譜

二戰結束（1945-09-02）到今天，**196 個國家**實際掌權者的左右光譜（約 3,000 筆任期）。
左派紅、右派藍，越極端越深；沒有左右之分（看守、技術官僚、無意識形態的軍人政權、君主）＝黃色；威權／軍政府加斜線、代理壓暗。
程式改寫自 `taiwan-mayoral-and-county-magistrate`（Vue 3 + Vite），兩個分頁：

- **編年表**：一國一欄、一格一任，左邊凍結年份和世界大事；可縮放、拖曳、換字級。
  - 國家：國名／國旗／一起
  - 格子上寫：領導人／政黨／一起（名字下面一行黨名）
  - 顏色：左右色／政黨色
  - 照片：人的照片；只寫政黨時是黨徽
- **地圖**：世界地圖（world-atlas 1:50m），左邊時間軸點、拖選日期，可播放；全球／亞太／歐洲／美洲／中東・非洲五個範圍；
  微型國家畫圓點；右邊是滑過那一國的歷任領導人；左下是那一天的左右比例。年份欄旁邊的細長條＝每年的平均光譜。
- **選國家**：工具列「國家」選單，照地區勾選，有 G7、G20、歐盟、北約、東協等組合；記在瀏覽器，兩個分頁共用。
- **水平模式**：工具列「直向／水平」。水平時國家一列一列、時間由左往右，左邊列出各項指標，每一列下緣一條細線是 V-Dem 每年的政體（綠＝民主、褐＝威權）。網址加 `?dir=h` 直接開水平。
- **民主／威權**：國名下面標目前是民主或威權（V-Dem 政體分類最新一年；V-Dem 沒評的小國用 EIU，再沒有用自由之家）。滑過國名看全部指標和出處。
- 滑過格子：照片、生卒、黨徽＋黨名、左右、任期、備註。

## 資料

- `data/src/*.json`：各國歷任領導人（格式、光譜的定義見 `data/SPEC.md`，整理規則見 `data/AGENT_BRIEF.md`）。
  每一國畫「實際掌權的人」：總統制畫總統、議會制畫總理、一黨專政畫黨的最高領導人、握有實權的君主畫君主、軍政府畫軍事首腦；瑞士畫每年輪值的聯邦主席。
  殖民、占領時期不畫（從獨立日開始）。
- 查核：每個檔案都由另一個人獨立對照英文維基百科的歷任列表逐筆查過（`data/VERIFY_BRIEF.md`），紀錄在 `data/verify/*.md`；
  `data/verify/auto.md` 是自動檢查（格式、簡體字、跟維基數據的就任日比對）。
- `npm run build:data`：合併成 `src/data/world.json`，並查照片、中文條目名、生卒（快取在 `data/raw/`，被維基限速時會等、會跳過下次再抓）。
- `python3 scripts/verify_data.py`：自動檢查（要 `pip install opencc-python-reimplemented`）。
- `python3 scripts/build_parties.py`：黨徽 → `src/data/parties.json`（用維基數據找每個領導人的所屬政黨，名字對得上才放；人工指定寫在 `data/party_overrides.json`）。
- 黨色：資料裡的 `pcolor`（英文維基 Module:Political party）優先，沒有的在 `src/partyColors.js`。
- 國旗：`flag-icons` 套件。
- `python3 scripts/build_indicators.py`：民主／自由指標 → `src/data/indicators.json`。來源：
  - V-Dem 政體分類（Regimes of the World）、自由民主指數 1945–2025（V-Dem v16，經 Our World in Data）
  - EIU 民主指數 2025（經濟學人智庫）
  - 世界自由度 2026（自由之家）
  - 世界新聞自由指數 2026（無國界記者）
  - 經濟自由度指數 2026（傳統基金會）
  EIU、自由之家、無國界記者、傳統基金會的數字取自英文維基百科整理的表（The Economist Democracy Index、List of freedom indices、World Press Freedom Index）。
- 君主一律不分左右（黃色）；議會制時期畫總理；內戰畫控制首都和大部分國土的一方。
- 地圖用現在的國界（例：德國 1949–1990 的資料是西德，畫在整個德國）。左右光譜是簡化的歸類，有爭議的寫在每一任的 note 和查核紀錄。
- 2025–2026 年的變動以 2026-12 的英文維基百科為準。

## 開發

```sh
npm install
npm run serve   # http://localhost:8083
npm run build
```
