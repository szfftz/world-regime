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
