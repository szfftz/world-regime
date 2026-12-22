// 資料檢查（npm run check）：不連網，只讀 src/data/*.json 和程式裡的對照表。
// 有錯（!!）就列出來、結束碼 1；其他是統計，給人看有沒有怪怪的。改了資料、跑過 build:data 之後跑一次
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const J = (p) => JSON.parse(read(p))
const H = J('src/data/world.json'), IND = J('src/data/indicators.json'), PAR = J('src/data/parties.json'), SRC = J('src/data/sources.json'), GOV = J('src/data/systems.json')

const errors = [], info = []
const bad = (...a) => errors.push(a.join(' '))
const say = (...a) => info.push(a.join(' '))
const DAY = /^\d{4}-\d{2}-\d{2}$/
const valid = (d) => DAY.test(d) && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d
const LEANS = ['fl', 'l', 'cl', 'c', 'cr', 'r', 'fr']

// ── 國家、任期
const keys = new Set(H.countries.map((c) => c.key))
if (keys.size !== H.countries.length) bad('國家代碼重複')
if (!valid(H.start) || !valid(H.asOf) || !valid(H.until)) bad('起訖日格式', H.start, H.asOf, H.until)
let terms = 0, noEn = 0
for (const c of H.countries) {
  for (const f of ['key', 'region', 'iso3', 'zh', 'office', 'zhwiki']) if (!c[f]) bad('國家缺', f, c.key)
  const ts = c.terms
  if (!ts.length) { bad('沒有任期', c.key); continue }
  terms += ts.length
  // 第一任：1945-09-02 那天在任（start 不晚於起點），或之後才成立的國家從成立日開始
  if ((ts[0].end ?? '9') <= H.start) bad('第一任在起點之前就結束了', c.key, ts[0].name)
  ts.forEach((t, i) => {
    const at = `${c.key} ${t.name} ${t.start}`
    if (!t.name) bad('沒有名字', at)
    if (!valid(t.start)) bad('就任日格式', at)
    if (t.end != null && !valid(t.end)) bad('卸任日格式', at, t.end)
    if (t.end != null && t.end <= t.start) bad('卸任不晚於就任', at)
    if (t.start > H.asOf) bad('就任日在資料截止日之後', at)
    const last = i === ts.length - 1
    if (last ? t.end != null && t.end <= H.asOf : t.end == null) bad(last ? '最後一任在截止日前就結束了' : '中間的任期沒有卸任日', at)
    if (t.lean != null && !LEANS.includes(t.lean)) bad('左右光譜代號', at, t.lean)
    if (t.pcolor && !/^#[0-9a-fA-F]{6}$/.test(t.pcolor)) bad('黨色格式', at, t.pcolor)
    if (t.mil && !t.auth) bad('軍政府卻沒有標非民主', at)
    for (const d of t.renew ?? []) if (!(valid(d) && t.start < d && (t.end == null || d < t.end))) bad('連任日不在任期裡', at, d)
    if (!t.en) noEn++
    const n = ts[i + 1]
    if (n && t.end !== n.start) bad(t.end > n.start ? '任期重疊' : '任期中間有空檔', at, '→', n.name, n.start)
  })
}
say(`國家 ${H.countries.length}、任期 ${terms}（沒有英文條目 ${noEn}）、人物 ${Object.keys(H.people).length}；${H.start} – ${H.asOf}`)
const late = H.countries.filter((c) => c.terms[0].start > H.start)
say(`起點那天已經存在 ${H.countries.length - late.length} 國；之後才成立 ${late.length} 國`)

// ── 人物
const ens = new Set(H.countries.flatMap((c) => c.terms.map((t) => t.en).filter(Boolean)))
for (const [k, p] of Object.entries(H.people)) {
  for (const f of ['born', 'died']) if (p[f] && !/^\d{4}(-\d{2}-\d{2})?$/.test(p[f])) bad('人物日期格式', k, f, p[f])
  if (p.born && p.died && p.died < p.born) bad('卒年早於生年', k)
}
say(`有英文條目但沒有人物資料（沒有照片、生卒）${[...ens].filter((k) => !H.people[k]).length} 人`)

// ── 指標
for (const k of keys) if (!IND.countries[k]) bad('指標缺國家', k)
for (const [k, v] of Object.entries(IND.countries)) {
  if (!keys.has(k)) bad('指標多出國家', k)
  for (const [y, r] of Object.entries(v.row ?? {})) if (![0, 1, 2, 3].includes(r)) bad('V-Dem 政體值', k, y, r)
  for (const [y, r] of Object.entries(v.ldi ?? {})) if (!(r >= 0 && r <= 1)) bad('自由民主指數值', k, y, r)
  if (v.eiu && !(v.eiu.score >= 0 && v.eiu.score <= 10)) bad('EIU 值', k)
  if (v.fh && !(v.fh.score >= 0 && v.fh.score <= 100)) bad('自由之家值', k)
  if (v.rsf && !(v.rsf.rank >= 1)) bad('無國界記者名次', k)
  if (v.hf && !(v.hf.score >= 0 && v.hf.score <= 100)) bad('傳統基金會值', k)
}
const years = Object.values(IND.countries).flatMap((v) => Object.keys(v.row ?? {}).map(Number))
say(`V-Dem 政體 ${Math.min(...years)}–${Math.max(...years)}；沒有 V-Dem 的 ${[...keys].filter((k) => !IND.countries[k]?.row).length} 國`)

// ── 政府體制
const CODES = ['pres', 'pres-pm', 'semi-pp', 'semi-pm', 'exec-i', 'exec-d', 'parl-d', 'parl-i', 'dir', 'ai', 'cmon', 'smon', 'amon', 'theo-p', 'theo', 'one', 'mil', 'prov']
for (const k of keys) if (!GOV.countries[k]) bad('體制缺國家', k)
for (const [k, v] of Object.entries(GOV.countries)) if (!keys.has(k) || !CODES.includes(v)) bad('體制代號', k, v)

// ── 黨徽、出處
const pk = new Set(H.countries.flatMap((c) => c.terms.map((t) => `${c.key}|${t.party}`)))
const orphans = Object.keys(PAR).filter((k) => !pk.has(k))
if (orphans.length) bad('黨徽對不到任何任期', orphans.slice(0, 5).join('；'))
say(`政黨 ${Object.keys(PAR).length}（沒有黨徽 ${Object.values(PAR).filter((p) => !p.logo).length}）`)
for (const k of keys) if (!SRC[k]) bad('出處缺國家', k)

// ── 程式裡的對照表
const mv = read('src/MapView.vue')
const NAME = Function(`return ${mv.match(/const NAME = (\{.*\})/)[1]}`)()
const onMap = new Set(Object.values(NAME))
for (const k of onMap) if (!keys.has(k)) bad('地圖名稱對照有不存在的國家', k)
const POINT = Object.keys(Function(`return ${mv.match(/const POINT = (\{.*?\})\n/)[1]}`)())
for (const k of keys) if (!onMap.has(k) && !POINT.includes(k)) bad('國家不在地圖上', k)
const anchors = [...mv.match(/const ANCHOR = \{(.*)\}/)[1].matchAll(/(\w+): \[/g)].map((m) => m[1])
for (const k of anchors.filter((k, i) => anchors.indexOf(k) !== i)) bad('ANCHOR 重複', k)
const cp = read('src/CountryPicker.vue')
for (const m of cp.matchAll(/has\('([a-z ]+)'/g)) {
  const list = m[1].split(' ')
  for (const k of list) if (!keys.has(k)) bad('國家群組有不存在的國家', k)
  if (new Set(list).size !== list.length) bad('國家群組有重複', m[1].slice(0, 30))
}
const short = read('src/shortNames.js').match(/export const SHORT = \{([\s\S]*?)\n\}/)[1]
for (const m of short.matchAll(/(\w+): '/g)) if (!keys.has(m[1])) bad('簡稱有不存在的國家', m[1])
const evs = [...read('src/events.js').matchAll(/date: '([\d-]+)'/g)].map((m) => m[1])
for (const [i, d] of evs.entries()) {
  if (!valid(d) || d < H.start || d > H.asOf) bad('大事日期', d)
  if (i && d < evs[i - 1]) bad('大事沒有照時間排', evs[i - 1], d)
}

console.log(info.map((x) => `  ${x}`).join('\n'))
if (errors.length) {
  console.error(`\n!! ${errors.length} 個問題：\n${errors.map((x) => `  ${x}`).join('\n')}`)
  process.exit(1)
}
console.log('\n✓ 沒有問題')
