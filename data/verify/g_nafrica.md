# g_nafrica.json 查核紀錄

範圍：摩洛哥、阿爾及利亞、突尼西亞、利比亞、蘇丹、南蘇丹、茅利塔尼亞，共 60 筆任期。

依據（英文維基 wikitext，2026-12-17 抓取）：
List of rulers of Morocco；List of heads of state of Algeria；President of Tunisia；Prime Minister of Tunisia；Tahar Ben Ammar；List of heads of state of Libya；List of heads of government of Libya；Abdullah al-Theni；Fayez al-Sarraj；Abdul Hamid Dbeibeh；List of heads of state of Sudan；List of heads of government of Sudan；Abdel Fattah al-Burhan；List of heads of state of South Sudan；Salva Kiir；List of heads of state of Mauritania；Abdelmadjid Tebboune、Kais Saied、Mohamed Ould Ghazouani（現任者 infobox）；Module:Political party/A,C,D,E,M,N,P,R,S,U。

方法：逐筆比對列表的就任／卸任日與人名連結；53 個不重複的 `en` 用 API（action=query&redirects&pageprops）確認：全部是現存條目，無重新導向、無消歧義頁。中文欄位掃過常見簡體字，沒有發現。任期首尾相接、最後一任 end 為 null 已用程式確認。

## 修改（1 處）

| 國家 | 人名 | 欄位 | 原值→新值 | 依據 |
|---|---|---|---|---|
| 突尼西亞 | 本阿瑪爾 Tahar Ben Ammar | pcolor | （無）→ #7F1A03 | Tahar Ben Ammar infobox 黨籍 [[Destour]]；Module:Political party/D `["Destour"] color = "#7F1A03"` |

## 特別要求的查核項目

- **利比亞 Abdullah al-Theni**：條目確實是利比亞政治人物（infobox：26th Prime Minister of Libya，term_start 11 March 2014，前任 Ali Zeidan，代理至 2014-04-08）。舊名 "Abdullah al-Thani" 現在是 R from move 導向此頁；條目頂端另有 hatnote 指向同名卡達王室成員，檔案用的是正確的人。
- **利比亞現任總理**：Abdul Hamid Dbeibeh（民族團結政府 GNU，2021-03-15 起），List of heads of government of Libya 的 incumbent 仍是他，標明「Internationally recognized, based in Tripoli」；東部眾議院的國家穩定政府由 Osama Hammad 擔任（2023-05-16 起，接替 Fathi Bashagha）。檔案正確。
- **蘇丹 2025–2026**：List of heads of state of Sudan 的 incumbent 仍是 Abdel Fattah al-Burhan（過渡主權委員會主席，2021-11-11 重設；de facto 自 2019-04-12）；總理 Kamil Idris（2025-05-31 起）。快速支援部隊（達加洛）的平行政府已寫在 note。檔案正確。

## 沒改但留意的地方

- 利比亞 塞尼 卸任日 2016-03-30：政府首長列表寫他「Internationally recognized until 12 March 2016」，塞拉吉 GNA 總理 2016-04-05 起；但塞拉吉以「總統委員會主席」身分在 2016-03-30 就任（List of heads of state of Libya、他的 infobox 都是 30 March 2016），檔案 office 也寫主席兼總理，所以保留 03-30 接續。
- 利比亞 2012-08-08 之後改畫總理（基卜），而元首名義上是國民大會議長 Magariaf（2012-08-09 起）。依「實際掌權」原則取總理，可以接受。
- 利比亞 德貝巴 acting=true：維基稱 interim PM，保留。
- 蘇丹 2019-08-21～2021-10-25 有文人總理 Hamdok，檔案整段畫布爾漢（主權委員會主席、auth/mil true）。屬判斷取捨，未改。
- 蘇丹 尼邁里 1969–1972 實為軍政府，蘇丹社會主義聯盟 1972 才成立；巴希爾 1989–1998 時國民大會黨尚未成立（前期為救國革命指揮委員會）。黨籍寫後期黨名，未拆筆。
- 蘇丹 阿布德、哈提姆·哈利法 日期：政府首長列表寫阿布德 1958-11-18 起、哈利法 1965-06-02 止，檔案用政變日 11-17 及接續到馬哈古卜 06-10，差距小、為接續，保留。
- 阿爾及利亞 卡菲：列表就任日 1992-07-02，檔案用 06-29（布迪亞夫遇刺日）接續，note 已寫。
- 阿爾及利亞 本薩利赫：列表 2019-04-09 起；04-02～04-09 由憲法委員會（實為國會議長按程序）過渡，檔案以 04-02 接續、note 已寫 4 月 9 日。
- 茅利塔尼亞 塔亞 PRDS 色 #0198E2：列表連結到 Republican Party for Democracy and Renewal（Module/R 色 #0198E2），正確；Module/D 另有一個 "Democratic and Social Republican Party" #981C24，是不同條目，不要誤改。
- 茅利塔尼亞 阿布達拉希：當選時為無黨籍，ADIL 於 2007-08 成立；黨籍寫「無黨籍／國家民主發展公約」可接受。
- lean 判斷有爭議、未改：摩洛哥 哈桑二世 r、穆罕默德六世 cr（君主，可能也可給 null）；南蘇丹 基爾 cl（SPLM 名義上社民，實為軍閥式統治）；阿爾及利亞 沙德利 cl；茅利塔尼亞 加祖瓦尼 auth=false（Freedom House 部分自由）。
