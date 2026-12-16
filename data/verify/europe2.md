# europe2.json 查核紀錄

範圍：葡萄牙、盧森堡、馬爾他、賽普勒斯、斯洛維尼亞、克羅埃西亞，共 75 筆任期。
依據：英文維基 List of prime ministers of Portugal / Luxembourg / Malta、List of presidents of Cyprus、Prime Minister of Slovenia（List of prime ministers of Slovenia 轉址）、List of prime ministers of Croatia、各人物條目 infobox；黨色依 Module:Political party（原 Template:<黨>/meta/color 已併入此模組）；中文名依中文維基 zh-tw 條目標題。

## 總體結果
- 人選、順序、就任／卸任日：全部與英文維基列表相符，沒有漏人、多人或順序錯。
- "en" 條目名：全部存在，都不是轉址或消歧義頁。
- 現任者（2026-12-17）：Montenegro（葡）、Luc Frieden（盧）、Abela（馬）、Christodoulides（賽）、Janša（斯，2026-06-04 起）、Plenković（克），都相符。
- pcolor：全部與 Module:Political party 一致；補了 2 筆原本沒有的（見下）。
- 檔案可以 parse，每國任期首尾相接，最後一任 end 為 null。

## 修改
| 國家 | 人物 | 欄位 | 原值 → 新值 | 依據 |
|---|---|---|---|---|
| 盧森堡 | — | zhwiki | 卢森堡首相 → 盧森堡首相 | 簡體改繁體（zh.wikipedia zh-tw 標題） |
| 馬爾他 | — | zhwiki | 馬耳他總理 → 馬爾他總理 | zh-tw 條目標題 |
| 賽普勒斯 | — | zhwiki | 塞浦路斯总统 → 賽普勒斯總統 | 簡體改繁體 |
| 斯洛維尼亞 | — | zhwiki | 斯洛文尼亚总理 → 斯洛維尼亞總理 | 簡體改繁體 |
| 克羅埃西亞 | — | zhwiki | 克罗地亚总理 → 克羅埃西亞總理 | 簡體改繁體 |
| 葡萄牙 | Adelino da Palma Carlos | lean | c → null | 新規則：無黨籍臨時政府 |
| 葡萄牙 | José Baptista Pinheiro de Azevedo | lean | c → null | 新規則：軍人臨時政府，沒有明確路線 |
| 葡萄牙 | Vasco de Almeida e Costa | lean | c → null | 新規則：代理總理 |
| 葡萄牙 | Alfredo Nobre da Costa | lean | c → null | 新規則：總統任命的技術官僚政府 |
| 葡萄牙 | Carlos Mota Pinto | lean | cr → null | 新規則：總統任命的技術官僚政府（當時無黨籍） |
| 賽普勒斯 | Makarios III（兩段） | lean | c → null | 新規則：無黨籍，沒有明確左右路線 |
| 克羅埃西亞 | Tihomir Orešković | lean | c → null | 新規則：無黨籍技術官僚 |
| 賽普勒斯 | Nikos Sampson | party | EOKA-B → 進步陣線；新增 pcolor #00693e | List of presidents of Cyprus 的 alt_party 跟 Nikos Sampson 條目 infobox 都寫 Progressive Front（EOKA-B 是地下武裝組織，不是政黨）；顏色取自 Module:Political party "Progressive Front" |
| 賽普勒斯 | Glafcos Clerides（1974 代理） | pcolor | （無）→ #4b9cd3 | 列表 alt_party = Eniaion；Module:Political party "Eniaion" |
| 葡萄牙 | Marcello Caetano | name | 卡埃塔諾 → 蓋丹諾 | zh-tw 條目「馬爾塞洛·蓋丹諾」 |
| 葡萄牙 | António de Spínola | name | 斯皮諾拉 → 史賓諾拉 | zh-tw 條目「安東尼奧·史賓諾拉」 |
| 盧森堡 | Jean-Claude Juncker | name | 榮科 → 榮克 | zh-tw 條目「尚-克勞德·榮克」 |
| 斯洛維尼亞 | Borut Pahor | name | 帕霍爾 → 巴荷 | zh-tw 條目「博魯特·巴荷」（台灣慣用） |
| 斯洛維尼亞 | Miro Cerar | name | 采拉爾 → 塞拉爾 | zh-tw 條目「米羅·塞拉爾」 |
| 斯洛維尼亞 | Robert Golob | name | 戈洛布 → 哥洛布 | zh-tw 條目「羅伯特·哥洛布」 |
| 斯洛維尼亞 | Janez Janša（四段） | name | 楊沙 → 楊薩 | zh-tw 條目「亞內茲·楊薩」 |
| 賽普勒斯 | Nicos Anastasiades | name | 阿納斯塔夏季斯 → 阿納斯塔西亞迪斯 | zh-tw 條目「尼科斯·阿納斯塔西亞迪斯」 |

## 沒改，但有疑問／取捨
- 葡萄牙 Caetano 就任日：列表表格寫 1968-09-25，同頁時間軸寫 26/09/1968。保留 09-25。
- 葡萄牙 Spínola（救國委員會）：lean cr、mil。他是保守派將軍，有明確的中間偏右立場，所以沒改成 null；如果要把整個 1974 軍政府都當成「沒有意識形態的過渡」，可以改 null。
- 葡萄牙 Pintasilgo：無黨籍看守政府，但本人明確偏左（天主教左派，後來以社會黨支持參選），保留 cl。
- 葡萄牙 1974–76 臨時政府都標 auth=true，這是判斷，保留。
- 盧森堡 Dupong 1953-12-23 去世到 Bech 12-29 就任、Pierre Frieden 1959-02-23 去世到 Werner 03-02 就任：為了接續延長，note 有寫，保留。
- 馬爾他：從 1964-09-21 獨立開始，Borg Olivier 實際從 1962-03-05 任總理，note 有寫。Muscat 卸任 / Abela 就任：列表寫 2020-01-12，Muscat 條目 infobox 寫 2020-01-13（Abela 13 日宣誓），保留 01-13。
- 賽普勒斯 Christodoulides：無黨籍（前民主大會黨），由中間派政黨支持，保留 c；也可以考慮 null。
- 賽普勒斯 Vassiliou：無黨籍、勞動人民進步黨支持，保留 cl。
- 賽普勒斯 Kyprianou 1977-08-03 到 09-03 是代理，沒有另外標 acting。
- 斯洛維尼亞 Bajuk 2000-06 到 08 屬 SLS（斯洛維尼亞人民黨），之後才是新斯洛維尼亞；檔案整段寫新斯洛維尼亞，保留。
- 斯洛維尼亞 Bratušek 2014-05 起改屬 ZaAB，檔案整段寫積極斯洛維尼亞，保留。
- 斯洛維尼亞 Peterle 1990-05-16 就任；檔案從 1991-06-25 獨立日開始，合乎規格。
- 克羅埃西亞 1991–1999 畫總統屠吉曼（半總統制實際掌權）、auth=true（「半威權」）：這是判斷，有爭議但保留。屠吉曼的中文名維基作「圖季曼」，台灣慣用屠吉曼，保留。
- 克羅埃西亞 Mateša 1999-12-10 到 2000-01-27：總統去世後由總理畫到新政府成立，note 有寫。
- 其他譯名小差異（卡瓦科·席爾瓦／席瓦、岡齊／岡濟、穆斯卡特／慕斯凱特、克萊里德斯／克萊里季斯、蘇亞雷斯／索阿雷斯）不是錯字，保留。
