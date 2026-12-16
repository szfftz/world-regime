# 驗證紀錄：americas.json（美洲 9 國）

查核日：2026-12-17。共查 200 筆任期（183 個不同的 "en" 條目）。

## 方法
- 英文維基歷任列表的 wikitext 逐筆比對，比對人、順序、就任日、卸任日和黨籍：List of presidents of the United States、List of prime ministers of Canada、List of heads of state of Mexico、List of presidents of Brazil、List of presidents of Venezuela、List of presidents of Chile、List of heads of state of Argentina、List of presidents of Paraguay、List of presidents of Uruguay。
- 2026 年的異動另外查了單一條目：Pedro Alliana、President of Paraguay、2026 Brazilian presidential election。委內瑞拉 2026 的部分以 List of presidents of Venezuela 為準。
- 183 個 "en" 條目名用 en.wikipedia API（action=query&redirects&pageprops=disambiguation）全部查過：每一個都存在，沒有重新導向，也沒有消歧義頁。
- 中文名：所有字串都能編成 Big5，沒有簡體字，譯名也都是台灣慣用的。
- 本檔沒有 pcolor 欄位，所以第 3 項（黨色）不適用。

## 修改（共 7 處，只改 lean，依 2026-12 規則更新：沒有左右之分的看守／過渡／非意識形態人物 → null）
| 國家 | 人名 | 原值 → 新值 | 依據 |
|---|---|---|---|
| 巴西 | 利尼亞雷斯 José Linhares（1945–46） | lean "c" → null | 最高法院院長代理的看守總統，無黨籍（List of presidents of Brazil） |
| 委內瑞拉 | 拉臘薩瓦爾 Wolfgang Larrazábal（1958） | "c" → null | 推翻裴瑞茲·希門內斯後的過渡執政團主席，海軍軍官 |
| 委內瑞拉 | 薩納夫里亞 Edgar Sanabria（1958–59） | "c" → null | 過渡執政團主席，無黨籍 |
| 委內瑞拉 | 貝拉斯克斯 Ramón José Velásquez（1993–94） | "c" → null | 國會選出的無黨籍過渡總統 |
| 智利 | 梅里諾 Vicente Merino（1946） | "c" → null | 軍人以內政部長身分代理副總統（列表的黨籍欄寫 Military） |
| 智利 | 伊瓦涅斯 Carlos Ibáñez del Campo（1952–58） | "c" → null | 無黨籍的個人化民粹強人，沒有明確的左右路線（列表寫 Independent） |
| 烏拉圭 | 阿迪耶戈 Rafael Addiego Bruno（1985） | "c" → null | 最高法院院長，軍方指派的過渡總統（他雖屬 Civic Union，但這段是司法看守的身分） |

改完後確認：JSON 可以 parse，9 國的任期都首尾相接，每國最後一任的 end 都是 null。diff 只有這 7 行（加上檔尾換行）。

## 2026 年的異動（都確認無誤，沒有改）
- **委內瑞拉**：馬杜洛 2026-01-03 被美軍逮捕。最高法院 1/3 指定 Delcy Rodríguez 代理，她 1/5 宣誓；2026-12 的列表仍寫她是 Incumbent（acting）。檔案寫馬杜洛到 2026-01-05、羅德里格斯從 2026-01-05 起，和列表一致。
- **智利**：Kast 2026-03-11 就任，波瑞克同日卸任。列表寫 Kast 是 "Conservative independent"，註腳說他 2026-03-11 起退出共和黨，所以檔案的「無黨籍（原共和黨）」是對的。
- **巴拉圭**：潘尼亞 2026-11-06 遭彈劾去職（Ueno Bank 銀行危機），副總統 Pedro Alliana 同日就任。Pedro Alliana、President of Paraguay、List of presidents of Paraguay 三個頁面都一致。
- **巴西**：盧拉在 2026-10-25 第二輪勝過 Flávio Bolsonaro 連任（2026 Brazilian presidential election），目前仍是現任，note「2026 年連任」正確。
- 美國川普（2025-01-20 起）、加拿大卡尼（2025-03-14 起）、墨西哥辛鮑姆（2024-10-01 起）、阿根廷米雷伊、烏拉圭奧西（2025-03-01 起）都對。

## 沒有改但值得注意的地方
- 墨西哥：維基寫每任到 11-30（AMLO 到 2024-09-30），下一任 12-01（或 10-01）就任。檔案的 end 寫成下一任的就任日，這是為了接續，屬於可接受的做法。
- 巴西伊塔馬爾·佛朗哥：note 寫「1992-10-02 起代理」。總統列表的註腳寫 29 September 1992（眾議院表決日），Itamar Franco 條目一般寫 2 October（科洛爾正式停職日）。我判斷 10-02 比較準確，沒有改。
- 智利艾爾文、皮涅拉、拉哥斯：維基標為「黨的獨立人士」，因為他們就任時退出了原黨（PDC／RN／PPD）。檔案保留原黨名，屬於可接受的簡化。
- 委內瑞拉 1950：德爾加多 11-13 遇刺，蘇亞雷斯·弗拉梅里奇 11-27 才就任。檔案為了接續把他的任期從 11-13 算起，note 已說明。
- 阿根廷洛納爾迪：維基寫 9/16 起事、9/23 宣誓；檔案從 9/21（裴隆卸任）算起，note 已說明。比奧拉與利恩多的關係也已經寫在 note。
- 有爭議、沒改的 lean（請主筆決定）：
  - 巴西瓦加斯 1930–45「新國家」給 "r"：統合主義獨裁，給 r 還說得過去，但也可以算個人化民粹，改成 null。
  - 阿根廷伊莎貝爾·裴隆 "r"、拉斯蒂里 "cr"、裴隆第三任 "c"：裴隆主義內部的左右擺盪，判斷有爭議。
  - 阿根廷吉多 1962–63 "c"：他是 UCRI 黨員但受軍方控制，也可以改成 null。
  - 墨西哥革命制度黨歷任總統在 c／cl／cr 之間分配，屬於見仁見智。
  - 墨西哥 2000 年前一律標 auth=true（一黨獨大的競爭性威權），合理。
  - 巴西 1964 年馬濟利 "cr"+auth：他是軍方背景下的名義代理，也可以改成 null。
