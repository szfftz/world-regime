// 現在看哪個分頁（編年表／地圖）：記在網址的 #（#map＝地圖），重新整理、貼連結都會開在同一頁
import { ref } from 'vue'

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

// 國家怎麼標：國名／國旗／一起（編年表上面那一列；地圖另外多一個「不標」）
export const NATIONS = [['name', '國名'], ['flag', '國旗'], ['both', '一起']]
export const NATION_DEFAULT = 'flag'
export const nation = ref(NATION_DEFAULT)

// 要顯示哪些國家（兩個分頁共用）：記在 localStorage，下次打開一樣；沒存過＝全部
import H from './data/world.json'
const PICK_KEY = 'countries'
const ALL_KEYS = H.countries.map((c) => c.key)
const loadPicked = () => { try { const v = JSON.parse(localStorage.getItem(PICK_KEY)); return Array.isArray(v) ? v.filter((k) => ALL_KEYS.includes(k)) : ALL_KEYS } catch { return ALL_KEYS } }
export const picked = ref(new Set(loadPicked()))
export function setPicked(keys) {
  picked.value = new Set(keys)
  try { keys.length === ALL_KEYS.length ? localStorage.removeItem(PICK_KEY) : localStorage.setItem(PICK_KEY, JSON.stringify(keys)) } catch { /* 不能存：這次照樣換 */ }
}

// 下拉選單一次只開一個：打開的那一個把自己的代號放進來，其他看到不是自己就關掉
export const openMenu = ref(null)
let menuSeq = 0
export const menuId = () => ++menuSeq
