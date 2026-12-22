// 左右光譜（左＝紅、右＝藍，越極端越深）；資料裡每一任的 lean 是其中一個（data/SPEC.md）
export const LEANS = [
  { key: 'fl', label: '極左', abbr: '極左', tip: '極左：共產黨一黨專政、馬列主義政權' },
  { key: 'l', label: '左派', abbr: '左', tip: '左派：社會主義、左翼民粹' },
  { key: 'cl', label: '中間偏左', abbr: '中左', tip: '中間偏左：社會民主黨、工黨、美國民主黨' },
  { key: 'c', label: '中間', abbr: '中', tip: '中間：中間派、自由派、技術官僚' },
  { key: 'cr', label: '中間偏右', abbr: '中右', tip: '中間偏右：基督教民主黨、主流保守派' },
  { key: 'r', label: '右派', abbr: '右', tip: '右派：保守黨、右翼民粹' },
  { key: 'fr', label: '極右', abbr: '極右', tip: '極右：法西斯、右翼軍事獨裁、種族隔離政權' },
]
export const COLOR = { fl: '#9e1b24', l: '#d93a3e', cl: '#e57f7c', c: '#c8c8cd', cr: '#6b98dc', r: '#2c62cf', fr: '#1b3578' }
export const LEAN_LABEL = Object.fromEntries(LEANS.map((l) => [l.key, l.label]))
// 左右分數（地圖摘要的平均、長條用）：極左 -3 … 極右 +3
export const SCORE = { fl: -3, l: -2, cl: -1, c: 0, cr: 1, r: 2, fr: 3 }

// 日期 → 年（小數，算到日：1990-07-02 ≈ 1990.5）；編年表的位置、高度用
export function yr(d) {
  const [y, m, dd] = d.split('-').map(Number)
  return y + (Date.UTC(y, m - 1, dd) - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1))
}
// 日期的寫法：年份省掉 19／20，寫成 ’51.02.01
export const ymd = (d) => (/^(19|20)/.test(d) ? `’${d.slice(2)}` : d).replaceAll('-', '.')

// 沒有左右之分、無法歸類（看守、技術官僚、無意識形態的軍人過渡政權、占領當局等）：黃色，不硬給左右
export const UNKNOWN = '#d9a400'
export const colorOf = (t) => COLOR[t.lean] ?? UNKNOWN
// 格子上名字旁邊的註記：軍政府、非民主、代理
export const tagsOf = (t) => [t.mil ? '軍政府' : t.auth && '威權', t.acting && '代理'].filter(Boolean)
// 同一人連任才合成一格：同一個人、同一個黨、同樣的光譜和註記、同一個職位、日期相接（data/SPEC.md）。
// 任內換黨的（資料裡分成兩筆）不合：後半段要畫新的黨名、黨色
export const sameRun = (a, b) => a.name === b.name && a.end === b.start && (a.party ?? '') === (b.party ?? '') && a.lean === b.lean && !!a.auth === !!b.auth && !!a.mil === !!b.mil && !!a.acting === !!b.acting && (a.office ?? '') === (b.office ?? '')
// 顏色淺（例：中間的偏白色、黃色的黨色）：格子上的字改成深色
export const isLight = (hex) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex ?? '')) return false
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.72
}
