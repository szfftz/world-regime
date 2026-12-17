# g_mideast.json 查核紀錄

範圍：伊拉克、敘利亞、約旦、黎巴嫩、沙烏地阿拉伯、葉門、阿曼、阿聯、科威特、卡達、巴林，共 163 筆任期（約旦 66 筆首相）。
依據：英文維基 List of prime ministers of Iraq、List of presidents of Iraq、List of presidents of Syria、List of prime ministers of Jordan、List of presidents of Lebanon、List of heads of state of Yemen、King of Saudi Arabia、List of kings of Jordan、List of rulers of Oman、President of the United Arab Emirates、Emir of Kuwait、Emir of Qatar、King of Bahrain；黨色依 Module:Political party/<字母>；"en" 用 API 逐條查（是否存在、轉址、消歧義）。

注意：查核途中（07:22 左右）這個檔案被別人改過：約旦從「國王」改成「首相」（66 筆）、zhwiki 改成繁體、庫瓦特利起始改 1946-04-17、阿拉威黨色改 #00009F、沙拉 2025 年起 acting 取消、夏蒙黨籍改「憲政集團／國家自由黨」。下面以改過之後的版本為準，約旦首相也一併查了。

## 總體結果
- 人選、順序、就任／卸任日：與英文維基相符（差一天、note 有交代的保留，見下）。
- 2025–2026 新資料都確認：
  - 伊拉克：蘇達尼 2022-10-27 到 2026-05-14；Ali al-Zaidi 2026-05-14 就任至今，無黨籍（協調框架）。條目 "Ali al-Zaidi" 存在。
  - 敘利亞：Ahmed al-Sharaa 2024-12-08 起實際領導人，2025-01-29 由敘利亞總指揮部任命為總統，至今在任，無黨籍。
  - 黎巴嫩：約瑟夫·奧恩 2025-01-09 就任，至今在任。
  - 約旦：首相 Jafar Hassan 2024-09-15 至今；葉門：阿里米（總統領導委員會主席）2022-04-07 至今。
  - 其他君主（沙爾曼、海賽姆、MBZ、米沙勒、塔米姆、哈邁德）都還在位。
- "en"：全部 94＋約旦 39 個條目名都存在，沒有轉址、沒有消歧義頁。
- 中文名：沒有簡體字；zhwiki 欄位已是繁體。
- 改完確認可以 parse、每國任期首尾相接、最後一任 end 為 null。

## 修改
| 國家 | 人物 | 欄位 | 原值 → 新值 | 依據 |
|---|---|---|---|---|
| 敘利亞 | 納瑟（阿聯合共和國 1958–61） | pcolor | #F0001C → #DC143C | List of presidents of Syria 寫黨籍 National Union (United Arab Republic)；Module:Political party/N 該黨 #DC143C（#F0001C 是埃及 National Union (Egypt)） |
| 敘利亞 | 庫茲巴里（1954 代理） | party / pcolor | 無黨籍 → 阿拉伯解放運動，加 #CD7F32 | List of presidents of Syria：1954 年代理時黨籍 Arab Liberation Movement；Module:Political party/A |
| 敘利亞 | 盧艾·阿塔西（1963） | party / pcolor | 軍方／阿拉伯復興社會黨 #017B48 → 軍方（去掉黨色） | List of presidents of Syria 寫 Independent；他是納瑟派軍官，不是復興黨員 |
| 科威特 | 7 任埃米爾 | term.office | 埃米爾 → ""（跟國家 office 相同，不必重寫） | SPEC：只有跟國家 office 不同才寫 |
| 阿曼 | 3 任蘇丹 | term.office | 蘇丹 → "" | 同上 |

## 沒改，但有疑問／取捨
- **伊拉克 1945–1958（王國時期）畫攝政阿卜杜勒-伊拉／費瑟二世**：伊拉克王國是君主立憲（1925 年憲法、有議會與首相，如努里·賽義德），按 AGENT_BRIEF 第 11 條「君主立憲：畫總理」應該畫首相；而且約旦已經改成畫首相，兩國標準不一。攝政確實握有很大實權，屬判斷問題，沒改。若要改，List of prime ministers of Iraq 有 1944-06-03（Hamdi al-Pachachi）到 1958-07-14 的完整首相名單。
- 約旦：君主立憲畫首相，但實權在國王（胡笙、阿布杜拉二世），首相皆由國王任免；檔案除納布西外都 auth true，合理。穆罕默德·達烏德（Mohammad Al-Abbasi）mil true：黑九月期間國王任命的軍政府，不是政變，保留。
- 約旦納布西：列表寫 1957-04-13 卸任、哈利迪 04-15 就任，檔案用 04-15 銜接，note 有寫。
- 伊拉克阿拉威黨色 #00009F：Module:Political party 沒有 Iraqi National Accord，這是 List of prime ministers of Iraq 表格用的色。
- 伊拉克加納：ORHA 主任 2003-04-21 才抵任，檔案從 04-09（巴格達陷落）起，note 有寫，保留。
- 伊拉克阿卜杜勒·薩拉姆·阿里夫 1963-02 到 11 月實權其實在復興黨（貝克爾任總理），保留以總統為準。
- 敘利亞賈迪德 1966–70、哈菲茲·阿薩德 1970-11-13 起（1971-03-12 才任總統）：以實際掌權者為準，與列表 note 一致，保留。
- 敘利亞沙拉 2025 年起 lean null：沙姆解放組織是伊斯蘭主義團體，可考慮 "r"；轉型期路線未定，保留 null。
- 敘利亞庫瓦特利第一任黨色用民族黨 #00529F：1946–47 年時仍屬民族集團（Module 顏色 #808080），民族黨 1947 年才成立，影響很小，保留。
- 葉門薩拉勒：列表寫 1962-09-27 就任，檔案用 09-26（革命當天，接巴德爾被推翻），差一天，保留。
- 葉門 1948 年瓦濟里政變：Abdullah al-Wazir 曾自立為伊瑪目約一個月（1948-02-17 到 03-13），列表直接由艾哈邁德接續，檔案同列表，保留。
- 葉門南部（南葉門 1967–1990，葉門社會黨）沒畫，只在 note 交代；胡塞派最高政治委員會在 note 交代。
- 巴林：King of Bahrain 寫埃米爾國 1971-08-16 起，檔案用 08-15（獨立宣言日），差一天，保留。
- 沙烏地國王 lean "r"，其他海灣君主（阿曼、阿聯、科威特、卡達、巴林、約旦）都 null：沙烏地以瓦哈比保守路線給 r 尚可（類比伊朗神權給 r），但標準不完全一致，保留。
- 黎巴嫩：總統制（實權有限、教派分權），以總統為主、懸缺期畫代行的總理，保留；米歇爾·奧恩（自由愛國運動）cr、法蘭吉亞 null，有爭議但不明顯錯誤，保留。
- 中文譯名：薩雷（台灣媒體多作「沙雷」）、穆罕默德·本·扎耶德（中央社作「札耶德」），屬譯名細節，沒改。

## 主控補記（07:40）
約旦被另一個程式改成 66 位首相；已改回國王（約旦國王握有實權，首相由國王任免，見 AGENT_BRIEF 規則 11）。首相版備份在 scratchpad/g_mideast.jordanPM.bak.json。

## 2026-12-17 現任覆核
- 約旦阿布杜拉二世：`en`「Abdullah II of Jordan」是轉址 → 改成條目名「Abdullah II」。就任日 1999-02-07 與 King 條目一致。現任總理仍是賈法爾·哈桑（2024 起），檔案畫國王，note 已寫。
- `zhwiki` 仍是「約旦首相」，資料頁英文出處會連到首相列表。職位畫的是國王，這個欄位和出處沒改。
