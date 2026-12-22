// 民主／自由指標（scripts/build_indicators.py → data/indicators.json）：目前民主或威權、各項指數、資料來源。
// 三個分頁共用：編年表的指標欄／列、地圖的指標地圖、資料分頁的表格，欄名、順序、顏色都以這裡為準
import IND from './data/indicators.json'

export const SOURCES = IND.sources
const indOf = (key) => IND.countries[key] ?? {}
const yearOf = (src) => SOURCES[src].year

// V-Dem 政體分類（Regimes of the World）：0 封閉威權 … 3 自由民主；顏色＝褐（威權）到綠（民主），class＝字的顏色（style.css）
export const ROW_LABEL = ['封閉威權', '選舉威權', '選舉民主', '自由民主']
export const ROW_COLOR = ['#8a3b1f', '#d08a3c', '#7cc79b', '#2e8b57']
const ROW_CLASS = ['auto2', 'auto1', 'demo1', 'demo2']
// 指標地圖的色階：低（褐）→ 高（綠）
export const RAMP = ['#8a3b1f', '#d08a3c', '#ece3b8', '#7cc79b', '#2e8b57']
const EIU_LABEL = { full: '完全民主', flawed: '部分民主', hybrid: '混合政體', auth: '威權' }
const FH_LABEL = { F: '自由', PF: '部分自由', NF: '不自由' }
const HF_LABEL = { free: '自由', mostly: '大致自由', moderately: '中等自由', unfree: '大致不自由', repressed: '受壓制' }

// 各項指標（indicators()、indValues()、indAt() 回傳的陣列都照這個順序）：
// label＝欄名、tag＝更短的標籤（沒寫＝label）、long＝指標地圖選單上的名字（沒寫＝label）、src＝SOURCES 的代號、title＝說明、
// yearly＝每年都有（V-Dem，其他只有最新一年）、range＝指標地圖色階的兩端、digits＝小數幾位
export const INDS = [
  { label: '政體', src: 'vdem', yearly: true, title: 'V-Dem 政體分類（Regimes of the World），最新一年' },
  { label: '自由民主', long: '自由民主指數', src: 'vdem', yearly: true, range: [0, 0.9], digits: 2, title: 'V-Dem 自由民主指數（0–1），最新一年' },
  { label: '民主指數', tag: 'EIU', src: 'eiu', range: [0, 10], digits: 2, title: 'EIU 民主指數（0–10）' },
  { label: '自由度', src: 'fh', range: [0, 100], digits: 0, title: '自由之家 世界自由度（0–100）' },
  { label: '新聞自由', src: 'rsf', range: [20, 95], digits: 1, title: '無國界記者 世界新聞自由指數（名次）' },
  { label: '經濟自由', src: 'hf', range: [35, 90], digits: 1, title: '傳統基金會 經濟自由度指數（0–100）' },
]

// 資料不會變：每一國算一次就記起來
const memo = (fn) => {
  const seen = new Map()
  return (key) => {
    if (!seen.has(key)) seen.set(key, fn(key))
    return seen.get(key)
  }
}
const latest = (o) => (o ? Object.keys(o).sort().at(-1) ?? null : null)

// V-Dem 逐年資料涵蓋的年份 [最早, 最晚]
export const VDEM_YEARS = (() => {
  const ys = Object.values(IND.countries).flatMap((v) => Object.keys(v.row ?? {}).map(Number))
  return [Math.min(...ys), Math.max(...ys)]
})()

// 國名下面那一個字：民主／威權（判斷依據：V-Dem 最新一年；沒評的用 EIU，再沒有用自由之家）
export const regimeNow = memo((key) => {
  const v = indOf(key), n = v.now
  if (!n) return null
  const y = latest(v.row)
  const detail = n.by === 'vdem' ? `V-Dem ${y}：${ROW_LABEL[v.row[y]]}` : n.by === 'eiu' ? `EIU ${yearOf('eiu')}：${EIU_LABEL[v.eiu.type]}` : n.by === 'fh' ? `自由之家 ${yearOf('fh')}：${FH_LABEL[v.fh.status]}` : n.note
  return { demo: n.demo, label: n.demo ? '民主' : '威權', detail }
})

// 一國的所有指標（照 INDS 的順序）：text＝畫面上的值（沒評的是 null）、tip＝說明（含出處、年份）、cls＝政體的字色
export const indicators = memo((key) => {
  const v = indOf(key), y = latest(v.row), ly = latest(v.ldi)
  const none = (name, src) => `${name} ${yearOf(src)}：未評比`
  return [
    y != null ? { text: ROW_LABEL[v.row[y]], tip: `V-Dem 政體分類 ${y}`, cls: ROW_CLASS[v.row[y]] } : { text: null, tip: 'V-Dem 政體分類：未評比' },
    ly != null ? { text: v.ldi[ly].toFixed(2), tip: `V-Dem 自由民主指數 ${ly}（0–1）` } : { text: null, tip: 'V-Dem 自由民主指數：未評比' },
    v.eiu ? { text: v.eiu.score.toFixed(2), tip: `EIU 民主指數 ${yearOf('eiu')}：${v.eiu.score}／10，第 ${v.eiu.rank} 名，${EIU_LABEL[v.eiu.type]}` } : { text: null, tip: none('EIU 民主指數', 'eiu') },
    v.fh ? { text: String(v.fh.score), tip: `自由之家 ${yearOf('fh')}：${v.fh.score}／100，${FH_LABEL[v.fh.status]}` } : { text: null, tip: none('自由之家', 'fh') },
    v.rsf ? { text: `#${v.rsf.rank}`, tip: `無國界記者 ${yearOf('rsf')}：第 ${v.rsf.rank} 名，${v.rsf.score} 分` } : { text: null, tip: none('無國界記者', 'rsf') },
    v.hf ? { text: v.hf.score.toFixed(1), tip: `傳統基金會 ${yearOf('hf')}：${v.hf.score} 分，${HF_LABEL[v.hf.cat]}` } : { text: null, tip: none('傳統基金會', 'hf') },
  ].map((x) => ({ cls: '', ...x }))
})

// 排序用的數字（照 INDS 的順序）：沒評的是 null。政體同一類時再比自由民主指數；新聞自由用分數（越高越自由）
export const indValues = memo((key) => {
  const v = indOf(key), y = latest(v.row), ly = latest(v.ldi)
  const ldi = ly != null ? v.ldi[ly] : null
  return [y != null ? v.row[y] + (ldi ?? 0) / 10 : null, ldi, v.eiu?.score ?? null, v.fh?.score ?? null, v.rsf?.score ?? null, v.hf?.score ?? null]
})

// 指標地圖用的數字：第 i 項在 year 那一年的值（V-Dem 兩項逐年，其他只有最新一年）；沒有資料＝null
export function indAt(key, i, year) {
  const v = indOf(key)
  return [v.row?.[year], v.ldi?.[year], v.eiu?.score, v.fh?.score, v.rsf?.score, v.hf?.score][i] ?? null
}

// V-Dem 每年的政體（水平模式每一列下面那一條）：連續同一類合成一段 [起年, 迄年+1, 類]
export const regimeRuns = memo((key) => {
  const row = indOf(key).row
  if (!row) return []
  const out = []
  for (const y of Object.keys(row).map(Number).sort((a, b) => a - b)) {
    const v = row[y], last = out.at(-1)
    if (last && last[2] === v && last[1] === y) last[1] = y + 1
    else out.push([y, y + 1, v])
  }
  return out
})

// 有沒有多黨選舉：V-Dem 政體分類最新一年，封閉威權＝沒有（一黨專政、君主專制、軍政府、沒有選舉）；
// 選舉威權、選舉民主、自由民主＝有。V-Dem 沒評的國家用自由之家（不自由＝沒有）；教廷沒有任何評比，照實際＝沒有；其他都沒有＝null
export function hasElections(key) {
  const v = indOf(key), y = latest(v.row)
  if (y != null) return v.row[y] >= 1
  if (v.fh) return v.fh.status !== 'NF'
  return key === 'va' ? false : null
}
