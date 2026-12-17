# g_safrica.json 查核紀錄

範圍：尚比亞、辛巴威、馬拉威、莫三比克、馬達加斯加、賴索托、史瓦帝尼、葛摩、塞席爾，共 95 筆任期。

依據（英文維基 wikitext，2026-12-17 抓取）：
President of Zambia；President of Zimbabwe、Prime Minister of Zimbabwe；List of heads of state of Malawi、Prime Minister of Malawi；List of presidents of Mozambique；List of presidents of Madagascar；List of prime ministers of Lesotho；List of monarchs of Eswatini、King of Eswatini、Eswatini、History of Eswatini、Sobhuza II；List of heads of state of the Comoros；List of presidents of Seychelles；Politics of Zambia、Kenneth Kaunda；2026 Zambian general election；Daniel Chapo、Michael Randrianirina、Patrick Herminie、Hakainde Hichilema、Sam Matekane、Azali Assoumani、Emmerson Mnangagwa、Mswati III；1994 Lesotho coup d'état；Module:Political party/A,B,C,D,F,H,J,L,M,N,P,R,S,T,U,Y,Z。

方法：parse API 連續回 HTTP 429（同一 IP 上還有其他查核在打），改以同一頁的 `action=raw` 取 wikitext。70 個不重複的 `en` 用 raw 檢查開頭是否為 `#REDIRECT`：全部是現存人物條目，沒有重新導向。Robert Mugabe、Ahmed Abdallah、James Michel 頁首有消歧義 hatnote，本身不是消歧義頁。中文欄位掃過常見簡體字，沒有發現（「王太后」的「后」是本字）。任期首尾相接、最後一任 end 為 null、每一任有 lean，已用程式確認。中文維基 langlinks 的 query API 仍是 429，人名沒有逐條對到 zh-tw。

現任（列表與 infobox，截至抓取時）：希奇萊馬（2026 年 8 月連任）、姆南加古瓦、彼得·穆塔里卡（2025-10-04 起）、查波、蘭德里亞尼里納、馬泰凱恩、恩史瓦帝三世、阿札利（2024 年連任）、赫米尼（2025-10-26 起）。

## 修改（21 處）

| 國家 | 人名 | 欄位 | 原值→新值 | 依據 |
|---|---|---|---|---|
| 尚比亞 | 卡翁達（兩段分界） | start／end | 1972-12-13 → 1972-12-08 | Politics of Zambia 開篇：一黨制自 8 December 1972 起。同頁另寫憲法於 25 August 1973 公布。原日期兩頁都沒有 |
| 尚比亞 | 卡翁達（第二段） | note | 「1972年起…」→「1972年12月8日起一黨制（第二共和）；1973年8月25日新憲法施行」 | 同上 |
| 尚比亞 | 奇魯巴、姆瓦納瓦薩、魯皮亞·班達 | lean | cr → cl | Movement for Multi-Party Democracy：social democracy，Centre to centre-left |
| 尚比亞 | 希奇萊馬 | lean | c → cr | United Party for National Development：Centre-right |
| 馬拉威 | 賓古·瓦·穆塔里卡（DPP 段）、彼得·穆塔里卡（兩段） | lean | cr → null | Democratic Progressive Party (Malawi) 的 political_position 是 Big tent，沒有左右位置 |
| 辛巴威 | 穆加比（1980–1987 總理） | party | 辛巴威非洲民族聯盟－愛國陣線 → 辛巴威非洲民族聯盟 | 總理列表 alt_party 為 Zimbabwe African National Union；ZANU–PF 條目寫 1987 年與 ZAPU 合併後才用今名。兩邊模組色都是 #008000，色未改 |
| 馬達加斯加 | 拉齊拉卡（1992-01-12～1993-03-27） | acting | true → false | 總統列表此段沒有 acting 底色，他是在任總統直到扎菲就職 |
| 葛摩 | 賈法爾、蘇瓦利赫 | pcolor | #B3CCE6 → #FFFFFF | Module:Political party/D `Democratic Rally of the Comorian People` = #FFFFFF（條目稱白票黨） |
| 葛摩 | 阿圖馬尼 | party | 軍方 → 無黨籍 | 元首列表黨籍 Independent。mil／auth 仍為 true：他是政變後政治軍事指導委員會主席 |
| 葛摩 | 塔基（1995-10-02 代理） | pcolor | #7A9187 → （刪除） | Module/N `National Union for Democracy in the Comoros` 的 color 是空字串，黨條目沒有 infobox 色 |
| 葛摩 | 卡比、卓哈爾（1996 復位）、塔基（總統） | pcolor | #00A652 → （刪除） | Module/R `Rally for Democracy and Renewal` 的 color 是空字串，黨條目沒有色 |
| 葛摩 | 馬迪 | pcolor | #CC3354 → （刪除） | 模組沒有 `Republican Party (Comoros)`，也沒有這個條目 |
| 葛摩 | 孔博 | office | （空）→ 過渡軍事委員會協調官 | infobox 職銜 Coordinator of the Transitional Military Committee，不是總統 |

## 沒改但留意的地方

- 史瓦帝尼君主列表把索布札二世的獨立後在位寫成 2 September 1968；國家條目、History of Eswatini、Sobhuza II 都寫獨立日 6 September 1968。檔案 1968-09-06 是對的。1968–1973 年有西敏式憲法與首相，1973-04-12 國王廢憲後才是絕對君主；依指定仍整段畫國王、auth true，未拆。索布札二世、恩史瓦帝三世 lean 為 r，屬傳統君主有沒有左右之分，未改。攝政澤莉薇、恩通比的區間與列表一致；另有 Prince Sozisa Dlamini 為 Authorized Person（1982-08-21～1985-11-01），列表不把他算國王，未加。
- 賴索托萊漢亞：列表 24 January 1986 就任，檔案用政變日 1986-01-20，note 已寫 24 日正式掌權。塔巴尼卸任：列表左欄 19 May 2020、任職計算用 20 May，馬約羅 20 May 就任；檔案卸任日 2020-05-20，note 寫 19 日辭職。都是有註記的接續，保留。波福洛 office「臨時委員會主席」與 1994 政變條目（provisional council chairperson，實際首相）相符。民主大會成立日：黨條目只寫 2012 年，引用新聞是 2 月 21 日，檔案用 2012-02-28；列表只寫 LCD until 2011。沒有更準的轉黨日，未改。
- 馬達加斯加安德里亞馬哈佐：列表 12 February 1975，檔案 02-11 接續拉齊曼德拉瓦遇刺日，note 已寫。蘭德里亞尼里納：列表與 infobox 宣誓日 17 October 2025，憲法法院 14 日已要他履行總統職務；檔案起日 10-14，note 寫 17 日宣誓。拉馬羅松（Hyppolite Ramaroson）2009-03-17 只當了數小時軍事指揮部首長，與拉喬利納同一天交接，未加。拉喬利納的青年決心黨條目是社會民主、中間偏左，檔案三段都是 lean null；他個人色彩很重，未改。
- 葛摩卓哈爾代理：列表 27 November 1989，檔案 11-26 接阿布達拉遇害日，note 已寫。1978-05-23～10-03 阿布達拉與穆罕默德·艾哈邁德共同主席、1995-10-02～10-05 塔基與凱末爾共同代理，note 已寫，未拆成兩人。阿布達拉的葛摩民主聯盟條目意識形態是 Conservatism，檔案 lean null，未改。復興大會條目是中間偏左，阿札利各段 lean null，未改。猴麵包樹運動模組沒有顏色，檔案省略 pcolor，正確。
- 辛巴威 2017-11-21～11-24 姆福科：列表有這三天代理，但正文說他當時不在國內、法律地位不清楚。檔案 note 已寫，保留。姆南加古瓦與穆加比同黨，穆加比 lean 為 l、姆南加古瓦為 null；黨條目現列民族主義／泛非／民粹，沒有 political_position，未改。
- 莫三比克解放陣線：1977–1989 極左、馬列，檔案馬謝爾與希薩諾到 1990-12-01 用 fl，相符。1989 年黨代會改民主社會主義、1990 年憲法放棄一黨；檔案 1990 之後 lean 為 cl。民主社會主義在規格裡較接近 l，但 1990 年代實際走向市場化，未改。查波 2025-01-15 就職後仍是現任，爭議選舉寫在 note。政治局集體代理的 en 不是重新導向。
- 塞席爾民主黨條目是 Right-wing／保守，曼卡姆 lean 為 cr（規格裡主流保守也可以是 cr），未改。1993-07-23 是多黨選舉最後一天，不是另一次就職；勒內本來就在任，檔案用這天把一黨與多黨切開，note 已寫。
- 馬拉威賓古病逝 2012-04-05、喬伊斯·班達 04-07 宣誓，檔案把空檔接到 04-07，note 已寫。賓古改屬民主進步黨，黨條目與任職計算用 2005-02-01，保留。海斯廷斯·班達 lean 為 r、查克維拉為 cr：大會黨現在標中間偏右、另有右翼派系，可以並存。
- 尚比亞 1990-12-04 恢復多黨，卡翁達仍做到 1991-11-02 選舉敗選；檔案後段整段 auth true，未在 12 月 4 日再拆。班達 2008 年先代理再當選，檔案合成一筆、acting false，note 已寫。
- 黨色與模組一致、未改的：UNIP #177618、MMD #0064FF、愛國陣線（尚）#3064B0、UPND #D23438、ZANU／ZANU–PF #008000、MCP #d92326、UDF #F8DA00、DPP #007EC8、人民黨（馬拉威）#FF6400、FRELIMO #e61923、社會民主黨（馬達）#FF0126、革命先鋒 #BB0102、TIM #0441C0、TGV #FFA500、以工作評判黨模組值是 `green`（等於 #008000）、巴蘇托國民黨 #0201F5、巴蘇托蘭大會黨模組值是 `red`（等於 #FF0000）、LCD #78a22c、民主大會 #B70002、全巴蘇托大會 #F5D42D、繁榮革命黨 #411143、葛摩民主聯盟 #008000、進步聯盟 #77BC11、復興大會 #18489C、塞席爾民主黨 #000099、聯合塞席爾 #ba2833、塞席爾國家黨 #059649。馬達加斯加新力量黨 #204D7B、全國民主發展聯盟 #90EE90 是列表圖例寫死的色，不是模組，與檔案相同。
