# 給整理資料的人：共同規則

1. 先讀 data/SPEC.md，嚴格照格式。檔案是合法 JSON（不能有註解）。
2. 國家晚於 1945-09-02 才獨立／成立的，第一任從獨立日開始（例：印度 1947-08-15、烏克蘭 1991-08-24）。獨立前不要畫（不要畫蘇聯、殖民宗主國）。
3. 每一任都要有 "pcolor"：該黨在英文維基的代表色。查法：curl -s 'https://en.wikipedia.org/w/index.php?title=Template:<Party article title>/meta/color&action=raw'（不存在就看黨條目 infobox 的 colours，或用該黨慣用色）。軍方、無黨籍可以省略 pcolor。
4. 日期一定要用英文維基的歷任列表核對（curl -s 'https://en.wikipedia.org/w/api.php?action=parse&page=<List page>&prop=wikitext&format=json'，頁面很大就 grep）。被限速（429）就等幾秒再試。
5. "en" 必須是英文維基的確切條目名（不能是轉址），寫完用 API 檢查一遍。
6. 中文名用繁體、台灣慣用譯名（沒有慣用譯名就自己音譯，但不要用簡體字）。
7. 現任：以 2026-12-17 英文維基的現任者為準（2025–2026 的變動要查清楚）。
8. 完成後檢查：JSON 能 parse；每國任期照時間排、卸任日＝下一任就任日、最後一任 end 為 null；每一任有 lean。
9. 回報只要：檔名、每國幾筆、有疑問的地方（簡短）。

## 補充（後加的國家）
10. 殖民地、託管、被占領時期不畫：從獨立／建國日開始（例：奈及利亞 1960-10-01）。1945-09-02 前就獨立的從 1945-09-02 那天在任者開始。
11. 實際掌權的人：
    - 絕對君主制／君主握有行政權（沙烏地、阿曼、卡達、科威特、巴林、汶萊、史瓦帝尼、摩納哥親王、梵蒂岡教宗、阿聯的總統兼阿布達比酋長）：畫君主（auth true，lean 看政策，沒有左右之分就 null）。
    - 君主立憲：畫總理。
    - 一黨專政：畫黨的最高領導人（越南、寮國、北韓、古巴等）。
    - 軍政府、政變：畫實際掌權的軍事首腦（mil、auth true）。
    - 內戰、多個政府並立：畫控制首都和大部分國土的一方（例：阿富汗 1996–2001 畫塔利班），note 寫國際承認的另一方；兩邊都沒有過半控制時才畫國際承認的政府。
    - 議會制時期（總統是虛位）：畫總理（例：印尼 1945–1959）。
12. 黨色：英文維基現在把顏色放在 Module:Political party/<黨名第一個字母>（例：curl -s 'https://en.wikipedia.org/w/index.php?title=Module:Political_party/A&action=raw' | grep -A3 '"African National Congress"'），Template:.../meta/color 大多已經不存在。
13. 沒有左右之分或無法歸類：lean null（黃色），不要硬給左右（見 SPEC.md）。
14. 國家的 zh 用台灣慣用國名（例：北韓、緬甸、厄瓜多、坦尚尼亞、象牙海岸、剛果民主共和國、史瓦帝尼、吐瓦魯）；iso3 用 ISO 3166-1 alpha-3（科索沃用 XKX）。
