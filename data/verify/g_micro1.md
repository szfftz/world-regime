# g_micro1.json 查核紀錄

範圍：列支敦斯登、摩納哥、安道爾、聖馬利諾、梵蒂岡、巴布亞紐幾內亞、斐濟、索羅門群島、萬那杜。原檔 137 筆；斐濟補入總督加尼勞後 138 筆。

依據（英文維基 wikitext，2026-12-17 抓取）：
List of heads of government of Liechtenstein；Politics of Liechtenstein；List of rulers of Monaco；Politics of Monaco；List of heads of government of Andorra；San Marino Secretary of State for Foreign and Political Affairs；各任國外秘書 infobox；List of popes；Camerlengo of the Holy Roman Church；Prime Minister of Papua New Guinea；Prime Minister of Fiji；1987 Fijian coups d'état；2000 Fijian coup d'état；2006 Fijian coup d'état；Prime Minister of Solomon Islands；Prime Minister of Vanuatu；Module:Political party/A,C,D,F,G,L,M,N,O,P,R,S,U,V。`en` 用 action=raw 逐條確認（非轉址、非消歧義頁）。

方法：逐筆比對列表的就任／卸任日與人名連結。任期首尾相接、最後一任 end 為 null、每筆有 lean，已用程式確認。中文欄位掃過常見簡體字；zhwiki 另對 zh-tw 頁面標題。

## 修改（15 處）

| 國家 | 人名 | 欄位 | 原值→新值 | 依據 |
|---|---|---|---|---|
| 列支敦斯登 | 馬里奧·弗里克 | en | Mario Frick → Mario Frick (politician) | 「Mario Frick」是消歧義頁（另有同名足球員）；列表連結 [[Mario Frick (politician)]] |
| 聖馬利諾 | 斯托爾菲／穆拉羅尼 | end／start | 2008-12-04 → 2008-12-03 | 兩人 infobox 都寫 Stolfi 卸任、Mularoni 就任 3 December 2008 |
| 聖馬利諾 | 雷菲 | party、pcolor | 左翼聯合政府 #C50B11 → 無黨籍（刪 pcolor） | 「左翼聯合政府」不是政黨，Module 無此色；note 已寫黨籍無法從維基核實。聯合政府是左翼，lean l 保留 |
| 梵蒂岡 | 全體教宗與總務處長 | pcolor | #FFE000 → #FFD700 | Module:Political party/C `["Catholic Church footer"] color = "#FFD700"` |
| 索羅門群島 | 馬馬洛尼（1994–1997） | pcolor | #B0B0B0 →（刪） | Group for National Unity and Reconciliation 無條目、Module 無色；#B0B0B0 無出處 |
| 摩納哥 | — | zhwiki | 摩纳哥统治者列表 → 摩納哥統治者列表 | zh-tw 頁面標題 |
| 聖馬利諾 | — | zhwiki | 圣马力诺政治 → 聖馬利諾政治 | zh-tw 頁面標題 |
| 巴布亞紐幾內亞 | — | zhwiki | 巴布亚新几内亚总理 → 巴布亞新畿內亞總理大臣 | zh-tw 頁面標題（國名欄仍用台灣慣用「巴布亞紐幾內亞」） |
| 斐濟 | — | zhwiki | 斐济总理 → 斐濟總理 | zh-tw 頁面標題 |
| 索羅門群島 | — | zhwiki | 所罗门群岛总理 → 索羅門群島總理 | zh-tw 頁面標題 |
| 萬那杜 | — | zhwiki | 瓦努阿图总理 → 萬那杜總理 | zh-tw 頁面標題 |
| 斐濟 | 加尼勞（新增）、蘭布卡 | 任期 | 蘭布卡 1987-05-14–12-05 → 加尼勞 05-14–09-25，蘭布卡 09-25–12-05 | 1987 政變條目：五月政變後總督行使行政權並談成 Deuba Accord；9 月 25 日第二次政變後蘭布卡掌權，10 月 7 日自任臨時軍政府首腦。總理列表該段標 vacant |
| 斐濟 | 莫莫埃多努 → 馬拉 | 2000-05-27–05-29 | 工黨代理總理 → 馬拉（總統行使行政權） | 2000 政變條目：莫莫埃多努 5 月 27 日只任數分鐘；馬拉同日接管行政權，5 月 29 日交權給拜尼馬拉馬。總理列表也寫 Momoedonu 起迄同日 |
| 斐濟 | 馬拉（1987-12-05–1992-06-02） | lean | cr → null | 無黨籍臨時總理（列表標 nonpartisan）；看守、無法歸類 |
| 斐濟 | 恩加拉塞（2000-07-04–2001-03-14） | lean | r → null | 無黨籍、軍方任命的臨時政府；民選後的 SDL 任期 lean r 不動 |

## 職位取捨（未改繪製對象）

- **列支敦斯登畫首相，不畫親王。** Politics of Liechtenstein：半憲政君主制，行政權在內閣，首相是政府首腦；親王有否決、解散議會、任免政府等保留權（2003 年擴大），日常執政仍是首相。AGENT_BRIEF 點名畫君主的名單有摩納哥、梵蒂岡，沒有列支敦斯登。現任首相 Brigitte Haas（祖國聯盟，2025-04-10 起）與列表一致。
- **摩納哥畫親王。** Politics of Monaco：親王保留大部分統治權，國務大臣由親王任命。路易二世 1922-06-26–1949-05-09、雷尼爾三世至 2005-04-06、亞伯特二世現任；條目名是 “of Monaco”（“Prince of Monaco” 是轉址）。2005-03-31 起亞伯特已攝政，檔案 note 已寫，正式即位日用 04-06。
- **安道爾畫政府首腦（1982-01-08 起）；之前畫總委員會總理事長（Síndic General）。** 該職 1982 年才從總委員會拆出，更早的執政是總理事長。當選日有寫 1 月 4 日，就職日是 1 月 8 日，檔案用就職日。現任 Xavier Espot Zamora（2019-05-16 起）。
  - 2026-12-22 補 1945-09-02 起的總理事長（依 SPEC「第一任＝1945-09-02 在任者」），對照加泰隆尼亞文維基 Síndic general 的列表與各人條目：凱拉特 1937–1960-12-31（列表、條目都只寫 1937 年，檔案暫寫 1937-01-01，note 註明）、雷格·里博 1960-12-31–1966-12-31、埃斯庫德 1966-12-31–1972-12-31（列表只寫 1966 年 12 月、1972 年 12 月，日期取自他的條目）、雷格·里博 1972-12-31–1978-12-29、桑格拉 1978-12-29–1982-01-04。1982-01-04 之後的總理事長（塞爾克達）已經沒有行政權，所以桑格拉一格接到政府首腦就職的 1982-01-08，中間 4 天在 note 說明。只有雷格·里博有英文條目（Julià Reig Ribó），其他人沒有 `en`。
- **聖馬利諾畫外交與政治事務國務秘書，不改畫執政官。** 該頁寫明國無總理，此職常被視為實質政府首腦。執政官是六個月一任的國家元首，檔案沒有畫他們，故不改任期制、也不換職位。秘書名單與各人 infobox 的日界一致（見下）。現任 Luca Beccari（基督教民主黨，2020-01-08 起）。
- **梵蒂岡畫教宗；宗座出缺畫當任教廷總務處長（代理）。** 教宗日期與 List of popes 一致。總務處長：馬塞拉 1958–1970、維略 1970–1979、馬丁內斯·索馬洛 1993–2007、貝爾托內 2007–2014、法雷爾 2019 至今，對得上五次出缺。現任良十四世（2025-05-08 起，條目名 Pope Leo XIV）。
- **巴紐、斐濟、索羅門、萬那杜畫獨立後的總理。** 現任：馬拉佩（2019-05-30）、蘭布卡（2022-12-24）、瓦萊（2026-05-15）、納帕特（2025-02-11），與列表 incumbent 一致。
- **斐濟政變只在軍政府實際統治時畫軍人。** 2000-05-29–07-04 拜尼馬拉馬戒嚴、2006-12-05 起拜尼馬拉馬（塞尼拉加卡利 12-05–2007-01-04 為名義總理，正式總理自 1 月 5 日）保留。1987 年五月到九月總督仍掌行政權，已從蘭布卡任期拆出。

## 沒改但留意的地方

- 摩納哥親王 auth=false：AGENT_BRIEF 的君主範例寫 auth true；檔案 note 以民選國民議會、非專制為由寫 false（Politics of Monaco 稱 semi-constitutional monarchy，親王仍握大部分統治權）。爭議，未改。lean null 正確。
- 聖馬利諾秘書頁正文寫倫齊至 2020-01-07、貝卡里自 01-07 起；職位 infobox 與兩人條目 infobox 都是 01-08。檔案跟 infobox，未改。
- 賈科米尼、比吉、雷菲、卡薩利無英文條目（note 已寫）。比吉卸任日＝吉龍齊就任 1972-01-17，卡薩利兩端接莫里、斯托爾菲。賈科米尼 1945-04-11、比吉「正式就任 1957-10-23」只有年份級列表與 note，日界未在英文條目核到，未改。
- 賈科米尼（社會黨）lean l、後來斯托爾菲／貝拉爾迪同黨 lean cl：1945–1957 是與共產黨聯合的左翼政府；黨條目現寫社會民主。時期不同，未改。貝拉爾迪任期中途（2005）社會黨併入社會主義者與民主人士黨，無確切合併日，未拆筆。
- 巴紐歐尼爾卸任：列表寫 2019-05-29，馬拉佩 05-30 就任；檔案用 05-30 接續（差一天）。2010–2011 阿巴爾兩段代理與列表的 acting 列一致。2011-08-02 起畫歐尼爾，note 已寫憲政危機。
- 索羅門凱馬克薩：總理表的顯示文字誤作 People's Progressive Party，連結與他的條目都是 People's Alliance Party。檔案「人民聯盟黨」與 #F28317 正確。條目另寫 2001-12-19 宣誓，列表與 infobox 的就任日是 12-17，檔案跟列表。
- 索羅門索加瓦雷 2019：OUR 黨條目說他以無黨籍參選、選後才重啟該黨；總理列表整段標 OUR。檔案跟列表。OUR 意識形態是社會保守、基督教民族主義，lean r 保留。其餘索羅門政黨多無左右定位，lean null 保留。
- 利洛的黨：條目標題是 Party for Rural Advancement，infobox 名稱是 Party for Rural Development。中文「農村發展黨」對得上 infobox，色 #9fdacc 與 Module 的 Advancement 鍵相同。未改。
- 斐濟 2000-07-03 拜尼馬拉馬任命恩加拉塞，總理列表的就職日是 07-04。檔案用 07-04。
- 斐濟優先黨政治立場是中間（另有威權主義的描述），民選任期 lean c、auth false 未改。1987 年蘭布卡軍政府 lean r（斐濟族民族主義政變）保留。
- 瓦努阿庫黨條目是中間偏左到左翼，檔案 lean cl，未改成 l。人民進步黨、國家聯合黨、美拉尼西亞進步黨的條目是中間偏左，溫和黨聯盟與重新統一變革運動是中間偏右，與檔案一致。領袖黨無立場欄，lean null 保留。哈姆·利尼的條目名是 Ham Lin̄i（Ham Lini 轉址過來），檔案正確。
- 巴紐各黨 lean 全是 null。政黨個人化、列表沒有穩定左右定位，未硬加。
- 安道爾自由黨色 #019DC5 是 Module 的 Liberals of Andorra（歷史鍵）；2023 年新鍵是 #2E4166，福爾內、平塔特任期在改組前，不改。該黨立場中間偏右，lean cr 相符。
- 黨色其餘抽過 Module，與檔案 hex 一致（SVT 的 lightblue＝#ADD8E6，社會信用黨的 red＝#FF0000）。軍方任期省略 pcolor，允許。
