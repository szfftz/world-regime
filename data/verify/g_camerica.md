# g_camerica.json 查核紀錄

範圍：瓜地馬拉、宏都拉斯、薩爾瓦多、尼加拉瓜、貝里斯、千里達及托巴哥，共 105 筆任期。總統制畫總統，貝里斯與千里達及托巴哥畫總理。1945-09-02 之後才獨立的，從獨立日開始。

依據（英文維基 wikitext，2026-12-17 抓取）：
President of Guatemala（「List of presidents of Guatemala」轉址至此）；List of presidents of Honduras；List of heads of state of El Salvador（「List of presidents of El Salvador」轉址至此）；List of heads of state of Nicaragua（「List of presidents of Nicaragua」轉址至 Co-presidents of Nicaragua，元首列表仍列至共同總統）；List of prime ministers of Belize；List of prime ministers of Trinidad and Tobago；José Napoleón Duarte（執政團主席任期 infobox）。黨色對 Module:Political party/A,C,D,F,G,I,L,N,P,R,S,U,V。

方法：逐筆比對列表的就任／卸任日與人名連結。檔案內全部不重複的 `en` 用 API（action=query&redirects&pageprops）確認：都是現存條目，沒有重新導向、沒有消歧義頁。`Lorenzo Guerrero Gutiérrez` 轉址到 `Lorenzo Guerrero`，檔案用的是目標頁。`Salvador Castaneda Castro` 條目名沒有 ñ，與檔案一致。中文欄位掃過常見簡體字，沒有發現。任期首尾相接、最後一任 end 為 null、每筆都有 lean，已用程式確認。

現任（2026-12-17）：瓜地馬拉貝爾納多·阿雷巴洛；宏都拉斯阿斯夫拉（2026-01-27 就任）；薩爾瓦多布格磊；尼加拉瓜奧蒂嘉（2025-02-18 起與穆里約同為共同總統，見下）；貝里斯布里塞紐（2025 年連任）；千里達及托巴哥碧塞沙（2025-05-01 就任）。

## 修改（5 處）

| 國家 | 人名 | 欄位 | 原值→新值 | 依據 |
|---|---|---|---|---|
| 瓜地馬拉 | 蒙松 Elfego Hernán Monzón Aguirre | party、pcolor | 軍方（無色）→ 民族解放運動、#002C77 | President of Guatemala 軍政府表：黨籍欄為 National Liberation Movement；Module:Political party/N `["National Liberation Movement (Guatemala)"] color = "#002C77"`。仍是軍政府主席，mil、auth、acting、lean fr 保留 |
| 瓜地馬拉 | 佩拉爾塔·阿蘇迪亞 Enrique Peralta Azurdia | party、pcolor | 軍方（無色）→ 制度民主黨、#FBEC5D | 同一列表黨籍欄為 Institutional Democratic Party（不是 Military）；Module:Political party/I `["Institutional Democratic Party"] color = "#FBEC5D"`。政變上台，mil、auth、lean fr 保留 |
| 瓜地馬拉 | 莫拉萊斯 Jimmy Morales | name | 摩拉斯→莫拉萊斯 | 中文維基條目「吉米·莫拉莱斯」，繁體作莫拉萊斯；摩拉斯少一個音節，也不是 Morales 的台灣慣譯 |
| 宏都拉斯 | 洛沃 Porfirio Lobo Sosa | name | 羅伯→洛沃 | 中文維基條目「波尔菲里奥·洛沃」。羅伯是 Robert，不是 Lobo |
| 尼加拉瓜 | 格雷羅 Lorenzo Guerrero | acting | true→false | List of heads of state of Nicaragua 只把前一天的蒙特內格羅標 acting；格雷羅是副總統接完任期（1966-08-04～1967-05-01），沒有 acting。note「副總統接任」保留 |

## 尼加拉瓜：實際掌權者

列表上的名義元首，和檔案畫的人，對得起來的段落沒有改：

- **1947-05-01～1950-05-07** 名義上是萊昂納多·阿圭略（1947-05-01～05-26，想自立後被國民警衛隊推翻）、拉卡約（代理至 08-15）、羅曼·伊·雷耶斯（至 1950-05-06）、蘇里塔（代理一天）。檔案整段仍畫蘇慕薩·加西亞（1937-01-01～1956-09-29），note 寫傀儡掛名、本人以國民警衛隊司令掌實權。阿圭略那 25 天不是順從的傀儡，但沒有保住權力；其後三人是掛名。依「畫實際掌權的人」保留，不把名義總統補進時間軸。
- **1963-05-01～1967-05-01** 檔案改畫名義總統希克、蒙特內格羅（代理一天）、格雷羅，note 寫蘇慕薩家族扶植。這段實權在路易斯·蘇慕薩與國民警衛隊司令安納斯塔西奧身上，和 1947–1950 的取法不一致。屬判斷，未改。
- **1972-05-01～1974-12-01** 列表是 Liberal-Conservative Junta；檔案整段畫安納斯塔西奧·蘇慕薩，note 寫三人執政團掛名、本人以國民警衛隊司令掌實權。保留。
- **1979-07-18～1985-01-10** 列表的職位是國家重建執政委員會，註明協調人是 Daniel Ortega。檔案畫奧蒂嘉，note 已寫執政委員會。保留。
- **2025-02-18 起** 列表改為共同總統：Daniel Ortega 與 Rosario Murillo 同時在任（List of presidents of Nicaragua 現在轉址到 Co-presidents of Nicaragua）。資料一格只能畫一個人，檔案繼續畫奧蒂嘉，note 已寫與穆里約並列共同總統。穆里約沒有另開一筆。

## 沒改但留意的地方

- 瓜地馬拉卡斯蒂略·阿瑪斯卸任：列表 1957-07-26（遇刺），下一任 07-27 就任；檔案用 07-27 接續，差一天。埃斯皮納列表寫到 1993-06-05，德萊昂 06-06 就任；檔案埃斯皮納收到 06-06。都在一天以內，保留。
- 瓜地馬拉伊迪戈拉斯：列表黨籍是 Military／REDENCION，檔案只寫民族民主和解黨，色 #FFE25A 與 Module:Political party/N 的 National Democratic Reconciliation Party 一致。阿本斯列表是革命行動黨／瓜地馬拉革命黨，檔案只寫革命行動黨（當選時的黨），色 #4682b4 與 Revolutionary Action Party 一致。阿爾蘇、柏傑、裴瑞茲列表都寫了兩個黨，檔案取主要的那個，顏色分別對上 National Advancement Party #FFFC33、Grand National Alliance (Guatemala) #0047AB、Patriotic Party #FF8000。
- 瓜地馬拉前進黨色 #34478E：Module:Political party/V `["Vamos (Guatemala)"]`。種子運動 #00CCC9 是 Movimiento Semilla（Semilla 轉址過去）。共和陣線 #0F4D92 是 Guatemalan Republican Front 轉址到的 Institutional Republican Party。
- 薩爾瓦多 1979-10-15～1982-05-02：元首列表整段畫革命政府委員會。檔案 1980-12-13 起改畫杜阿爾特（執政團主席）。他的條目 infobox：3rd President of the Revolutionary Government Junta，1980-12-13～1982-05-02；正文另有一句寫 12 月 22 日才成為元首。取 infobox，與檔案相同，未改。
- 薩爾瓦多布格磊：列表在 2023-12-01～2024-06-01 另列代理總統 Claudia Rodríguez de Guevara。檔案 note 已寫請假競選、由羅德里格斯代理，沒有把這一筆拆開。2019 年以 GANA 名義當選，黨籍欄寫新思想黨，note 已說明。2021-05-01 起把 auth 改成 true，是同一人、同黨的分段，屬判斷。
- 薩爾瓦多 1961 年文武執政團 lean 為 r，同檔其他軍政府委員會是 null。note 寫反共政變，未改。
- 薩爾瓦多卡斯塔涅達黨色 #FFD700：Unification Social Democratic Party 條目不存在，Module 也沒有這一黨；元首列表那一列手寫 #DAA520。兩者都是金色近似，未改。
- 宏都拉斯日期與列表一致，含 2025 年大選、阿斯夫拉 2026-01-27 就任。國民黨色 #007DBC、自由黨 #CE2029、自由與重建黨 #8B0000 與 Module 一致。國民黨是 National Party of Honduras 的簡稱，不是中國國民黨。
- 宏都拉斯洛佩斯·阿雷利亞諾第一段 lean r、第二段 null。同一軍人，未改。自由黨文人總統有的標 c、有的標 cl，未改。
- 千里達及托巴哥威廉斯病逝 1981-03-29，列表寫錢伯斯 03-30 宣誓；檔案用 03-29 接續，差一天，note 已寫任內病逝。其餘總理日期與列表一致，含楊恩 2025-03-17～05-01、碧塞沙 2025-05-01 起。
- 貝里斯普萊斯：總理列表的貝里斯總理段從 1981-09-12（總理職銜改名）起算，獨立日是 09-21。檔案從獨立日開始，符合「殖民地時期不畫」。其後日期與列表一致，布里塞紐列有 2025 年選舉且仍在任。
- 中文名與簡體維基條目不同、但屬台灣慣譯，未改：荷西（不是何塞）、蘇慕薩（不是索摩查）、奧蒂嘉、查莫洛、布格磊、葉南德茲、秀瑪拉·卡斯楚、賽拉亞、洛佩斯（不是羅培茲）、裴瑞茲、賈麥岱、碧塞沙。馬杜洛：中文維基作馬杜羅；馬杜洛是台灣對 Maduro 的慣譯，保留。柏傑、柯隆與維基的貝爾赫、科洛姆不同，台灣媒體有這兩種簡稱，未改。
- lean／auth 有爭議、未改：瓜地馬拉軍政府時期文人門德斯 auth=true；布格磊 2021 起 auth=true、lean r；宏都拉斯葉南德茲第二任 auth=true；尼加拉瓜奧蒂嘉 lean l（不是 fl）加 auth；查莫洛 cr。
