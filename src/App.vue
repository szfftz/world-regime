<template>
  <!-- 整頁：標題、分頁的內容（編年表／地圖，切換鈕在各自工具列的最前面）、頁尾的圖例 -->
  <div class="page">
    <header class="bar">
      <!-- 標題在左上；三個分頁（編年表／地圖／資料）在正中間；日／夜切換在右邊 -->
      <h1>{{ TITLE }}<small class="since">{{ SINCE }} 二戰結束至今</small></h1>
      <nav class="tabs" role="tablist" aria-label="分頁">
        <button v-for="[k, l] in TABS" :key="k" type="button" role="tab" class="tab" :class="{ active: mode === k }" :aria-selected="mode === k" @click="setMode(k)">{{ l }}</button>
      </nav>
      <!-- 日／夜模式：顯示的是按下去會變成的那一個 -->
      <button type="button" class="btn btn-sm btn-tb theme" :title="theme === 'dark' ? '切換成日間模式' : '切換成夜間模式'" :aria-label="theme === 'dark' ? '切換成日間模式' : '切換成夜間模式'" @click="toggleTheme">
        <span class="material-symbols-outlined">{{ theme === 'dark' ? 'light_mode' : 'dark_mode' }}</span>
      </button>
    </header>

    <!-- 編年表留著不卸掉（切回來時縮放、捲到哪裡都還在）；地圖第一次點才載入（界線檔比較大） -->
    <Chrono v-show="mode === 'chrono'" :active="mode === 'chrono'" />
    <MapView v-if="mode === 'map'" />
    <DataView v-if="mode === 'data'" />

    <footer class="foot">
      <!-- 圖例：放不下時先換成簡稱（極左、左、中左…）；還是放不下，排不進這一行的就不顯示（右邊的版本、名字比較重要，一定留著） -->
      <div ref="lgs" class="lgs" :class="{ short }">
        <span v-for="l in LEGEND" :key="l.label" class="lg" :title="l.tip"><i :class="l.cls" :style="l.color && { background: l.color }"></i><span class="full">{{ l.label }}</span><span class="abbr">{{ l.abbr }}</span></span>
      </div>
      <span class="credit">
        <!-- 滑鼠移到連結上：網址顯示在這裡（像瀏覽器左下角的狀態列） -->
        <span v-if="hoverUrl" class="hover-url" :title="hoverUrl">{{ hoverUrl }}</span>
        <span class="ver" title="版本">v{{ VERSION }}</span>
        <a href="https://github.com/szfftz" target="_blank" rel="noopener">szfftz</a>
      </span>
    </footer>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Chrono from './Chrono.vue'
import DataView from './DataView.vue'
import Loading from './Loading.vue'
import { COLOR, LEANS, UNKNOWN } from './parties.js'
import { H, count } from './shared.js'
import { ROW_COLOR, ROW_LABEL } from './indicators.js'
import { TABS, look, mode, setMode } from './mode.js'
import { theme, toggleTheme } from './theme.js'

// 地圖分頁第一次打開才載入（界線檔比較大）；載的時候中間顯示「載入中」。頁尾有 margin-top: auto，中間還沒東西的時候也留在最下面，不會跑上來
const MapView = defineAsyncComponent({ loader: () => import('./MapView.vue'), loadingComponent: Loading, delay: 0 })
const TITLE = '全球政權光譜' // 網頁的標題（index.html 的 <title>、載入中的字也要一起改）
const SINCE = H.start.split('-').map(Number).join('.') // 資料從哪一天開始（1945-09-02 二戰結束 → 1945.9.2）
// 頁尾的圖例：左到右七個光譜、無法歸類、威權（斜線）、代理（壓暗）；abbr＝畫面窄的時候用的簡稱
const LEAD_LEGEND = [
  ...LEANS.map((l) => ({ label: l.label, abbr: l.abbr, color: COLOR[l.key], tip: `${l.tip}（${count[l.key] ?? 0} 人次，同一人連任算一次）` })),
  { label: '無左右', abbr: '無', color: UNKNOWN, tip: `沒有左右之分或無法歸類（看守、技術官僚、無意識形態的軍人過渡政權、占領當局等；${count.null ?? 0} 人次）` },
  { label: '威權／軍政府', abbr: '威權', cls: 'noted', tip: '非民主（一黨專政、獨裁、軍政府、君主專制）：那一格的顏色加斜線' },
  { label: '代理', abbr: '代理', cls: 'acting', tip: '代理、看守、臨時：那一格的顏色壓暗' },
]
// 政體（V-Dem 政體分類）的四種顏色
const REGIME_ABBR = ['封閉', '選威', '選民', '自民']
const REGIME_LEGEND = ROW_LABEL.map((label, i) => ({ label, abbr: REGIME_ABBR[i], color: ROW_COLOR[i], tip: `V-Dem 政體分類（Regimes of the World）：${label}` }))
// 編年表政體為主：政體的顏色排前面；只看政體：只有政體；其他（地圖、資料、領導人為主）：領導人的顏色
const LEGEND = computed(() => {
  if (mode.value !== 'chrono' || look.value === 'lead' || look.value === 'leadOnly') return LEAD_LEGEND
  return look.value === 'regimeOnly' ? REGIME_LEGEND : [...REGIME_LEGEND, ...LEAD_LEGEND]
})
// 全名排不排得下：量一次全名那一排總共要多寬，之後寬度變了就比一比
// 滑過的連結網址（<a href>，以及表格上點了會開維基的格子、國名：data-url）
const hoverUrl = ref('')
function onOver(e) {
  const el = e.target.closest?.('a[href], [data-url]')
  const u = el ? el.getAttribute('href') || el.dataset.url : ''
  let d = u
  try { d = decodeURI(u) } catch { /* 網址有不合法的編碼：照原樣顯示 */ }
  hoverUrl.value = u && !u.startsWith('#') ? d : ''
}
const lgs = ref(null), short = ref(false)
let need = 0, ro
function fit() {
  const el = lgs.value
  if (!el?.clientWidth) return
  if (!need && !short.value) need = [...el.children].reduce((w, c) => w + c.offsetWidth, 0) + 12 * (el.children.length - 1)
  short.value = need > el.clientWidth + 0.5
}
// 圖例換了：全名那一排的寬重量
watch(LEGEND, () => { need = 0; short.value = false; nextTick(fit) })
onMounted(() => {
  document.addEventListener('mouseover', onOver)
  ro = new ResizeObserver(fit)
  ro.observe(lgs.value)
  document.fonts?.ready.then(() => { need = 0; short.value = false; requestAnimationFrame(fit) }) // 字型載好後寬度會變：重量
})
onBeforeUnmount(() => { ro?.disconnect(); document.removeEventListener('mouseover', onOver) })
const VERSION = __APP_VERSION__ // package.json 的 version（vite.config.js 的 define）
</script>

<style scoped>
/* 瀏海、圓角、下面的橫條：內容避開（index.html 的 viewport-fit=cover） */
.page { display: flex; flex-direction: column; height: 100%; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); background: var(--chrome); }
/* 標題列：標題靠左、分頁在正中間、日／夜切換靠右 */
.bar { position: relative; flex: none; display: flex; align-items: center; height: 52px; padding: 0 12px; border-bottom: 1px solid var(--line); background: var(--chrome); }
.bar h1 .since { margin-left: 0.6em; color: var(--dim); font-size: 0.72em; font-weight: 500; letter-spacing: 0.02em; }
.bar h1 { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; font-size: 17px; font-weight: 700; line-height: 1.3; letter-spacing: 0.06em; white-space: nowrap; }
.bar .tabs { position: absolute; left: 50%; top: 0; bottom: 0; translate: -50% 0; display: flex; gap: 4px; }
.bar .tab { position: relative; display: flex; align-items: center; padding: 0 20px; border: 0; background: none; color: var(--muted); font: inherit; font-size: 15px; font-weight: 600; letter-spacing: 0.04em; cursor: pointer; transition: color 0.15s; }
.bar .tab:hover { color: var(--text); }
.bar .tab.active { color: var(--accent); }
/* 選中的分頁：下面一條粗線 */
.bar .tab.active::after { content: ''; position: absolute; left: 14px; right: 14px; bottom: -1px; height: 3px; border-radius: 3px 3px 0 0; background: var(--accent); }
.bar .theme { position: absolute; right: 12px; top: 50%; translate: 0 -50%; }
/* 頁尾：圖例（一顆一顆圓角的標籤）、版本、名字 */
.foot { flex: none; margin-top: auto; display: flex; flex-wrap: nowrap; align-items: center; gap: 6px; padding: 6px 12px; border-top: 1px solid var(--line); background: var(--chrome); font-size: 12px; }
/* 圖例那一排：只有一行高，排不進這一行的（換到第二行的）整顆被裁掉＝不顯示 */
.lgs { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 0 12px; height: 22px; overflow: hidden; }
.lgs .abbr, .lgs.short .full { display: none; }
.lgs.short .abbr { display: inline; }
.lgs.short .lg { gap: 4px; }
.lg { flex: none; height: 22px; display: flex; align-items: center; gap: 5px; color: var(--muted); white-space: nowrap; } /* 只有色塊＋字，沒有外面那一圈膠囊 */
.lg i { flex: none; width: 10px; height: 10px; border-radius: 3px; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.15); } /* 細框：中間的偏白色在白底上也看得到 */
.lg i.noted { width: 16px; background: #aeaeb2 repeating-linear-gradient(135deg, rgba(var(--shade), 0.75) 0 2px, transparent 2px 5px); } /* 示範用灰色，不是某一黨 */
.lg i.acting { width: 16px; background: linear-gradient(90deg, #aeaeb2 50%, #68686b 50%); } /* 左：原本的顏色，右：壓暗後 */
.credit { flex: none; display: flex; align-items: center; gap: 8px; margin-left: auto; padding-left: 6px; white-space: nowrap; }
.credit .hover-url { max-width: 42vw; overflow: hidden; text-overflow: ellipsis; color: var(--muted); font-size: 11px; }
.credit .ver { padding: 1px 7px; border: 1px solid var(--line); border-radius: 999px; color: var(--dim); font-size: 11px; font-variant-numeric: tabular-nums; }
.credit a { color: var(--muted); font-weight: 500; }
.credit a:hover { color: var(--accent); }
@media (max-width: 720px) {
  .bar h1 .since { display: none; } /* 手機版面：標題旁邊放不下（會被截成「…」），只留標題；日期仍在網頁標題（分頁上） */
  /* 手機：標題縮小；分頁照樣在正中間，左右留給標題、日／夜切換 */
  .bar { height: 46px; padding: 0 8px; }
  .bar h1 { max-width: calc(50% - 100px); font-size: 12px; letter-spacing: 0; }
  .bar .tab { padding: 0 10px; font-size: 14px; white-space: nowrap; }
  .bar .tab.active::after { left: 8px; right: 8px; }
  /* 圖例排不下：左右滑，不裁掉 */
  .lgs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .lgs::-webkit-scrollbar { display: none; }
}
/* 很窄的手機：標題放不下，讓給分頁（分頁靠左） */
@media (max-width: 359px) {
  .bar h1 { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
  .bar .tabs { left: 4px; translate: none; }
}
/* 手機橫放：標題列、頁尾矮一點，高度留給內容 */
@media (max-height: 480px) {
  .bar { height: 38px; }
  .foot { padding-top: 2px; padding-bottom: 2px; }
}
/* 觸控沒有滑過：點過的連結網址不要留在頁尾 */
@media (hover: none) { .credit .hover-url { display: none; } }
</style>
