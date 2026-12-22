// 編年表、地圖兩個分頁共用的：資料、每個國家的任期（連任合成一段）、大事、照片、資訊卡的內容
import H from './data/world.json'
import PARTIES from './data/parties.json'
import SRC from './data/sources.json'
import { EVENTS } from './events.js'
import { SOURCES, indicators, regimeNow } from './indicators.js'
import { partyColor } from './partyColors.js'
import { LEAN_LABEL, colorOf, sameRun, tagsOf, yr, ymd } from './parties.js'

export { H }
export const zhwiki = (title) => `https://zh.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`
const enwiki = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`

// 同一人連任合成一格（run）；cuts＝中間每一次連任的就任日
function lines(terms) {
  const out = []
  for (const t of terms) {
    const last = out.at(-1)
    const renew = t.renew ?? [] // 同一筆裡的連任（新一屆）就任日
    if (last && sameRun(last, t)) last.end = t.end, last.now = t.now, last.cuts.push(t.start, ...renew)
    else out.push({ ...t, cuts: [...renew] })
  }
  return out
}
// 國家（照地區排）；每一段任期記著是哪一國。還在任的（end 是 null）畫到 H.until，now＝true
// 國家的順序：照地區（scripts/build_data.py 的 REGIONS）；台灣一律排在所屬地區（東亞）的第一個
function taiwanFirst(list) {
  const i = list.findIndex((c) => c.key === 'tw')
  if (i < 0) return list
  const out = list.filter((c) => c.key !== 'tw'), j = out.findIndex((c) => c.region === list[i].region)
  out.splice(j < 0 ? out.length : j, 0, list[i])
  return out
}
export const COUNTRIES = taiwanFirst(H.countries).map((c) => ({ ...c, runs: lines(c.terms.map((t) => ({ ...t, end: t.end ?? H.until, now: !t.end, country: c.key }))) }))
export const BY_KEY = Object.fromEntries(COUNTRIES.map((c) => [c.key, c]))
// 各光譜幾人次（同一人連任算一次）
export const count = (() => {
  const out = {}
  for (const c of COUNTRIES) for (const t of c.runs) out[t.lean ?? 'null'] = (out[t.lean ?? 'null'] ?? 0) + 1
  return out
})()

// 現任＝資料截止日（今天）在任期裡
const isNow = (t) => t.start <= H.asOf && H.asOf < t.end
export const termTags = (t) => [...tagsOf(t), isNow(t) && '現任'].filter(Boolean)
export const endOf = (t) => (t.now ? '現任' : ymd(t.end))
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

// ── 資訊卡：水平模式政體細線（這一國、這幾年、V-Dem 哪一類）
export function stripTip(s, pos) {
  return { pos, plain: true, name: s.zh, tags: [s.label], tagStyle: { background: s.color, color: s.light ? '#1a1a1a' : '#fff' }, unit: `${s.y0}–${s.y1}　V-Dem 政體`, url: s.url }
}
// 國家的資訊卡：目前民主或威權、各項指標（每一行註明出處）、點了開維基
export function countryTip(key, pos) {
  const c = BY_KEY[key], r = regimeNow(key)
  return { pos, plain: true, name: c.zh, tags: r ? [r.label] : [], unit: r ? `目前：${r.detail}` : '目前：未評比', url: countryUrl(c),
    rows: indicators(key).map((x) => x.tip),
    src: '來源：' + Object.values(SOURCES).map((s) => s.by.replace(/（.*）|，.*$/, '')).join('、') }
}
// 各國歷任領導人的出處（scripts/build_sources.py）：中文條目名用資料裡的（台灣用字）；英文條目由中文條目的跨語言連結找到
export function leaderSrc(key) {
  const s = SRC[key] ?? {}, c = BY_KEY[key]
  return { site: '維基百科', title: c.zhwiki || c.zh, url: countryUrl(c), en: s.en, enUrl: s.en && enwiki(s.en), file: s.file }
}
