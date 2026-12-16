# weurope.json 查核紀錄（2026-12-17）

範圍：英國、愛爾蘭、法國、德國、荷蘭、比利時、瑞士、奧地利、義大利、西班牙，共 10 國、約 280 筆任期。

## 方法
- 日期、人選、順序：逐國比對英文維基列表 — List of prime ministers of the United Kingdom、Prime Minister of the United Kingdom、Taoiseach、List of presidents of France、List of prime ministers of France、List of chancellors of Germany、List of prime ministers of the Netherlands、List of prime ministers of Belgium、List of presidents of the Swiss Confederation、List of chancellors of Austria、List of prime ministers of Italy、List of prime ministers of Spain；有出入的再查個人條目（Gaston Eyskens、Mark Eyskens、Paul Vanden Boeynants、Wilfried Martens、Rob Jetten、Dick Schoof、Bart De Wever、Christian Stocker）。
- "en"：230 個條目名全部用 MediaWiki query API 查過，每一個都存在、不是重新導向、也不是消歧義頁。
- 中文名：找不到簡體字。
- pcolor：本檔沒有填，未查。

## 2025 年後的變動（都已確認）
- 英國：施凱爾 2024-07-05 → 2026-07-20；伯納姆（Andy Burnham，工黨）2026-07-20 起在任。依據 List of PMs of the UK、Prime Minister of the United Kingdom（incumbent = Andy Burnham，since 20 July 2026）。
- 荷蘭：斯霍夫 2024-07-02 → 2026-02-23；葉滕（Rob Jetten，D66）2026-02-23 起在任。依據 Netherlands 列表的時間軸、Schoof／Jetten 條目。
- 比利時：德威弗 2025-02-03 起在任，正確。
- 奧地利：沙倫貝格代理 2025-01-10 → 2025-03-03；施托克 2025-03-03 起在任，正確。
- 法國：馬克宏仍在任，正確。
- 德國：梅爾茨 2025-05-06 起；愛爾蘭：馬丁 2025-01-23 起；瑞士：2026 年聯邦主席帕姆蘭；以上都正確。

## 修改
1. 西班牙：佛朗哥的任期 end 1973-06-09 → 1975-11-20。刪掉 3 筆：卡雷羅·布蘭科（1973-06-09～12-20）、費南德斯-米蘭達代理（1973-12-20～12-31）、阿里亞斯·納瓦羅第一段（1973-12-31～1975-12-05，fr）。阿里亞斯·納瓦羅第二段 start 1975-12-05 → 1975-11-20。佛朗哥的 office 改成「國家元首（1973 年前兼首相）」，note 補上 1973 年後首相由別人出任。
   理由：SPEC 規定獨裁／軍政府畫「實際掌權的人」。1973 年佛朗哥只是交出首相職位，一直到 1975-11-20 逝世都還是國家元首和實際掌權者（List of prime ministers of Spain、Francisco Franco）。原本以 1975-12-05 為界也不對，佛朗哥 11-20 就死了。
2. lean 改成 null（依新規則：無黨籍看守／技術官僚，或沒有左右立場）：
   - 奧地利 比爾萊因 Brigitte Bierlein：c → null（無黨籍看守內閣）
   - 義大利 錢皮 Carlo Azeglio Ciampi：c → null（技術官僚政府）
   - 義大利 迪尼 Lamberto Dini：c → null（技術官僚政府）
   - 義大利 蒙蒂 Mario Monti：c → null（技術官僚政府）
   - 義大利 德拉吉 Mario Draghi：c → null（大聯合技術官僚政府）
   - 義大利 孔蒂 Giuseppe Conte：c → null（無黨籍，五星運動自稱不分左右；第一任與聯盟黨、第二任與民主黨組閣。有爭議，可以再討論）

## 有疑問、沒改
- 比利時 1968、1981 的交接日：List of prime ministers of Belgium 的表格寫范登博伊南茨卸任 17 July 1968、馬滕斯卸任／馬克·艾斯肯斯就任 31 March 1981；同一頁的時間軸和個人條目（Gaston Eyskens：17 June 1968；Mark Eyskens：6 April 1981）跟檔案相同（1968-06-17、1981-04-06）。表格應該是錯的，保留原值。
- 比利時 范登博伊南茨第二任：個人條目卸任日寫 3 March 1979，列表寫 1979-04-03（馬滕斯就任日）；保留 1979-04-03。
- 荷蘭 比爾 第一任：列表的時間軸寫 03/06/1946，但表格和 ayd 是 1946-07-03；保留 07-03。
- 荷蘭 斯霍夫：無黨籍，但領導的是自由黨主導的右派聯合政府，保留 "r"；如果要嚴格照「無黨籍＝null」就要改。
- 法國 戴高樂 1944–46（無黨籍，cr）、1958 黨籍寫 UNR：戴高樂本人沒有入黨，但是戴高樂派的立場很清楚，保留。
- 義大利 普羅迪（無黨籍，橄欖樹聯盟領袖）保留 "cl"，因為他領導的是中間偏左聯盟。
- 西班牙 德聖地亞哥（軍方、代理，r）：佛朗哥體制內的將領，保留。
- 西班牙 拉荷義卸任 2018-06-01（不信任案通過），檔案寫 06-02，跟桑切斯就任日接續，保留。
- 瑞士：1945–2026 每年的主席和黨籍都跟 List of presidents of the Swiss Confederation 一致。農工市民黨（BGB）給 "r"、瑞士人民黨給 "r"，可以接受。
- 英國、愛爾蘭、德國、奧地利、義大利、法國：日期跟列表全部一致（義大利 1946-07-10～13 加斯貝利兩任之間的空檔，合併成一段，可以接受）。
