<template>
  <!-- 資料分頁：上面是整體的資料來源，下面一張表列出每一國的出處（歷任領導人的條目、查核紀錄）和各項民主／自由指標 -->
  <div class="pane">
    <ToolBar>
      <ModeTabs />
      <div class="vr"></div>
      <input v-model="q" type="search" class="form-control form-control-sm dq" placeholder="搜尋國家、地區、職位" aria-label="搜尋" />
      <span class="cnt">{{ rows.filter((r) => !r.group).length }} 國</span>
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

      <!-- 每一國的出處與指標：樣式跟編年表的水平模式一樣（欄名兩行：名稱＋來源；照地區排時每一區前面一列） -->
      <table class="dtable">
        <thead>
          <tr>
            <th v-for="[k, l, t, sub] in COLS" :key="k" :class="{ on: sort.k === k, num: NUM.has(k), opt: OPT.has(k), cname: k === 'name' }" :title="`${t}\n點一下排序；再點反過來；第三次回到照地區排`" @click="sortBy(k)"><b>{{ l }}<i class="arr">{{ sort.k === k ? (sort.desc ? '▼' : '▲') : '' }}</i></b><small>{{ sub || '&nbsp;' }}</small></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="r in rows" :key="r.key">
            <tr v-if="r.group" class="grp"><td class="cname" :colspan="2"><b>{{ r.group }}</b><small>{{ r.n }} 國</small></td><td :colspan="COLS.length - 2"></td></tr>
            <tr v-else>
              <td class="cname"><span class="cn"><img v-if="flagOf(r.key)" class="flag" :src="flagOf(r.key)" alt="" /><a :href="countryUrl(r.c)" target="_blank" rel="noopener">{{ r.c.zh }}</a><i v-if="r.reg" class="reg" :class="r.reg.demo ? 'demo' : 'auto'" :title="r.reg.detail">{{ r.reg.label }}</i></span></td>
              <td class="opt">{{ r.c.office }}</td>
              <td class="num opt">{{ r.n }}</td>
              <td class="src"><a :href="r.src.url" target="_blank" rel="noopener" :title="r.src.title">{{ r.src.title }}</a><a v-if="r.src.en" class="en" :href="r.src.enUrl" target="_blank" rel="noopener" :title="`英文維基：${r.src.en}`">EN</a></td>
              <td class="opt ctr"><a v-if="r.src.file" :href="`${REPO}/blob/main/data/verify/${r.src.file}.md`" target="_blank" rel="noopener" :title="`查核紀錄：data/verify/${r.src.file}.md`">查核</a></td>
              <td v-for="(x, i) in r.ind" :key="i" class="ind" :class="CLS[x[1]]" :title="x[2]">{{ x[1] ?? '—' }}</td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import ModeTabs from './ModeTabs.vue'
import ToolBar from './ToolBar.vue'
import { COUNTRIES, SOURCES, countryUrl, flagOf, indValues, indicators, leaderSrc, regimeNow } from './shared.js'

const REPO = 'https://github.com/szfftz/world-regime'
// [欄, 名稱, 說明, 第二行小字（來源）]
const COLS = [
  ['name', '國家', '國名：點了開維基百科；後面是目前民主／威權', '目前民主／威權'], ['office', '畫的職位', '這一國畫的是哪一個職位（實際掌權者）'], ['n', '任數', '1945 年起的任期數（同一人連任算一次）'],
  ['src', '歷任資料出處', '職位的維基百科條目（中文；EN＝英文）', '維基百科'], ['file', '查核', '獨立查核的紀錄檔', 'GitHub'],
  [0, '政體', 'V-Dem 政體分類，最新一年', 'V-Dem'], [1, '自由民主', 'V-Dem 自由民主指數（0–1）', 'V-Dem'], [2, '民主指數', 'EIU 民主指數 2025（0–10）', 'EIU'], [3, '自由度', '自由之家 2026（0–100）', '自由之家'], [4, '新聞自由', '無國界記者 2026（名次）', '無國界記者'], [5, '經濟自由', '傳統基金會 2026（0–100）', '傳統基金會'],
]
const CLS = { 封閉威權: 'auto2', 選舉威權: 'auto1', 選舉民主: 'demo1', 自由民主: 'demo2' } // 政體的字色（跟編年表一樣）
const NUM = new Set(['n', 0, 1, 2, 3, 4, 5])
const OPT = new Set(['office', 'n', 'file']) // 手機版面不顯示的欄
const ZH = new Intl.Collator('zh-Hant-TW-u-co-stroke')
const ALL = COUNTRIES.map((c, i) => ({ key: c.key, c, i, n: c.runs.length, src: leaderSrc(c.key), reg: regimeNow(c.key), ind: indicators(c.key), val: indValues(c.key) }))

const q = ref('')
const sort = reactive({ k: null, desc: true })
function sortBy(k) {
  const num = NUM.has(k)
  if (sort.k !== k) sort.k = k, sort.desc = num
  else if (sort.desc === num) sort.desc = !sort.desc
  else sort.k = null
}
const keyOf = (r, k) => (typeof k === 'number' ? r.val[k] : k === 'name' ? r.c.zh : k === 'office' ? r.c.office : k === 'n' ? r.n : k === 'src' ? r.src.title : k === 'file' ? r.src.file : null)
const rows = computed(() => {
  const s = q.value.trim()
  let list = s ? ALL.filter((r) => [r.c.zh, r.c.region, r.c.office, r.key, r.src.title, r.src.en].some((v) => v?.includes(s))) : ALL
  // 照地區排：每一區前面一列（地區名、幾國）
  if (sort.k == null) {
    const out = []
    for (const r of list) {
      if (out.at(-1)?.c?.region !== r.c.region) out.push({ key: 'g-' + r.c.region, group: r.c.region, n: list.filter((x) => x.c.region === r.c.region).length })
      out.push(r)
    }
    return out
  }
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
/* 上下左右都在這裡捲：欄名固定在上面、國名固定在左邊（捲動區本身不留 padding，固定的欄名才會貼齊上緣） */
.dscroll { flex: 1; min-height: 0; min-width: 0; overflow: auto; background: var(--bg); }
.srcs { position: sticky; left: 0; max-width: min(72em, 100vw); padding: 14px 16px 12px; font-size: 13px; line-height: 1.6; }
.srcs h2 { margin: 0 0 6px; font-size: 15px; font-weight: 600; }
.srcs ul { margin: 0 0 6px; padding-left: 1.2em; }
.srcs .dim { margin: 0; color: var(--dim); font-size: 12px; }
.srcs a, .dtable a { color: var(--accent); text-decoration: none; }
.srcs a:hover, .dtable a:hover { text-decoration: underline; }

/* 表格：跟編年表一樣的格線、欄名列（白底、兩行）、地區列 */
.dtable { min-width: 100%; border-collapse: separate; border-spacing: 0; border-top: 1px solid var(--grid-strong); font-size: 12px; line-height: 1.3; }
.dtable th { position: sticky; top: 0; z-index: 2; height: 40px; padding: 4px 8px; background: var(--chrome); border-bottom: 1px solid var(--grid-strong); border-right: 1px solid var(--grid); text-align: center; white-space: nowrap; vertical-align: middle; cursor: pointer; user-select: none; }
.dtable th b { display: block; font-weight: 600; }
.dtable th small { display: block; color: var(--dim); font-size: 10px; font-weight: 400; }
.dtable th:hover b, .dtable th.on b { color: var(--accent); }
.dtable th .arr { margin-left: 1px; font-style: normal; font-size: 0.75em; }
.dtable td { height: 34px; padding: 0 8px; border-bottom: 1px solid var(--grid); border-right: 1px solid var(--grid); background: var(--bg); white-space: nowrap; vertical-align: middle; }
.dtable tbody tr:not(.grp):hover td { background: color-mix(in srgb, var(--bg), var(--text) 5%); }
.dtable .num { text-align: right; font-variant-numeric: tabular-nums; }
.dtable .ctr { text-align: center; }
/* 國家：固定在左邊；國旗、國名、目前民主／威權排成一行 */
.dtable .cname { position: sticky; left: 0; z-index: 1; min-width: 150px; text-align: left; border-right-color: var(--grid-strong); }
.dtable th.cname { z-index: 3; }
.dtable .cn { display: flex; align-items: center; gap: 6px; }
.dtable .cn a { color: var(--text); font-weight: 600; font-size: 13px; }
.dtable .flag { width: 1.4em; height: 1.05em; border-radius: 2px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15); }
.dtable .reg { margin: 0 0 0 auto; font-size: 10px; white-space: nowrap; }
/* 歷任資料出處：中文條目＋小小的 EN */
.dtable .src a:first-child { display: inline-block; max-width: 18em; overflow: hidden; text-overflow: ellipsis; vertical-align: middle; }
.dtable .en { margin-left: 6px; padding: 0 4px; border: 1px solid var(--line); border-radius: 4px; color: var(--muted); font-size: 10px; vertical-align: middle; }
/* 指標：置中、等寬數字；政體上色（跟編年表一樣） */
.dtable .ind { min-width: 58px; text-align: center; font-variant-numeric: tabular-nums; }
.dtable .demo2 { color: #2e8b57; font-weight: 600; }
.dtable .demo1 { color: #4fae7c; }
.dtable .auto1 { color: #c07a32; }
.dtable .auto2 { color: #a0522d; font-weight: 600; }
/* 地區列 */
.dtable .grp td { height: 30px; background: color-mix(in srgb, var(--bg), var(--text) 5%); border-top: 1px solid var(--grid-strong); }
.dtable .grp b { margin-right: 6px; font-weight: 600; }
.dtable .grp small { color: var(--dim); }
@media (max-width: 720px) {
  .srcs { padding: 10px 10px 8px; font-size: 12px; }
  .dq { width: 9em; }
  .dtable th, .dtable td { padding: 0 6px; }
  .dtable .cname { min-width: 120px; }
  .dtable .opt { display: none; }
}
</style>
