# 驗證資料：共同規則

你是獨立的查核者，不要相信檔案裡現有的內容。對你負責的檔案（data/src/<file>.json，格式見 data/SPEC.md）逐國、逐筆查核：

1. 用英文維基百科的歷任列表（"List of presidents/prime ministers/heads of government of X" 等）逐一比對：
   - 人有沒有漏、多、順序錯（該國實際掌權者的定義見 SPEC.md；檔案裡用 note 說明過的取捨可以保留）
   - 就任日、卸任日（差一天以上就要查清楚；為了接續而調整過、note 有寫的可以保留）
   - 現任者：以 2026-12-17 英文維基為準
   - "en" 是不是確切條目名、是不是同一個人（同名的人要特別注意）
   - "party" 黨籍正確與否
   取資料：curl -s 'https://en.wikipedia.org/w/api.php?action=parse&page=<頁名>&prop=wikitext&format=json'，頁面大就 grep；被限速（429）等幾秒再試。
2. 中文名：繁體、台灣慣用譯名；不能有簡體字（例：讪、门、国、让）。可查中文維基條目（zh.wikipedia.org，variant=zh-tw）。
3. pcolor（如果有）：是不是該黨在英文維基 Template:<黨>/meta/color 的顏色。
4. lean／auth／mil：明顯錯誤就改（例：共產黨標成右派）。**沒有左右之分或無法歸類的一律改成 null（黃色），不要硬給左右**（見 SPEC.md 的 null 說明）；其他判斷有爭議的不要改，寫進報告。

明確的錯誤直接改進 JSON（保持格式，改完確認可以 parse、每國任期首尾相接、最後一任 end 為 null）。
每一處修改、每一個沒改但有疑問的地方，都寫進 data/verify/<file>.md（國家、人名、原值→新值、依據的維基頁面）。
最後回報：查了幾筆、改了幾處、主要問題（簡短）。
