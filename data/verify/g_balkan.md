# g_balkan.json 查核紀錄

範圍：白俄羅斯、摩爾多瓦、塞爾維亞、波士尼亞與赫塞哥維納、北馬其頓、阿爾巴尼亞、科索沃、蒙特內哥羅，共 127 筆任期。現任以 2026-12-17 英文維基為準。

依據（英文維基 wikitext，2026-12-17 抓取）：
List of political office-holders in Belarus（List of national leaders of Belarus 重新導向）；President of Belarus；President of Moldova；Leader of the League of Communists of Yugoslavia；List of presidents of Serbia；Prime Minister of Serbia；President of Serbia and Montenegro；Chairman of the Presidency of Bosnia and Herzegovina；Presidency of Bosnia and Herzegovina；Prime Minister of North Macedonia；Party of Labour of Albania；List of heads of state of Albania；Prime Minister of Albania；Prime Minister of Kosovo；Prime Minister of Montenegro；Module:Political party/A,C,D,E,I,L,P,S,U,V。

方法：逐筆比對列表的就任／卸任日與人名連結。87 個不重複的 `en` 用 API（action=query&redirects）確認：全部是現存條目，無重新導向、無消歧義頁。`Vyacheslav Nikolayevich Kuznetsov` 重新導向到檔案所用的 `Vyacheslav Kuznetsov (politician)`，是同一位白俄羅斯代理主席。中文欄位掃過常見簡體字，沒有發現。任期首尾相接、最後一任 end 為 null、每筆有 lean，已用程式確認。

## 修改（6 處）

| 國家 | 人名 | 欄位 | 原值→新值 | 依據 |
|---|---|---|---|---|
| 塞爾維亞 | 茨韋特科維奇 Mirko Cvetković | party | 民主黨→無黨籍（民主黨支持） | Prime Minister of Serbia：Independent（DS-affiliated）；pcolor 仍用民主黨色 #FFF500 |
| 塞爾維亞 | 喬維奇 Nebojša Čović | party | 民主選擇→民主替代 | 同一列表黨籍為 Democratic Alternative (Serbia)；Module/D 色 #FA8383 與檔案 pcolor 相符。alternativa 是「替代」，不是「選擇」 |
| 北馬其頓 | 扎埃夫 Zoran Zaev（兩任） | name | 柴耶夫→扎埃夫 | 中文維基條目（zh-tw）「佐蘭·扎埃夫」。柴讀音不是 Za |
| 北馬其頓 | 扎費里 Talat Xhaferi | name | 札費里→扎費里 | 中文維基（zh-tw）「塔拉特·扎費里」 |
| 蒙特內哥羅 | 斯帕伊奇 Milojko Spajić | party | 歐洲就是現在！→歐洲現在運動 | 中文維基（zh-tw）「歐洲現在運動」；英文條目 Europe Now! |

## 現任（2026-12-17）

- 白俄羅斯：Alexander Lukashenko（1994-07-20 起，2025 年選舉後仍在任）。
- 摩爾多瓦：總統 Maia Sandu（2020-12-24 起，2024 連任）。
- 塞爾維亞：總理 Đuro Macut 看守至本次抓取仍為現任（2025-04-16 就任，2026-09-07 起看守）。武契奇 2026-09-27 辭總統。新總理在列表裡仍是註解掉的預期人選，尚未就任。
- 波赫：主席團輪值主席 Željka Cvijanović（2026-11-16 起）。同日就任的三位成員是 Bećirović、Cvijanović、Darijana Filipović（HDZ BiH）。
- 北馬其頓：Hristijan Mickoski（2024-06-23 起）。
- 阿爾巴尼亞：Edi Rama（2013-09-11 起）。
- 科索沃：Albin Kurti（2021-03-22 起；列表選舉欄含 2025-12 與 2026 年大選後續任）。
- 蒙特內哥羅：Milojko Spajić（2023-10-31 起）。

## 沒改但留意的地方

- 塞爾維亞 1945–1989 畫的是南斯拉夫共產主義者聯盟領導人（狄托至舒瓦爾），不是塞爾維亞共和國的元首。克羅埃西亞、斯洛維尼亞、蒙特內哥羅都從各自獨立日起算。這是檔案以「實際領導人」上溯聯邦的取捨，日期與 Leader of the League of Communists of Yugoslavia 一致，未刪。舒瓦爾列表任期至 1989-05-17，檔案 1989-05-08 改畫米洛塞維奇（塞爾維亞主席團主席就任日），note 已寫。其後黨主席潘切夫斯基（1989-05-17 起）未列入。
- 塞爾維亞 2000-10-07～2001-01-25 畫南聯盟總統科什圖尼察，跳過總理馬爾亞諾維奇與過渡總理米尼奇。2017-05-31～2026-09-27 畫總統武契奇，跳過總理布爾納比奇、武切維奇與馬楚特的正式任期。note 把權力放在武契奇本人。武契奇辭職後改畫看守總理馬楚特；正式代理總統是國民議會議長：布爾納比奇 2026-09-27～11-17，空窗後亞歷山大·丘皮奇（學生名單、無黨籍）2026-11-19 起。新政府尚未組成。馬楚特 auth=false、lean=r 是判斷，未改。
- 茨韋特科維奇 lean 仍為 cl。他是無黨籍技術官僚、民主黨支持；SPEC 對技術官僚可給 null，但執政聯盟是中間偏左，未改。
- 摩爾多瓦是議會共和，總統職權大致禮儀性；維基註腳寫桑杜任內實務上往半總統制靠。檔案整段畫總統。列表上的總理序列終於 Vasile Tofan。沃羅寧時期總統兼黨魁、實際掌權，可以成立；2009–2016 代理總統與蒂莫夫蒂則多半不是行政首腦。屬取捨，未改成總理。
- 波赫檔案畫主席團輪值主席，不畫部長會議主席。憲法上集體元首與政府並立，輪值主席本人權力很弱。46 筆與 Chairman of the Presidency 列表一致（伊澤特貝戈維奇 1992-03-03～1998-10-13 把 1996-10-05 前後兩段合成一筆，同一人、同黨、日期相接）。未整國改畫總理。
- 阿爾巴尼亞 1992-04-09～1997-07-24 行政首腦是總理梅克西，檔案畫總統貝里沙（民主黨實際主導）。貝里沙列表卸任 1997-07-24，檔案接到納諾總理就任日 07-25；note 已寫 07-24 辭職。中間一天的代理總統斯坎德爾·吉努希未單列。1997-03-13～07-25 民族和解總理是菲諾。梅塔列表卸任 2002-01-29，馬伊科 02-07 就任；檔案把梅塔延到 02-07，note 寫看守，為接續而保留。阿利雅總統任期（1991-04-30～1992-04-03）元首列表黨籍欄整段仍是勞動黨，時間軸 1991-06-13 起改社會黨色；檔案整段寫社會黨，note 已說明 6 月改組。
- 白俄羅斯舒什克維奇 lean=c：無黨籍、偏自由派，也可能給 null。格里布列表標 acting，條目正文把他寫成選出的最高蘇維埃主席，不是兩天代理的庫茲涅佐夫。檔案 acting=true 跟列表旗標一致，未改。盧卡申柯：中文維基繁體作盧卡申科，台灣媒體也有盧卡申柯，未改。
- 北馬其頓社會民主聯盟色：Module 同時有 Social Democratic Union of Macedonia #063A73，與 (2020) #BF1E24。檔案 2020 年起改用新色，與模組的兩筆對得上，未統一成舊色。科拉奇的社會民主聯盟（塞爾維亞）在 Module 沒有條目；總理列表用 Orangered，即檔案的 #FF4500。
- 北馬其頓迪米特里耶夫、斯帕索夫斯基、扎費里：列表沒有 acting 旗標，但是選前過渡／看守內閣。檔案 acting=true，與 SPEC 的看守、臨時相符，未改。
- 迪米特里耶夫中文維基作迪米特里埃夫，檔案迪米特里耶夫。科索沃塔奇，中文維基作薩奇；台灣報導常用塔奇。VMRO-DPMNE 保留拉丁簡稱（全名是馬其頓內部革命組織—馬其頓民族統一民主黨）。都未改。
- lean 判斷有爭議、未改：米洛塞維奇／達契奇 l（社會黨兼民族主義）；武契奇 2014–2017 auth=false、2017 起 auth=true；多東 l（經濟左、社會保守）；桑杜與金普 cr；自決運動 cl（常被放到 l）；獨立社會民主黨人聯盟整段 r（黨名是社會民主，多迪克路線是塞族民族主義）；久卡諾維奇一系 cl 且 auth=false（長期一黨優勢）；克里沃卡皮奇無黨籍但 lean=r（親塞族保守聯盟）。
