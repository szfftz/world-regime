// 民主／自由指標（scripts/build_indicators.py → data/indicators.json）：目前民主或威權、各項指數、資料來源；
// 政府體制（data/systems.json，英文維基百科 List of countries by system of government）。
// 三個分頁共用：編年表的指標欄／列、地圖的指標地圖、資料分頁的表格，欄名、順序、顏色都以這裡為準
import IND from './data/indicators.json'
import GOV from './data/systems.json'

export const SOURCES = {
  ...IND.sources,
  gov: { name: '政府體制', short: '維基百科', by: '英文維基百科（List of countries by system of government）', year: GOV.asOf.slice(0, 4), url: GOV.source },
}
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

// 政府體制：大類（畫面上的字、指標地圖的顏色；大致由權力分立到集中排）
const GOV_CATS = [
  { label: '總統制', color: '#3a6fd8' }, { label: '半總統制', color: '#7fa8ee' }, { label: '議會總統', color: '#7cc7bd' }, { label: '內閣制', color: '#2a9d8f' },
  { label: '委員制', color: '#5e4fa2' }, { label: '議會獨立', color: '#a99be0' }, { label: '君主立憲', color: '#d4a017' }, { label: '二元君主', color: '#e07b39' },
  { label: '君主專制', color: '#a0522d' }, { label: '神權制', color: '#6b8e23' }, { label: '一黨制', color: '#b22222' }, { label: '軍政府', color: '#55555a' },
  { label: '過渡政府', color: '#a8a8ad' },
]
// systems.json 的代號 → [大類, 說明]（維基百科的細分）
const GOV_CODE = {
  pres: [0, '總統制，不設總理'], 'pres-pm': [0, '總統制，另設總理（由總統主導）'],
  'semi-pp': [1, '半總統制（總統議會制：總理同時對總統、國會負責）'], 'semi-pm': [1, '半總統制（總理總統制：總理只對國會負責）'],
  'exec-i': [2, '議會制共和國，總統由國會選出並兼任行政首長'], 'exec-d': [2, '議會制共和國，總統直選並兼任行政首長，須有國會信任'],
  'parl-d': [3, '內閣制共和國，總統直選、虛位'], 'parl-i': [3, '內閣制共和國，總統由國會選出、虛位'],
  dir: [4, '委員制：國家元首是一個委員會'], ai: [5, '議會獨立制：總統由國會選出，國會不能倒閣'],
  cmon: [6, '君主立憲（內閣制），君主虛位'], smon: [7, '二元君主制：君主握有實權，另有民選國會'], amon: [8, '君主專制'],
  'theo-p': [9, '神權共和：最高領袖之下另有民選總統'], theo: [9, '伊斯蘭神權：最高領袖掌握全部權力，沒有憲法'],
  one: [10, '一黨制'], mil: [11, '軍政府：憲法體制停止，由軍方掌權'], prov: [12, '過渡政府：還沒有正式憲法，或政權分裂'],
}
const GOV_FORM = { pres: '總統制', semi: '半總統制', parl: '內閣制' } // 軍政府、過渡政府的國家原本憲法的體制
const govOf = (key) => {
  const c = GOV_CODE[GOV.countries[key]], form = GOV.form[key]
  return c && { cat: c[0], detail: c[1] + (form ? `（原本的憲法：${GOV_FORM[form]}）` : '') }
}

// 各項指標（indicators()、indValues()、indAt() 回傳的陣列都照這個順序）：
// label＝欄名、tag＝更短的標籤（沒寫＝label）、long＝指標地圖選單上的名字（沒寫＝label）、src＝SOURCES 的代號、title＝說明、
// yearly＝每年都有（V-Dem，其他只有最新一年）；
// 數字的：range＝指標地圖色階的兩端、digits＝小數幾位；分類的：cats＝每一類的名字、顏色（值＝第幾類）
export const INDS = [
  { label: '政體', src: 'vdem', yearly: true, cats: ROW_LABEL.map((label, i) => ({ label, color: ROW_COLOR[i] })), title: 'V-Dem 政體分類（Regimes of the World），最新一年' },
  { label: '體制', long: '政府體制', src: 'gov', cats: GOV_CATS, title: '政府體制：總統制、半總統制、內閣制、君主立憲…（法理上的體制）' },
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
  const v = indOf(key), y = latest(v.row), ly = latest(v.ldi), g = govOf(key)
  const none = (name, src) => `${name} ${yearOf(src)}：未評比`
  return [
    y != null ? { text: ROW_LABEL[v.row[y]], tip: `V-Dem 政體分類 ${y}`, cls: ROW_CLASS[v.row[y]] } : { text: null, tip: 'V-Dem 政體分類：未評比' },
    g ? { text: GOV_CATS[g.cat].label, tip: `政府體制（維基百科 ${GOV.asOf}）：${g.detail}` } : { text: null, tip: '政府體制：沒有資料' },
    ly != null ? { text: v.ldi[ly].toFixed(2), tip: `V-Dem 自由民主指數 ${ly}（0–1）` } : { text: null, tip: 'V-Dem 自由民主指數：未評比' },
    v.eiu ? { text: v.eiu.score.toFixed(2), tip: `EIU 民主指數 ${yearOf('eiu')}：${v.eiu.score}／10，第 ${v.eiu.rank} 名，${EIU_LABEL[v.eiu.type]}` } : { text: null, tip: none('EIU 民主指數', 'eiu') },
    v.fh ? { text: String(v.fh.score), tip: `自由之家 ${yearOf('fh')}：${v.fh.score}／100，${FH_LABEL[v.fh.status]}` } : { text: null, tip: none('自由之家', 'fh') },
    v.rsf ? { text: `#${v.rsf.rank}`, tip: `無國界記者 ${yearOf('rsf')}：第 ${v.rsf.rank} 名，${v.rsf.score} 分` } : { text: null, tip: none('無國界記者', 'rsf') },
    v.hf ? { text: v.hf.score.toFixed(1), tip: `傳統基金會 ${yearOf('hf')}：${v.hf.score} 分，${HF_LABEL[v.hf.cat]}` } : { text: null, tip: none('傳統基金會', 'hf') },
  ].map((x) => ({ cls: '', ...x }))
})

// 排序用的數字（照 INDS 的順序）：沒評的是 null。政體同一類時再比自由民主指數；體制＝第幾類；新聞自由用分數（越高越自由）
export const indValues = memo((key) => {
  const v = indOf(key), y = latest(v.row), ly = latest(v.ldi)
  const ldi = ly != null ? v.ldi[ly] : null
  return [y != null ? v.row[y] + (ldi ?? 0) / 10 : null, govOf(key)?.cat ?? null, ldi, v.eiu?.score ?? null, v.fh?.score ?? null, v.rsf?.score ?? null, v.hf?.score ?? null]
})

// 指標地圖用的數字：第 i 項在 year 那一年的值（V-Dem 兩項逐年，其他只有最新一年；分類的＝第幾類）；沒有資料＝null
export function indAt(key, i, year) {
  const v = indOf(key)
  return [v.row?.[year], govOf(key)?.cat, v.ldi?.[year], v.eiu?.score, v.fh?.score, v.rsf?.score, v.hf?.score][i] ?? null
}

// V-Dem 每年的政體（編年表的政體色帶）：連續同一類合成一段 [起年, 迄年+1, 類]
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
