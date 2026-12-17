<template>
  <!-- 資料分頁：上面是整體的資料來源，下面一張表列出每一國的出處（歷任領導人的條目、查核紀錄）和各項民主／自由指標 -->
  <div class="pane">
    <ToolBar>
      <ModeTabs />
      <div class="vr"></div>
      <input v-model="q" type="search" class="form-control form-control-sm dq" placeholder="搜尋國家、地區、職位" aria-label="搜尋" />
      <span class="cnt">{{ rows.length }} 國</span>
    </ToolBar>

    <div class="dscroll">
      <section class="srcs">
        <h2>資料來源</h2>
        <ul>
          <li><b>歷任領導人</b>：各國職位的維基百科條目與英文維基百科的歷任列表，逐筆由另一人獨立查核（下表「查核紀錄」）；2025–2026 年的變動另以新聞查證。整理規則見 <a :href="`${REPO}/blob/main/data/SPEC.md`" target="_blank" rel="noopener">SPEC.md</a>、<a :href="`${REPO}/blob/main/data/AGENT_BRIEF.md`" target="_blank" rel="noopener">AGENT_BRIEF.md</a>。</li>
          <li><b>照片、生卒、中文條目名</b>：英文維基百科條目主圖、維基數據（Wikidata）。</li>
          <li><b>黨色</b>：英文維基百科 <a href="https://en.wikipedia.org/wiki/Module:Political_party" target="_blank" rel="noopener">Module:Political party</a>。<b>黨徽</b>：維基數據的黨徽（P154）、維基共享資源。</li>
          <li v-for="(s, k) in SOURCES" :key="k"><b>{{ s.name }}</b>：<a :href="s.url" target="_blank" rel="noopener">{{ s.by }}</a>，{{ s.year }}。</li>
          <li><b>地圖</b>：Natural Earth（world-atlas 1:50m）。<b>國旗</b>：flag-icons。</li>
        </ul>
        <p class="dim">EIU、自由之家、無國界記者、傳統基金會的數字取自英文維基百科整理的表（The Economist Democracy Index、List of freedom indices、World Press Freedom Index）；V-Dem 取自 Our World in Data。「目前」以 V-Dem 最新一年為準，V-Dem 沒評的國家用 EIU，再沒有用自由之家。點欄名排序。</p>
      </section>

      <div class="twrap">
      <table class="dtable">
        <thead>
          <tr>
            <th v-for="[k, l, t] in COLS" :key="k" :class="{ on: sort.k === k, num: NUM.has(k), opt: OPT.has(k), cname: k === 'name' }" :title="t" @click="sortBy(k)">{{ l }}<i class="arr">{{ sort.k === k ? (sort.desc ? '▼' : '▲') : '' }}</i></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.key">
            <td class="cname"><img v-if="flagOf(r.key)" class="flag" :src="flagOf(r.key)" alt="" /><a :href="countryUrl(r.c)" target="_blank" rel="noopener">{{ r.c.zh }}</a></td>
            <td class="opt">{{ r.c.region }}</td>
            <td class="opt">{{ r.c.office }}</td>
            <td class="num opt">{{ r.n }}</td>
            <td><a :href="r.src.url" target="_blank" rel="noopener">{{ r.src.title }}</a><template v-if="r.src.en && r.src.site !== 'Wikipedia'"><br /><a class="en" :href="r.src.enUrl" target="_blank" rel="noopener">{{ r.src.en }}</a></template></td>
            <td class="opt"><a v-if="r.src.file" :href="`${REPO}/blob/main/data/verify/${r.src.file}.md`" target="_blank" rel="noopener">{{ r.src.file }}.md</a></td>
            <td><i v-if="r.reg" class="reg" :class="r.reg.demo ? 'demo' : 'auto'" :title="r.reg.detail">{{ r.reg.label }}</i></td>
            <td v-for="(x, i) in r.ind" :key="i" class="num" :title="x[2]">{{ x[1] ?? '—' }}</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import ModeTabs from './ModeTabs.vue'
import ToolBar from './ToolBar.vue'
import { COUNTRIES, SOURCES, countryUrl, flagOf, indValues, indicators, leaderSrc, regimeNow } from './shared.js'

const REPO = 'https://github.com/szfftz/world-regime'
const COLS = [
  ['name', '國家', '國名：點了開維基百科'], ['region', '地區', ''], ['office', '畫的職位', '這一國畫的是哪一個職位（實際掌權者）'], ['n', '任數', '1945 年起的任期數（同一人連任算一次）'],
  ['src', '歷任資料出處', '職位的維基百科條目（中文、英文）'], ['file', '查核紀錄', '獨立查核的紀錄檔'], ['reg', '目前', '目前民主或威權'],
  [0, '政體', 'V-Dem 政體分類，最新一年'], [1, '自由民主', 'V-Dem 自由民主指數（0–1）'], [2, '民主指數', 'EIU 民主指數 2025（0–10）'], [3, '自由度', '自由之家 2026（0–100）'], [4, '新聞自由', '無國界記者 2026（名次）'], [5, '經濟自由', '傳統基金會 2026（0–100）'],
]
const NUM = new Set(['n', 0, 1, 2, 3, 4, 5])
const OPT = new Set(['region', 'office', 'n', 'file']) // 手機版面不顯示的欄
const ZH = new Intl.Collator('zh-Hant-TW-u-co-stroke')
const ALL = COUNTRIES.map((c, i) => ({ key: c.key, c, i, n: c.runs.length, src: leaderSrc(c.key), reg: regimeNow(c.key), ind: indicators(c.key), val: indValues(c.key) }))

const q = ref('')
const sort = reactive({ k: null, desc: true })
function sortBy(k) {
  const num = NUM.has(k) || k === 'reg'
  if (sort.k !== k) sort.k = k, sort.desc = num
  else if (sort.desc === num) sort.desc = !sort.desc
  else sort.k = null
}
const keyOf = (r, k) => (typeof k === 'number' ? r.val[k] : k === 'name' ? r.c.zh : k === 'region' ? r.i : k === 'office' ? r.c.office : k === 'n' ? r.n : k === 'src' ? r.src.title : k === 'file' ? r.src.file : k === 'reg' ? (r.reg ? +r.reg.demo : null) : null)
const rows = computed(() => {
  const s = q.value.trim()
  let list = s ? ALL.filter((r) => [r.c.zh, r.c.region, r.c.office, r.key, r.src.title, r.src.en].some((v) => v?.includes(s))) : ALL
  if (sort.k == null) return list
  const d = sort.desc ? -1 : 1
  return [...list].sort((a, b) => {
    const x = keyOf(a, sort.k), y = keyOf(b, sort.k)
    if ((x == null) !== (y == null)) return x == null ? 1 : -1
    if (x == null) return a.i - b.i
    return d * (typeof x === 'number' ? x - y : ZH.compare(x, y)) || a.i - b.i
  })
})
</script>

<style scoped>
.pane { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.dq { width: 14em; }
.cnt { color: var(--dim); font-size: 12px; white-space: nowrap; }
.dscroll { flex: 1; min-height: 0; min-width: 0; overflow: auto; padding: 12px 16px 24px; } /* 上下左右都在這裡捲：欄名固定在上面、國名固定在左邊 */
/* 表格比畫面寬：表格自己左右捲，國名那一欄固定在左邊 */

.srcs { position: sticky; left: 0; max-width: min(70em, calc(100vw - 32px)); margin-bottom: 14px; font-size: 13px; line-height: 1.6; }
.srcs h2 { margin: 0 0 6px; font-size: 15px; font-weight: 600; }
.srcs ul { margin: 0 0 6px; padding-left: 1.2em; }
.srcs .dim { color: var(--dim); font-size: 12px; }
.srcs a, .dtable a { color: var(--accent); text-decoration: none; }
.srcs a:hover, .dtable a:hover { text-decoration: underline; }
.dtable { border-collapse: separate; border-spacing: 0; font-size: 12.5px; }
.dtable th { position: sticky; top: 0; z-index: 1; padding: 6px 8px; background: var(--chrome); border-bottom: 1px solid var(--grid-strong); font-weight: 600; text-align: left; white-space: nowrap; cursor: pointer; user-select: none; }
.dtable th:hover, .dtable th.on { color: var(--accent); }
.dtable th .arr { margin-left: 2px; font-style: normal; font-size: 0.75em; }
.dtable td { padding: 4px 8px; border-bottom: 1px solid var(--grid); vertical-align: top; }
.dtable tr:hover td { background: rgba(var(--fg), 0.04); }
.dtable .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dtable .cname { position: sticky; left: 0; z-index: 1; background: var(--bg); white-space: nowrap; font-weight: 600; }
.dtable th.cname { z-index: 2; background: var(--chrome); }
@media (max-width: 720px) {
  .dscroll { padding: 10px 10px 20px; }
  .srcs { max-width: calc(100vw - 20px); }
  .srcs { font-size: 12px; }
  .dq { width: 9em; }
  .dtable { font-size: 12px; }
  .dtable th, .dtable td { padding: 4px 6px; }
  .dtable .opt { display: none; }
}
.dtable .cname a { color: var(--text); }
.dtable .flag { height: 0.95em; margin-right: 0.4em; vertical-align: -0.1em; border-radius: 2px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15); }
.dtable .en { color: var(--muted); font-size: 0.92em; }
.dtable .reg { margin: 0; white-space: nowrap; }
</style>
