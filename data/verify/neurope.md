# neurope.json 查核紀錄

範圍：瑞典、挪威、丹麥、芬蘭、冰島、波蘭、匈牙利、捷克、斯洛伐克、希臘，共 281 筆任期。

依據（英文維基 wikitext，2026-12-17 版本）：
List of prime ministers of Sweden / Norway / Denmark / Finland / Iceland / Poland / Hungary / Greece / Czechoslovakia / the Czech Republic / Slovakia；Polish Workers' Party、Polish United Workers' Party、Władysław Gomułka、Bolesław Bierut、Hungarian Working People's Party、Hungarian Socialist Workers' Party、Communist Party of Czechoslovakia；2026 Swedish general election、2026 Danish general election。

方法：逐筆把 start／end 跟列表表格裡的日期比對（含 {{ayd}}、{{dts}} 模板），人名用列表裡的連結核對；`en` 條目名全部能在列表連結中找到，另外兩筆用 API 確認（見下）。中文欄位用 OpenCC s2t 掃過簡體字。

## 修改（共 28 處，都是 lean 改 null）

依新規則（無黨派看守／技術官僚／無意識形態的軍人過渡首腦一律 null，顯示黃色），以下原為 "c" 的改成 null。黨籍都依各國列表標為 Independent／Military：

| 國家 | 人名 | 任期起 | 原值→新值 |
|---|---|---|---|
| 芬蘭 | 恩克爾 Carl Enckell | 1946-03-09 | c → null |
| 芬蘭 | 圖奧米奧亞 Sakari Tuomioja | 1953-11-17 | c → null |
| 芬蘭 | 馮·菲安特 Rainer von Fieandt | 1957-11-29 | c → null |
| 芬蘭 | 庫斯科斯基 Reino Kuuskoski | 1958-04-26 | c → null |
| 芬蘭 | 萊赫托 Reino Ragnar Lehto | 1963-12-18 | c → null |
| 芬蘭 | 奧拉 Teuvo Aura | 1970-05-14、1971-10-29 | c → null（兩筆） |
| 芬蘭 | 利納馬 Keijo Liinamaa | 1975-06-13 | c → null |
| 匈牙利 | 米克洛什 Béla Miklós | 1944-12-22 | c → null（將軍，蘇軍占領下的臨時政府） |
| 捷克 | 托紹夫斯基 Josef Tošovský | 1998-01-02 | c → null |
| 捷克 | 菲舍爾 Jan Fischer | 2009-05-08 | c → null |
| 捷克 | 魯斯諾克 Jiří Rusnok | 2013-07-10 | c → null |
| 斯洛伐克 | 奧多爾 Ľudovít Ódor | 2023-05-15 | c → null |
| 希臘 | 武爾加里斯 Petros Voulgaris | 1945-04-08 | c → null（海軍將領） |
| 希臘 | 達馬斯基諾斯 Damaskinos | 1945-10-17 | c → null |
| 希臘 | 普利札斯 Poulitsas | 1946-04-04 | c → null |
| 希臘 | 基烏索普洛斯 Kiousopoulos | 1952-10-11 | c → null |
| 希臘 | 喬治亞科普洛斯 Georgakopoulos | 1958-03-05 | c → null |
| 希臘 | 多瓦斯 Dovas | 1961-09-20 | c → null |
| 希臘 | 馬夫羅米哈利斯 Mavromichalis | 1963-09-28 | c → null |
| 希臘 | 帕拉斯克沃普洛斯 Paraskevopoulos | 1963-12-31、1966-12-22 | c → null（兩筆） |
| 希臘 | 格里瓦斯 Grivas | 1989-10-12 | c → null |
| 希臘 | 佐洛塔斯 Zolotas | 1989-11-23 | c → null（無黨籍，三黨大聯合政府） |
| 希臘 | 帕帕季莫斯 Papademos | 2011-11-11 | c → null（技術官僚） |
| 希臘 | 皮克拉梅諾斯 Pikrammenos | 2012-05-16 | c → null |
| 希臘 | 薩努 Thanou-Christophilou | 2015-08-27 | c → null |
| 希臘 | 薩爾馬斯 Sarmas | 2023-05-25 | c → null |

改完確認：JSON 可 parse，每國任期首尾相接，最後一任 end 為 null。

## 日期、人名、現任：沒有錯誤

- 281 筆的就任／卸任日都和列表一致，或差異已用 note 說明（為了接續而調整）：
  - 丹麥 赫托夫特 1955-01-29 病逝、漢森 1955-02-01 就任；漢森 1960-02-19 病逝、坎普曼 1960-02-21 就任。檔案把卸任日延到下一任就任日，note 已寫死亡日。
  - 冰島 貝內迪克松 1961 代理至 1961-12-31，檔案用 1962-01-01 接續；note 已寫。
  - 希臘 帕帕戈斯 1955-10-04 病逝、卡拉曼利斯 10-06 就任；迪奧米迪斯 1949-06-30 正式就任（之前代理）；卡拉曼利斯 1963-06-18 卸任，皮皮內利斯 06-19 就任（差 1 天，為接續）。
  - 瑞典 卡爾森 1986-02-28 起代理、03-12 正式就任，note 已寫。
- 現任者（2026-12-17）：瑞典 Kristersson（2026-11-30 國會再度選出，2026 Swedish general election 條目）、挪威 Støre、丹麥 Frederiksen（2026 大選後 Frederiksen III）、芬蘭 Orpo、冰島 Kristrún Frostadóttir、波蘭 Tusk、匈牙利 Péter Magyar（2026-05-09 起）、捷克 Babiš（2025-12-15）、斯洛伐克 Fico、希臘 Kyriakos Mitsotakis。都正確。
- `en` 條目名：全部存在、沒有同名錯人。另外用 API 確認了兩筆：`Benedikt Gröndal (born 1924)` 是正式條目（列表連到的 `Benedikt Sigurðsson Gröndal` 是重導向到它）；`Panayiotis Pikrammenos` 是正式條目。
- 黨籍：抽查希臘、芬蘭看守政府的黨籍都和列表一致。
- 中文：沒有簡體字（OpenCC 只把 托／台／占／布／里／于 標出來，這些是台灣通用寫法，不改）。
- pcolor：這個檔案沒有任何 pcolor 欄位，沒有東西可查（如果之後要補黨色，需要另外加）。

## 沒改但有疑問（判斷問題，留給你決定）

1. 捷克 巴比什 2025 第二任：英文列表與時間軸都用 2025-12-15（內閣任命日）；列表導言寫總統 2025-12-09 任命他為總理。檔案用 12-15，跟表格一致，沒改。
2. 捷克／斯洛伐克 1989–1990 的取捨：烏爾巴內克實際當總書記到 1989-12-20，檔案在 1989-12-10（恰爾法民族諒解政府成立）就切給恰爾法；恰爾法聯邦總理做到 1992-07-02，檔案在 1990 年 6 月改畫各共和國總理（皮特哈特／梅恰爾）。都有 note，沒改。
3. 匈牙利 格羅：第一書記到 1956-10-25，檔案 10-24 就切給納吉·伊姆雷（10-24 任總理），屬於定義上的取捨，沒改。
4. 匈牙利 內梅特（1989-06-26～1990-05-23）標 acting=true，但他是正式總理不是代理；可能是想表示過渡期。沒改，建議看是否改成 false。
5. 匈牙利 丁涅什 總理實際做到 1948-12-10，檔案在 1948-06-12 切給拉科西（勞動人民黨成立、一黨專政）。符合「一黨專政畫黨領導人」規則，沒改。
6. 波蘭 拉科夫斯基 是統一工人黨第一書記到 1990-01-29，檔案在 1989-08-24 切給馬佐維耶茨基總理。有 note，沒改。
7. 捷克 恰爾法 lean=c：他是共黨出身、後來加入公眾反暴力，主持過渡政府。有黨籍，所以沒改成 null；也可以考慮 null。
8. 捷克 巴比什 ANO lean=r：ANO 2017–2021 屬歐洲議會的復興歐洲（自由派），2024 起轉入愛國者黨團。第一任給 "c"／"cr" 也說得通，有爭議，沒改。
9. 希臘 馬克濟尼斯 1973 標 mil=true：他是文人，由軍政府任命。政權仍是軍政府，沒改。
10. 希臘 阿薩納西亞迪斯-諾瓦斯、齊里莫科斯（1965 中間聯盟脫黨派）lean=c：列表把他們標成 Independent／Center Union。有黨派背景，保留 c。
11. 斯洛伐克 費佐 lean=l（左翼民族民粹）、波蘭 馬佐維耶茨基 lean=c（團結工聯，也可以是 cr）：有爭議，沒改。
12. 瑞典 溫德恩（Östen Undén）中文維基的通行譯名可能是「溫登」，不確定，沒改。
