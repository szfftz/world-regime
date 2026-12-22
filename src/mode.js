// 現在看哪個分頁（編年表／地圖／資料）：記在網址的 #（#map＝地圖、#data＝資料），重新整理、貼連結都會開在同一頁
import { ref } from 'vue'
import H from './data/world.json'

export const TABS = [['chrono', '編年表'], ['map', '地圖'], ['data', '資料']]
const fromHash = () => (location.hash === '#map' ? 'map' : location.hash === '#data' ? 'data' : 'chrono')
export const mode = ref(fromHash())
export function setMode(k) {
  mode.value = k
  history.replaceState(null, '', k !== 'chrono' ? `#${k}` : location.pathname + location.search)
}
window.addEventListener('hashchange', () => (mode.value = fromHash()))

// 時間的方向（編年表、地圖的時間軸共用）：true＝近到遠（現在在上面，預設）、false＝遠到近（最早的在上面）
export const REV_DEFAULT = true
export const rev = ref(REV_DEFAULT)
export const ORDERS = [[true, '近到久', '時間由上往下：現在在最上面（預設）'], [false, '久到近', '時間由上往下：最早的在最上面']]

// 編年表看什麼：領導人、政體（V-Dem 每年的分類）誰當主體（整格），另一個畫成格子邊上的細線；或只看一種。
// 頁尾的圖例跟著換。網址 ?look=regime 直接開政體為主
export const LOOKS = [
  ['lead', '領導人為主', '格子＝歷任領導人，邊上一條細線＝政體（預設）'], ['regime', '政體為主', '格子＝V-Dem 每年的政體，邊上一條細線＝歷任領導人'],
  ['leadOnly', '只看領導人', '只畫歷任領導人'], ['regimeOnly', '只看政體', '只畫 V-Dem 每年的政體'],
]
export const LOOK_DEFAULT = 'lead'

// 格子（國家）的顏色：左右色／政黨色（編年表、地圖共用）
export const PAINTS = [
  ['lean', '左右色', '照左右光譜：紅＝左派、藍＝右派，越深越極端；灰＝中間，黃＝無左右（君主、看守、軍人過渡等）'],
  ['party', '政黨色', '照黨的代表色（英文維基百科 Module:Political party）；同一個黨永遠同一個顏色'],
]
export const PAINT_DEFAULT = 'lean'
const lookQ = new URLSearchParams(location.search).get('look')
export const look = ref(LOOKS.some(([k]) => k === lookQ) ? lookQ : LOOK_DEFAULT)

// 國家怎麼標：國名／國旗／一起（編年表上面那一列；地圖另外多一個「不標」）
export const NATIONS = [['name', '國名'], ['flag', '國旗'], ['both', '一起']]
export const NATION_DEFAULT = 'flag'
export const nation = ref(NATION_DEFAULT)

// 要顯示哪些國家（兩個分頁共用）：記在 localStorage，下次打開一樣；沒存過＝全部
const PICK_KEY = 'countries'
const ALL_KEYS = H.countries.map((c) => c.key)
const loadPicked = () => { try { const v = JSON.parse(localStorage.getItem(PICK_KEY)); return Array.isArray(v) ? v.filter((k) => ALL_KEYS.includes(k)) : ALL_KEYS } catch { return ALL_KEYS } }
export const picked = ref(new Set(loadPicked()))
export function setPicked(keys) {
  picked.value = new Set(keys)
  try { keys.length === ALL_KEYS.length ? localStorage.removeItem(PICK_KEY) : localStorage.setItem(PICK_KEY, JSON.stringify(keys)) } catch { /* 不能存：這次照樣換 */ }
}
