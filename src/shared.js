// 編年表、地圖兩個分頁共用的：資料、每個國家的任期（連任合成一段）、大事、照片、資訊卡的內容
import H from './data/world.json'
import PARTIES from './data/parties.json'
import { EVENTS } from './events.js'
import { partyColor } from './partyColors.js'
import { LEAN_LABEL, colorOf, sameRun, tagsOf, yr, ymd } from './parties.js'

export { H }
export const zhwiki = (title) => `https://zh.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`
export const enwiki = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`

// 同一人連任合成一格
export function lines(terms) {
  const out = []
  for (const t of terms) {
    const last = out.at(-1)
    const renew = t.renew ?? [] // 同一筆裡的連任（新一屆）就任日
    if (last && sameRun(last, t)) last.end = t.end, last.cuts.push(t.start, ...renew)
    else out.push({ ...t, cuts: [...renew] })
  }
  return out
}
// 國家（照地區排）；每一段任期記著是哪一國
export const COUNTRIES = H.countries.map((c) => ({ ...c, runs: lines(c.terms.map((t) => ({ ...t, end: t.end ?? H.until, now: !t.end, country: c.key }))) }))
export const BY_KEY = Object.fromEntries(COUNTRIES.map((c) => [c.key, c]))
// 各光譜幾人次（同一人連任算一次）
export const count = (() => {
  const out = {}
  for (const c of COUNTRIES) for (const t of c.runs) out[t.lean ?? 'null'] = (out[t.lean ?? 'null'] ?? 0) + 1
  return out
})()

// 現任＝資料截止日（今天）在任期裡
export const isNow = (t) => t.start <= H.asOf && H.asOf < t.end
export const termTags = (t) => [...tagsOf(t), isNow(t) && '現任'].filter(Boolean)
export const endOf = (t) => (t.now || t.end === H.until ? '現任' : ymd(t.end))
// 點了開的網址：中文維基有條目就開中文，沒有開英文
export const termUrl = (t) => {
  const p = H.people[t.en]
  return p?.zh ? zhwiki(p.zh) : t.en ? enwiki(t.en) : `https://zh.wikipedia.org/w/index.php?search=${encodeURIComponent(t.name)}`
}
export const countryUrl = (c) => zhwiki(c.zhwiki || c.zh)

// 時間範圍：二戰結束 → H.until（明年底）
export const Y0 = yr(H.start), Y1 = yr(H.until), NOW = yr(H.asOf)
export function fromYr(v) {
  const y = Math.floor(v), ms = Date.UTC(y, 0, 1) + (v - y) * (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1))
  return new Date(Math.round(ms / 864e5) * 864e5).toISOString().slice(0, 10)
}
export const cutsOf = (dates, a, b) => dates.map((d) => yr(d) - Y0 - a).filter((v) => v > 0 && v < b - a)
// 大事（照時間排）
export const EVS = EVENTS.map((e) => ({ ...e, y: yr(e.date) - Y0, tip: `${ymd(e.date)}　${e.label}${e.note ? `：${e.note}` : ''}` })).filter((e) => e.y >= 0 && e.y < Y1 - Y0).sort((a, b) => a.y - b.y)

// ── 國旗（flag-icons 套件，打包進網站）：國家代碼 → 圖片網址
const FLAGS = import.meta.glob('../node_modules/flag-icons/flags/4x3/*.svg', { eager: true, query: '?url', import: 'default' })
export const flagOf = (key) => FLAGS[`../node_modules/flag-icons/flags/4x3/${key}.svg`]

// ── 照片：英文維基條目主圖的縮圖（scripts/build_data.py 查好存在 H.people）
export const photos = Object.fromEntries(Object.entries(H.people).filter(([, w]) => w.photo).map(([t, w]) => [t, w.photo]))
export const loadPhotos = () => {}
// 黨徽（scripts/build_parties.py）：國家代碼＋黨名 → 圖片網址
export const partyLogo = (country, party) => PARTIES[`${country}|${party}`]?.logo

// ── 資訊卡的內容
export function span(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number)
  const m = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0)
  return m < 1 ? '不到 1 個月' : `${m >= 12 ? `${Math.floor(m / 12)} 年` : ''}${m % 12 ? ` ${m % 12} 個月` : ''}`.trim()
}
// 生卒、歲數：’27.06.10-’13.04.13 (85歲)
export function life(key) {
  const w = H.people[key]
  if (!w?.born && !w?.died) return ''
  const day = (d) => (d ? ymd(d) : '')
  let age = ''
  if (w.born) {
    const end = w.died ?? H.asOf, exact = w.born.length > 4 && end.length > 4
    const n = +end.slice(0, 4) - +w.born.slice(0, 4) - (exact && end.slice(5) < w.born.slice(5) ? 1 : 0)
    age = ` (${exact ? '' : '約'}${n}歲)`
  }
  return `${day(w.born)}-${day(w.died)}${age}`
}
export function tipPos(e) {
  const pos = e.clientX > innerWidth - 320 ? { right: `${innerWidth - e.clientX + 14}px` } : { left: `${e.clientX + 16}px` }
  return Object.assign(pos, e.clientY > innerHeight - 210 ? { bottom: `${innerHeight - e.clientY + 12}px` } : { top: `${e.clientY + 18}px` })
}
// 領導人的卡片（t＝runs 裡的一段）
export function termTip(t, pos) {
  const c = BY_KEY[t.country], end = t.end < H.asOf ? t.end : H.asOf
  return { pos, name: t.name, tags: termTags(t), color: colorOf(t), lean: t.lean ? LEAN_LABEL[t.lean] : '無左右', party: t.party ?? '', pcolor: partyColor(t.country, t.party, t.pcolor), plogo: partyLogo(t.country, t.party), unit: `${c.zh}${t.office || c.office || ''}`,
    from: ymd(t.start), to: endOf(t), dur: span(t.start, end), terms: t.cuts.length + 1, photo: photos[t.en], life: life(t.en), url: termUrl(t), note: t.note ?? '' }
}

// ── 民主／自由指標（scripts/build_indicators.py）：目前民主或威權、各項指數、資料來源
import IND from './data/indicators.json'
export const SOURCES = IND.sources
export const indOf = (key) => IND.countries[key] ?? {}
// V-Dem 政體分類（Regimes of the World）
export const ROW_LABEL = ['封閉威權', '選舉威權', '選舉民主', '自由民主']
export const EIU_LABEL = { full: '完全民主', flawed: '部分民主', hybrid: '混合政體', auth: '威權' }
export const FH_LABEL = { F: '自由', PF: '部分自由', NF: '不自由' }
export const HF_LABEL = { free: '自由', mostly: '大致自由', moderately: '中等自由', unfree: '大致不自由', repressed: '受壓制' }
const latest = (o) => (o ? Object.keys(o).sort().at(-1) : null)
// 國名下面那一個字：民主／威權（判斷依據：V-Dem 最新一年；沒評的用 EIU，再沒有用自由之家）
export function regimeNow(key) {
  const v = indOf(key), n = v.now
  if (!n) return null
  const y = latest(v.row)
  const detail = n.by === 'vdem' ? `V-Dem ${y}：${ROW_LABEL[v.row[y]]}` : n.by === 'eiu' ? `EIU 2025：${EIU_LABEL[v.eiu.type]}` : n.by === 'fh' ? `自由之家 2026：${FH_LABEL[v.fh.status]}` : n.note
  return { demo: n.demo, label: n.demo ? '民主' : '威權', detail }
}
// 一國的所有指標（資訊卡、水平模式用）：[簡稱, 值, 說明]；沒評的是 null
export function indicators(key) {
  const v = indOf(key), y = latest(v.row), ly = latest(v.ldi)
  return [
    ['政體', y != null ? ROW_LABEL[v.row[y]] : null, `V-Dem 政體分類 ${y ?? ''}`, 'vdem'],
    ['自由民主', ly ? v.ldi[ly].toFixed(2) : null, `V-Dem 自由民主指數 ${ly ?? ''}（0–1）`, 'vdem'],
    ['EIU', v.eiu ? v.eiu.score.toFixed(2) : null, v.eiu ? `EIU 民主指數 2025：${v.eiu.score}／10，第 ${v.eiu.rank} 名，${EIU_LABEL[v.eiu.type]}` : 'EIU 民主指數 2025：未評比', 'eiu'],
    ['自由度', v.fh ? String(v.fh.score) : null, v.fh ? `自由之家 2026：${v.fh.score}／100，${FH_LABEL[v.fh.status]}` : '自由之家 2026：未評比', 'fh'],
    ['新聞自由', v.rsf ? `#${v.rsf.rank}` : null, v.rsf ? `無國界記者 2026：第 ${v.rsf.rank} 名，${v.rsf.score} 分` : '無國界記者 2026：未評比', 'rsf'],
    ['經濟自由', v.hf ? v.hf.score.toFixed(1) : null, v.hf ? `傳統基金會 2026：${v.hf.score} 分，${HF_LABEL[v.hf.cat]}` : '傳統基金會 2026：未評比', 'hf'],
  ]
}
// V-Dem 每年的政體（水平模式每一列下面那一條）：連續同一類合成一段 [起年, 迄年+1, 類]
export function regimeRuns(key) {
  const row = indOf(key).row
  if (!row) return []
  const out = []
  for (const y of Object.keys(row).map(Number).sort((a, b) => a - b)) {
    const v = row[y], last = out.at(-1)
    if (last && last[2] === v && last[1] === y) last[1] = y + 1
    else out.push([y, y + 1, v])
  }
  return out
}
// 國家的資訊卡：目前民主或威權、各項指標（每一行註明出處）、點了開維基
export function countryTip(key, pos) {
  const c = BY_KEY[key], r = regimeNow(key)
  return { pos, plain: true, name: c.zh, tags: r ? [r.label] : [], unit: r ? `目前：${r.detail}` : '目前：未評比', url: countryUrl(c),
    rows: indicators(key).map(([, v, d]) => (v == null && !d.includes('未評比') ? `${d}：未評比` : d)),
    src: '來源：' + Object.values(SOURCES).map((s) => s.by.replace(/（.*）|，.*$/, '')).join('、') }
}
// 排序用的數字（跟 indicators() 同一個順序）：沒評的是 null。政體同一類時再比自由民主指數；新聞自由用分數（越高越自由）
export function indValues(key) {
  const v = indOf(key), y = latest(v.row), ly = latest(v.ldi)
  const ldi = ly ? v.ldi[ly] : null
  return [y != null ? v.row[y] + (ldi ?? 0) / 10 : null, ldi, v.eiu?.score ?? null, v.fh?.score ?? null, v.rsf?.score ?? null, v.hf?.score ?? null]
}
// 各國歷任領導人的出處（scripts/build_sources.py）：中文維基有條目開中文，沒有開英文
import SRC from './data/sources.json'
export const SRC_OF = SRC
export function leaderSrc(key) {
  const s = SRC[key] ?? {}, c = BY_KEY[key]
  // 中文條目名用資料裡的（台灣用字）；英文條目由中文條目的跨語言連結找到
  return { site: '維基百科', title: c.zhwiki || c.zh, url: countryUrl(c), en: s.en, enUrl: s.en && enwiki(s.en), file: s.file }
}
// 有沒有多黨選舉：V-Dem 政體分類最新一年，封閉威權＝沒有（一黨專政、君主專制、軍政府、沒有選舉）；
// 選舉威權、選舉民主、自由民主＝有。V-Dem 沒評的國家用自由之家（不自由＝沒有）；都沒有＝null
export function hasElections(key) {
  const v = indOf(key), y = latest(v.row)
  if (y != null) return v.row[y] >= 1
  if (v.fh) return v.fh.status !== 'NF'
  return key === 'va' ? false : null
}
