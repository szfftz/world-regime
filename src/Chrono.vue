<template>
  <!-- 編年表分頁：像試算表——上面一列（國家）、左邊兩欄（年份、世界大事）凍結，其他照一般捲動；上面的工具列：顯示什麼、字級、縮放、操作模式 -->
  <div class="pane">
    <!-- 工具列（Bootstrap 元件、Material Symbols 圖示）：國家、指標、看什麼、顏色、方向、顯示設定、縮放、回到預設 -->
    <ToolBar>
      <CountryPicker />
      <IndPicker v-show="!compact" :items="INDS" :on="indOn" />
      <!-- 看什麼：領導人為主／政體為主／只看一種；顏色：左右色／政黨色（只看政體時沒有領導人的格子，不顯示） -->
      <ChoiceMenu :items="LOOKS" :value="look" :def="LOOK_DEFAULT" icon="layers" title="看什麼：領導人、政體誰當主體，或只看一種" :width="280" @pick="(k) => (look = k)" />
      <ChoiceMenu v-show="look !== 'regimeOnly'" :items="PAINTS" :value="paint" :def="PAINT_DEFAULT" icon="palette" title="領導人格子的顏色" :width="280" @pick="(k) => (paint = k)" />
      <!-- 方向：直向（國家一欄一欄、時間由上往下）／水平（國家一列一列、時間由左往右，左邊放得下各項指標） -->
      <div class="tb-grp" role="radiogroup" aria-label="方向">
        <button v-for="[k, l, t] in DIRS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: dir === k }" :aria-checked="dir === k" :title="t" @click="setDir(k)">{{ l }}</button>
      </div>
      <!-- 顯示：比較少換的設定收在一個選單裡，每一組有標題 -->
      <DropMenu label="顯示" icon="tune" title="顯示設定：國家怎麼標、格子寫什麼、時間方向、字級">
        <div class="dm-row"><span>國家</span>
          <div class="tb-grp" role="radiogroup" aria-label="國家怎麼標"><button v-for="[k, l] in NATIONS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: nation === k }" :aria-checked="nation === k" @click="setNation(k)">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>格子</span>
          <div class="tb-grp" role="radiogroup" aria-label="格子上寫什麼"><button v-for="[k, l, tip] in CONTENTS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: content === k }" :aria-checked="content === k" :title="tip" @click="setContent(k)">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>加上</span>
          <div class="tb-grp" role="group" aria-label="格子上顯示什麼"><button v-for="[k, l] in SHOW" :key="k" type="button" class="btn btn-sm btn-tb" :class="{ active: show[k] }" :aria-pressed="show[k]" @click="show[k] = !show[k]">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>時間</span>
          <div class="tb-grp" role="radiogroup" aria-label="時間方向"><button v-for="[k, l, tip] in ORDERS" :key="l" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: rev === k }" :aria-checked="rev === k" :title="tip" @click="rev = k">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>字級</span>
          <div class="tb-grp" role="group" aria-label="字級">
            <button type="button" class="btn btn-sm btn-tb" title="字小一點" :disabled="fs <= FONTS[0]" @click="fontStep(-1)"><span class="material-symbols-outlined">text_decrease</span></button>
            <button type="button" class="btn btn-sm btn-tb" title="字大一點" :disabled="fs >= FONTS.at(-1)" @click="fontStep(1)"><span class="material-symbols-outlined">text_increase</span></button>
          </div>
        </div>
        <div class="dm-row"><span>操作</span>
          <div class="tb-grp" role="radiogroup" aria-label="操作模式"><button v-for="[k, l, tip] in OPS" :key="l" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: nav === k }" :aria-checked="nav === k" :title="tip" @click="setOp(k)">{{ l }}</button></div>
        </div>
      </DropMenu>
      <div class="tb-grp" role="group" aria-label="縮放">
        <button type="button" class="btn btn-sm btn-tb" title="縮小（-）" :disabled="zT <= MIN_Z" @click="zoomStep(-1)"><span class="material-symbols-outlined">zoom_out</span></button>
        <input type="range" class="form-range" :min="-2" :max="2" step="0.01" :value="Math.log2(zT)" aria-label="縮放" @input="zoomTo(2 ** +$event.target.value)" />
        <button type="button" class="btn btn-sm btn-tb" title="放大（+）" :disabled="zT >= MAX_Z" @click="zoomStep(1)"><span class="material-symbols-outlined">zoom_in</span></button>
        <span class="pct">{{ Math.round(z * 100) }}%</span>
      </div>
      <button type="button" class="btn btn-sm btn-tb" title="縮放 100%、字級、看什麼、顯示項目、方向、排序、操作模式都回到預設（0）" :disabled="isDefault" @click="reset"><span class="material-symbols-outlined">restart_alt</span><span class="lbl">回到預設</span></button>
    </ToolBar>

    <div ref="scroller" class="scroller" :class="{ dragging, nav, hz }" tabindex="0" :style="{ fontSize: `${11 * f}px` }"
      @wheel="onWheel" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @mousemove="onHover" @mouseleave="tip?.pin || (tip = null)" @scroll="tip = null">
      <div class="sheet" :style="{ gridTemplateColumns: `${padX}px ${axisW}px ${cw}px ${padX}px`, gridTemplateRows: `${padY}px ${headH}px ${ch}px ${footH}px ${padY}px` }">
        <!-- 左上角：凍結欄的欄名 -->
        <div v-if="hz" class="corner">
          <!-- 點欄名排序：第一次由高到低（國家：照筆畫），再點一次反過來，第三次回到照地區排 -->
          <div class="head srt" :class="{ on: sort.k === 'name' }" data-sort="name" title="點一下照國名排序；再點反過來；第三次回到照地區排" :style="{ left: 0, width: `${NAME_W * f}px` }"><b>國家<i class="arr">{{ arrow('name') }}</i></b><small>{{ sort.k == null ? '照地區' : '' }}</small></div>
          <div v-for="(d, j) in inds" :key="d.i" class="head ind srt" :class="{ on: sort.k === d.i }" :data-sort="d.i" :title="`${d.title}\n來源：${d.s.by}（${d.s.year}）\n點一下排序（高到低）；再點反過來；第三次回到照地區排`" :style="{ left: `${(NAME_W + j * indW) * f}px`, width: `${indW * f}px` }"><b>{{ d.label }}<i class="arr">{{ arrow(d.i) }}</i></b><a class="src" data-src :href="d.s.url" target="_blank" rel="noopener" :title="`開啟來源：${d.s.by}`">{{ d.s.short }}</a></div>
        </div>
        <div v-else class="corner">
          <div class="head" :style="{ left: 0, width: `${YEAR_W * f}px`, bottom: 'auto', height: `${HEADS_BASE * f}px` }"><b>年</b></div>
          <div v-if="EV_W" class="head" :style="{ left: `${YEAR_W * f}px`, width: `${EV_W * f}px`, bottom: 'auto', height: `${HEADS_BASE * f}px` }"><b>世界大事</b></div>
          <!-- 直向：國名下面每一列一個指標；這裡是列名，點了開來源 -->
          <a v-for="(d, j) in inds" :key="d.i" class="vlab" data-src :href="d.s.url" target="_blank" rel="noopener" :title="`${d.title}\n來源：${d.s.by}（${d.s.year}）`" :style="{ top: `${(HEADS_BASE + j * IND_H) * f}px`, height: `${IND_H * f}px` }"><b>{{ d.label }}</b><small>{{ d.s.short }} {{ d.s.year }}</small></a>
        </div>
        <!-- 上面凍結的那一列：水平＝年份；直向＝地區、國名（點了開維基）、目前民主／威權、各項指標 -->
        <div v-if="hz" class="heads">
          <span v-for="y in ticks" :key="y" class="year" :title="y" :style="{ left: `${yy(y - Y0) * py}px` }">{{ y }}</span>
        </div>
        <div v-else class="heads">
          <!-- 地區：最上面一列，橫跨這一區的每一欄 -->
          <div v-for="g in regionSpans" :key="g.region" class="rband" :title="g.region" :style="{ left: `${g.col * px}px`, width: `${g.n * px}px`, height: `${REG_H * f}px` }"><span>{{ g.region }}</span></div>
          <div v-for="c in cols" :key="c.key" class="head" :class="{ first: c.first }" :style="{ left: `${c.col * px}px`, width: `${px}px`, top: `${REG_H * f}px`, bottom: 'auto', height: `${(HEADS_BASE - REG_H) * f}px` }">
            <b :class="{ stack: nation === 'both' }" :data-c="c.key" :data-url="countryUrl(c)" :data-name="c.zh" :title="c.zh + (c.zhwiki ? `　維基百科：${c.zhwiki}` : '')"><img v-if="nation !== 'name' && flagOf(c.key)" class="flag" :src="flagOf(c.key)" :alt="c.zh" /><template v-if="nation !== 'flag' || !flagOf(c.key)">{{ names[c.key] }}</template></b>
            <i v-if="c.reg" class="reg" :class="c.reg.demo ? 'demo' : 'auto'" :data-c="c.key">{{ c.reg.label }}</i>
          </div>
          <template v-for="c in cols" :key="c.key + 'i'"><span v-for="(d, j) in inds" :key="d.i" class="vind" :class="c.ind[d.i].cls" :data-c="c.key" :title="c.ind[d.i].tip" :style="{ left: `${c.col * px}px`, width: `${px}px`, top: `${(HEADS_BASE + j * IND_H) * f}px`, height: `${IND_H * f}px` }">{{ c.ind[d.i].text ?? '—' }}</span></template>
        </div>
        <!-- 左邊凍結：水平＝地區、國名、各項指標；直向＝年份、世界大事 -->
        <div v-if="hz" class="axis">
          <!-- 地區：照地區排的時候，每一區前面一列 -->
          <div v-for="g in regionRows" :key="g.region" class="rrow" :style="{ top: `${g.col * px}px`, height: `${px}px` }"><b>{{ g.region }}</b><small>{{ g.n }} 國</small></div>
          <div v-for="c in cols" :key="c.key" class="crow" :class="{ first: c.first }" :style="{ top: `${c.col * px}px`, height: `${px}px` }">
            <div class="rname" :style="{ width: `${NAME_W * f}px` }" :data-c="c.key" :data-url="countryUrl(c)" :data-name="c.zh">
              <b :title="c.zh"><img v-if="nation !== 'name' && flagOf(c.key)" class="flag" :src="flagOf(c.key)" :alt="c.zh" /><template v-if="nation !== 'flag' || !flagOf(c.key)">{{ names[c.key] }}</template></b>
              <i v-if="c.reg" class="reg" :class="c.reg.demo ? 'demo' : 'auto'">{{ c.reg.label }}</i>
            </div>
            <span v-for="d in inds" :key="d.i" class="ival" :class="c.ind[d.i].cls" :data-c="c.key" :title="c.ind[d.i].tip" :style="{ width: `${indW * f}px` }">{{ c.ind[d.i].text ?? '—' }}</span>
          </div>
        </div>
        <div v-else class="axis">
          <span v-for="y in ticks" :key="y" class="year" :title="y" :style="{ top: `${yy(y - Y0) * py}px`, width: `${YEAR_W * f}px` }">’{{ String(y).slice(2) }}</span>
          <!-- 大事：日期＋名稱；擠在一起的往下排開，引線指回實際的時間 -->
          <svg v-if="EV_W" class="leads" :style="{ left: `${YEAR_W * f}px` }" width="12" height="1"><path v-for="e in events" :key="e.date + e.label" :class="e.kind" :d="`M1 ${e.p}L${9 * f} ${e.ly}`" /></svg>
          <div v-for="e in (EV_W ? events : [])" :key="e.date + e.label" class="ev" :class="e.kind" :title="e.tip" :style="{ left: `${YEAR_W * f}px`, top: `${e.ly}px`, maxWidth: `${EV_W * f - 2}px` }"><small>{{ ymd(e.date) }}</small>{{ e.label }}</div>
        </div>
        <!-- 格子：一格一人，點了開維基 -->
        <div class="body" :style="{ backgroundSize: hz ? `100% ${px}px` : `${px}px 100%` }">
          <div v-for="y in ticks" :key="y" class="line" :style="{ [hz ? 'left' : 'top']: `${yy(y - Y0) * py}px` }"></div>
          <!-- 今天（資料截止日）：之後是還沒發生的（現任做到 12-25、當選人的任期） -->
          <div class="line today" :title="`今天 ${ymd(H.asOf)}`" :style="{ [hz ? 'left' : 'top']: `${yy(NOW - Y0) * py}px` }"></div>
          <!-- 水平、照地區排：每一區前面那一列的底 -->
          <div v-for="g in regionRows" :key="g.region" class="rrow-b" :style="{ top: `${g.col * px}px`, height: `${px}px` }"></div>
          <!-- 政體（V-Dem 每年，連續同一類合成一段；綠＝民主、褐＝威權，越深越極端）。
               領導人為主：格子邊上（水平＝下緣、直向＝右緣）一條細線，滑過加寬、寫出哪一類；政體為主、只看政體：整格，寫類別和年份 -->
          <template v-if="look === 'lead'"><i v-for="s in regimes" :key="s.id" class="strip" :class="{ light: s.light, v: !hz }" :data-s="s.id" :aria-label="s.tip" :style="stripStyle(s)"><b>{{ s.label }}</b></i></template>
          <div v-for="s in regimeCells" :key="s.id" class="blk rblk" :class="{ light: s.light }" :data-s="s.id" :aria-label="s.tip" :style="s.style">
            <span v-if="s.fit" :style="{ top: `${headH}px`, left: `${axisW}px` }"><b>{{ s.label }}</b><small v-if="s.yr">{{ s.yr }}</small></span>
          </div>
          <!-- b.fit＝這一格放得下什麼（名字、註記、黨名、兩行日期），見 fitOf()；放不下名字就整格不寫字 -->
          <div v-for="b in shown" :key="b.id" class="blk" :class="{ acting: b.t.acting, noted: b.t.auth, light: b.light }" :aria-label="b.tip" :data-i="b.i" :data-url="b.url" :style="b.style">
            <i v-for="c in b.cuts" :key="c" class="cut" :style="cutStyle(b, c)"></i>
            <span v-if="b.fit" :style="{ top: `${headH}px`, left: `${axisW}px` }"><template v-if="content !== 'party'"><b :class="{ wrap: b.fit.wrap }"><template v-for="(p, i) in b.nameParts" :key="i"><wbr v-if="i" />{{ p }}</template></b><em v-for="g in b.fit.tags" :key="g" :class="{ now: g === '現任' }">{{ g }}</em></template><b v-if="b.fit.party" class="pty" :class="{ sub: content === 'both' }"><template v-for="(p, i) in b.partyParts" :key="i"><wbr v-if="i" />{{ p }}</template></b><small v-if="b.fit.d1">{{ b.fit.dates[0] }}</small><small v-if="b.fit.d2">{{ b.fit.dates[1] }}</small></span>
          </div>
        </div>
        <!-- 表格最下面：資料來源。直向＝每一欄（國家）的歷任資料出處；水平＝每一個指標欄的出處，時間那一塊寫領導人、黨色、照片的出處 -->
        <div class="foot-l">
          <template v-if="hz">
            <div class="fcell fname" :style="{ width: `${NAME_W * f}px` }"><b>資料來源</b></div>
            <a v-for="d in inds" :key="d.i" class="fcell" data-src :href="d.s.url" target="_blank" rel="noopener" :title="`${d.s.name}（${d.s.by}）${d.s.year}`" :style="{ width: `${indW * f}px` }">{{ d.s.short }}<small>{{ d.s.year }}</small></a>
          </template>
          <div v-else class="fcell fname"><b>資料來源</b><small>歷任領導人：各國職位的維基百科條目與歷任列表（點下面的條目名開啟）；大事：維基百科</small></div>
        </div>
        <div class="foot-b">
          <div v-if="hz" class="fnote" :style="{ left: `${axisW}px` }">歷任領導人：英文維基百科各國歷任列表，逐筆查核（每一國的出處見「資料」分頁）・黨色：英文維基百科 Module:Political party・照片、黨徽：維基百科、維基共享資源・政體：V-Dem（Our World in Data）</div>
          <template v-else>
            <a v-for="c in cols" :key="c.key" class="fcol" data-src :href="c.src.url" target="_blank" rel="noopener" :title="`${c.zh}的資料來源：${c.src.title}`" :style="{ left: `${c.col * px}px`, width: `${px}px` }"><small>{{ c.src.site }}</small><span>{{ c.src.title }}</span></a>
          </template>
        </div>
      </div>
    </div>

    <TipCard :tip="tip" @close="tip = null" />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import ChoiceMenu from './ChoiceMenu.vue'
import CountryPicker from './CountryPicker.vue'
import DropMenu from './DropMenu.vue'
import IndPicker from './IndPicker.vue'
import TipCard from './TipCard.vue'
import ToolBar from './ToolBar.vue'
import { INDS, ROW_COLOR, ROW_LABEL, SOURCES, indValues, indicators, regimeNow, regimeRuns } from './indicators.js'
import { LOOKS, LOOK_DEFAULT, NATIONS, NATION_DEFAULT, ORDERS, PAINTS, PAINT_DEFAULT, REV_DEFAULT, look, nation, picked, rev } from './mode.js'
import { LEAN_LABEL, colorOf, isLight, yr, ymd } from './parties.js'
import { partyColor } from './partyColors.js'
import { COUNTRIES, EVS, H, NOW, Y0, Y1, countryTip, countryUrl, cutsOf, endOf, flagOf, leaderSrc, partyLogo, photos, stripTip, termTags, termTip, termUrl, tipPos } from './shared.js'
import { breakParts, clearTextCache, dateTextWidth, fitCountryName, textWidth, wrapLines } from './shortNames.js'

const props = defineProps({ active: { type: Boolean, default: true } }) // 這個分頁是不是正在看（藏起來時不收鍵盤）
const YEAR_W = 28 // 年份欄的寬（100%、預設字級時的 px）
// 上面國名那一列的高：國旗、國名一起的時候國旗疊在國名上面，高一點
const REG_H = 20 // 直向：最上面地區那一列的高
const IND_H = 18 // 直向：國名下面每一個指標一列的高
const HEADS_BASE = computed(() => (nation.value === 'both' ? 98 : 78)) // 地區＋國名＋民主／威權
const HEADS = computed(() => HEADS_BASE.value + inds.value.length * IND_H) // 再加上開著的指標，一個一列
const MIN_COL = 50, MIN_YEAR = 12 // 100% 時一欄最少幾 px（放得下三個字的名字＋兩邊的留白）、一年最少幾 px：畫面小就用捲的，不硬擠到看不到
const NARROW = 720 // 畫面比這個窄＝手機版面
const SHORT = 420 // 表格區比這個矮＝手機橫放
const MIN_Z = 0.25, MAX_Z = 4 // 縮放範圍（100%＝整張表剛好放進畫面）
const STOPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4] // ＋／－ 按鈕一次跳一格
const FONTS = [0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2] // 字級（A－／A＋ 一次跳一格）
// 操作模式（nav）：二選一（false＝捲動、true＝滾輪縮放＋拖曳）
const OPS = [[false, '捲動', '捲動模式：滾輪＝一般捲動（預設）'], [true, '縮放拖曳', '縮放拖曳模式：滾輪＝縮放（以游標為中心），按住拖曳＝移動（表的四周可以拖出去）']]
const SHOW = [['time', '時間'], ['photo', '照片']]
const CONTENTS = [['lead', '領導人', '格子上寫領導人'], ['party', '政黨', '格子上寫政黨（開「照片」時是黨徽）'], ['both', '一起', '格子上寫領導人，下面一行寫政黨（預設）']]
const CONTENT_DEFAULT = 'both'
// 方向：直向（預設）／水平
const DIRS = [['v', '直向', '直向：國家一欄一欄、時間由上往下（預設）'], ['h', '水平', '水平：國家一列一列、時間由左往右；左邊列出各項民主／自由指標']]
const DIR_DEFAULT = 'v'
const QUERY = new URLSearchParams(location.search)
const dir = ref(QUERY.get('dir') === 'h' ? 'h' : DIR_DEFAULT) // 網址加 ?dir=h 直接開水平模式
const hz = computed(() => dir.value === 'h')
// 水平模式左邊凍結的欄：國名（下面一行民主／威權）、各項指標一欄一個；上面一列是年份
const NAME_W = 92, TOP_H = 34, MIN_ROW = 36, MIN_YEAR_W = 10

// 水平模式的排序：k＝null（照地區）、'name'（國名筆畫）、0–5（INDS 的第幾個指標）；沒評的一律排最後
const sort = reactive({ k: null, desc: true })
const ZH = new Intl.Collator('zh-Hant-TW-u-co-stroke')
// 點欄名：第一次指標由高到低、國名照筆畫由少到多；再點一次反過來；第三次回到照地區排
function sortBy(k) {
  k = k === 'name' ? 'name' : Number(k)
  if (k !== 'name' && !INDS[k]) return // 不是欄名（網址上亂寫的 ?sort=）：不理
  const first = k !== 'name' // 第一次點的方向（desc）
  if (sort.k !== k) sort.k = k, sort.desc = first
  else if (sort.desc === first) sort.desc = !first
  else sort.k = null
}
// 網址 ?sort=2（第 3 個指標，高到低）、?sort=-2（低到高）、?sort=name
{
  const q = QUERY.get('sort')
  if (q) { const k = q.replace(/^-/, ''); sortBy(k); if (q.startsWith('-')) sortBy(k) }
}
const arrow = (k) => (sort.k === k ? (sort.desc ? '▼' : '▲') : '')
// 國家照地區排（scripts/build_data.py 的 REGIONS），直向一國一欄、水平一國一列；只畫選單（CountryPicker）勾了的國家
const cols = computed(() => {
  let list = COUNTRIES.filter((c) => picked.value.has(c.key))
  const sorted = hz.value && sort.k != null
  if (sorted) {
    const d = sort.desc ? -1 : 1
    if (sort.k === 'name') list = [...list].sort((a, b) => d * ZH.compare(a.zh, b.zh))
    else {
      const val = Object.fromEntries(list.map((c) => [c.key, indValues(c.key)[sort.k]]))
      list = [...list].sort((a, b) => (val[a.key] == null) - (val[b.key] == null) || d * ((val[a.key] ?? 0) - (val[b.key] ?? 0)) || ZH.compare(a.zh, b.zh))
    }
  }
  // 水平、照地區排：每一區前面空一列放地區的名字（col＝第幾欄／列，地區那一列也算）
  let slot = 0
  return list.map((c, i) => {
    const first = !sorted && (i === 0 || list[i - 1].region !== c.region)
    if (first && hz.value) slot++
    return { ...c, col: slot++, first, reg: regimeNow(c.key), ind: indicators(c.key), src: leaderSrc(c.key) }
  })
})
// 量字寬用的字型（跟畫面同一套）。網頁字型載好後字寬會變：fontsV 加一，用到字寬的（國名、格子裡的字）重算
const fontsV = ref(0)
let family
function face() {
  fontsV.value // 只是登記相依：字型載好後重算
  return (family ??= getComputedStyle(document.body).fontFamily)
}
// 國名：欄寬放得下全名就用全名，放不下用簡稱（阿聯、波赫…）；滑過仍看得到全名
const names = computed(() => {
  const size = 11 * f.value * (hz.value ? 1.05 : 1.09), font = `600 ${size}px ${face()}`
  return Object.fromEntries(cols.value.map((c) => {
    // 水平：國旗在國名左邊，佔掉一些寬；直向「一起」國旗疊在國名上面，不佔左右寬
    const width = hz.value ? NAME_W * f.value - 12 - (nation.value !== 'name' && flagOf(c.key) ? 18 * f.value : 0) : px.value - 2
    return [c.key, fitCountryName(c, width, font, hz.value ? 0 : size * 0.02)]
  }))
})
const colOf = computed(() => Object.fromEntries(cols.value.map((c) => [c.key, c.col])))
const paint = ref(PAINT_DEFAULT)
const content = ref(CONTENT_DEFAULT)
// 地區：直向＝上面一列（第幾欄起、幾欄）；水平＝每一區前面那一列
const regionSpans = computed(() => {
  const out = []
  for (const c of cols.value) c.first || !out.length ? out.push({ region: c.region, col: c.col, n: 1 }) : out.at(-1).n++
  return out
})
const regionRows = computed(() => (hz.value && sort.k == null ? regionSpans.value.map((g) => ({ ...g, col: g.col - 1 })) : []))
const N = computed(() => Math.max(1, cols.value.length + regionRows.value.length))

// 格子：每個國家的每一段任期（同一人連任合成一段）一格；位置先算成「年」（a、b＝離最早那一天幾年），畫的時候再乘上每年幾 px。
// 不會變的都先算好：兩種顏色（lcolor 左右色、pcolor 黨色）、照片、黨徽、名字和黨名可以折行的地方；i＝在 blocks 裡的位置（滑過、點的時候找回來）
const blocks = COUNTRIES.flatMap((c) => c.runs.map((t) => {
  const a = Math.max(Y0, yr(t.start)) - Y0, b = Math.min(Y1, yr(t.end)) - Y0, tags = termTags(t)
  return {
    id: c.key + t.start, t, a, b, tags, lcolor: colorOf(t), pcolor: partyColor(c.key, t.party, t.pcolor), photo: photos[t.en], logo: partyLogo(c.key, t.party),
    cuts: cutsOf(t.cuts, a, b), url: termUrl(t), nameParts: breakParts(t.name), partyParts: breakParts(t.party || '—'),
    tip: `${c.zh}　${t.start}–${endOf(t)}　${tags.map((g) => `${g} `).join('')}${t.name}（${t.party ?? ''}${t.lean ? `・${LEAN_LABEL[t.lean]}` : ''}）`,
  }
})).filter((b) => b.b > b.a).map((b, i) => ({ ...b, i }))

// ── 顯示什麼、字級、縮放
// z＝縮放倍數（1＝100%＝整張表剛好放進畫面）。格子照 z 放大；字和凍結的欄列照 f＝字級 × √z（放大時字變大，也多出日期等內容）
const scroller = ref(null)
const size = reactive({ w: 1200, h: 800 })
// 左邊凍結的兩欄：年份、世界大事。手機版面：大事收起來
// 手機橫放（很矮）：直向時也收起來，不然國名下面的指標列會把格子擠到只剩兩三行
const compact = computed(() => size.w < NARROW || (size.h < SHORT && !hz.value))
const EV_W = computed(() => (compact.value ? 0 : 150))
const AXIS = computed(() => YEAR_W + EV_W.value)
const show = reactive({ time: true, photo: false }) // 照片（格子的底）預設關
// 指標：每一項可以開關（工具列「指標」選單），預設全開；手機版面不顯示。d.i＝INDS 的第幾項、d.s＝出處（SOURCES）
const indOn = reactive(INDS.map(() => true))
const inds = computed(() => (compact.value ? [] : INDS.map((d, i) => ({ ...d, i, s: SOURCES[d.src] })).filter((d) => indOn[d.i])))
const fs = ref(1) // 字級
const nav = ref(false) // 操作模式（預設關＝捲動，滾輪照一般捲，像試算表）。開＝滾輪縮放、按住拖曳移動，表的四周留空白可以拖出去
const z = ref(1), zT = ref(1) // 現在的倍數、要去的倍數
const f = computed(() => fs.value * Math.sqrt(z.value))
// 左邊凍結欄的寬、上面凍結列的高（100%、預設字級時的 px）：直向＝年份＋大事、國名；水平＝國名＋指標、年份
const LEFT0 = computed(() => (hz.value ? NAME_W + inds.value.length * indW.value : AXIS.value))
const TOP0 = computed(() => (hz.value ? TOP_H : HEADS.value))
const axisW = computed(() => LEFT0.value * f.value), headH = computed(() => TOP0.value * f.value)
// 水平模式一個指標欄的寬：畫面不寬（平板）時窄一點，時間軸多留一些
const indW = computed(() => (size.w < 1100 ? 42 : 50))
const footH = computed(() => (hz.value ? 40 : 150) * f.value) // 最下面資料來源那一列的高
// 100% 時格子區的寬、高（畫面扣掉凍結的欄、列）。寬：畫面夠寬就剛好放進畫面（沒有橫的捲軸）；不夠寬時每一欄維持最小寬度（字放大，最小寬度跟著放大），改用橫的捲。高：太矮就用最小列高，上下捲
const bw0 = computed(() => Math.max(hz.value ? (Y1 - Y0) * MIN_YEAR_W * fs.value : N.value * MIN_COL * fs.value, size.w - LEFT0.value * fs.value - 1))
const bh0 = computed(() => Math.max(hz.value ? N.value * MIN_ROW * fs.value : (Y1 - Y0) * MIN_YEAR, size.h - TOP0.value * fs.value - 2))
const cw = computed(() => bw0.value * z.value), ch = computed(() => bh0.value * z.value)
// 開了拖曳：表的四周留空白（畫面的六成），縮小、捲到邊上時黑色的地方也能繼續拖
const padX = computed(() => (nav.value ? Math.round(size.w * 0.6) : 0)), padY = computed(() => (nav.value ? Math.round(size.h * 0.6) : 0))
const px = computed(() => (hz.value ? ch.value : cw.value) / N.value) // 一國幾 px（直向＝欄寬、水平＝列高）
const py = computed(() => (hz.value ? cw.value : ch.value) / (Y1 - Y0)) // 一年幾 px

const ticks = computed(() => {
  const k = py.value / f.value, step = hz.value ? (k >= 40 ? 1 : k >= 18 ? 2 : k >= 7 ? 5 : 10) : k >= 20 ? 1 : k >= 8 ? 2 : 5
  const out = []
  for (let v = Math.ceil(Y0 / step) * step; v <= Y1; v += step) out.push(v)
  return out
})
// 時間 → 位置：v＝離最早那一天幾年。直向、近到遠（預設）＝上下顛倒；水平一律由左（早）往右（近）
const SPAN = Y1 - Y0
const flip = computed(() => rev.value && !hz.value)
const yy = (v) => (flip.value ? SPAN - v : v)
// 時間 a 到 b（離最早那一天幾年）、第 col 欄（列）、離欄（列）開頭 off px、厚 thick px 的那一塊的位置、大小。
// 沿著時間那一邊少 1px，前後兩格中間留一條縫
function rect(a, b, col, off, thick) {
  const at = `${yy(flip.value ? b : a) * py.value}px`, long = `${Math.max(1, (b - a) * py.value - 1)}px`, across = `${col * px.value + off}px`, th = `${thick}px`
  return hz.value ? { left: at, width: long, top: across, height: th } : { top: at, height: long, left: across, width: th }
}
// 看什麼：主體畫整格（厚＝欄寬 − 2），另一個畫成邊上的細線
const leadMain = computed(() => look.value === 'lead' || look.value === 'leadOnly')
const regimeMain = computed(() => look.value === 'regime' || look.value === 'regimeOnly')
const LEAD_THIN = 5 // 政體為主時，領導人那一條的厚
const place = (b) => (leadMain.value ? rect(b.a, b.b, b.col, 0, px.value - 2) : rect(b.a, b.b, b.col, px.value - 2 - LEAD_THIN, LEAD_THIN))
// 政體細線（領導人為主）：貼在這一欄（列）的邊上、壓著格子 2px。厚度交給 CSS（滑過會加寬），這裡只給位置、長度
function stripStyle(s) {
  const at = `${yy(flip.value ? s.b : s.a) * py.value}px`, long = `${(s.b - s.a) * py.value}px`, across = `${(s.col + 1) * px.value - 4}px`
  return { ...(hz.value ? { left: at, width: long, top: across } : { top: at, height: long, left: across }), background: s.color, '--rh': `${px.value}px` }
}
// 連任的虛線：離這一格開頭（直向＝上緣、水平＝左緣）多遠
const cutStyle = (b, c) => ({ [hz.value ? 'left' : 'top']: `${(flip.value ? b.b - b.a - c : c) * py.value}px` })
// 格子裡的兩行日期：照畫面上的順序（直向、近到遠＝卸任在上、就任在下；其他＝就任、卸任）
const dates = (t) => (flip.value ? [endOf(t), ymd(t.start)] : [ymd(t.start), endOf(t)])
// 格子的底：左右色或黨色；非民主加斜線；開了「照片」而且有照片（img）：照片鋪滿，上面蓋一層同一個顏色（上濃下淡，字在上面看得清楚）。
// 只寫政黨時（logo）放的是黨徽：整個放進格子裡（不裁切），放在字的下面、格子中間。每一層＝[圖, 大小, 位置]
const HATCH = 'repeating-linear-gradient(135deg, rgba(14, 14, 15, 0.4) 0 2px, transparent 2px 6px)'
function bg(color, img, hatch, logo) {
  const layers = [
    hatch && [HATCH, 'auto', 'center top'],
    img && [`linear-gradient(${color}f2 0, ${color}b3 2.5em, ${color}${logo ? '66' : '33'} 6em)`, 'auto', 'center top'],
    img && [`url("${img}")`, logo ? '70% auto' : 'cover', logo ? 'center 2.8em' : 'center top'],
  ].filter(Boolean)
  if (!layers.length) return { backgroundColor: color }
  const [backgroundImage, backgroundSize, backgroundPosition] = [0, 1, 2].map((i) => layers.map((l) => l[i]).join(', '))
  return { backgroundColor: color, backgroundImage, backgroundSize, backgroundPosition, backgroundRepeat: 'no-repeat' }
}
// 格子裡放得下什麼：字不超出格子。名字比格子寬才折行（放得下就維持一行：左邊留白 4px，右邊可以貼齊格子）；
// 註記接在名字後面，放不下的折到下一行，比格子寬的不寫；黨名、兩行日期依剩下的高度決定寫不寫。連名字都放不下＝null（整格不寫字）
const PAD = 8 // .blk span 的 p-1（0.25rem）兩邊
const SLACK = 1 // 行高量出來跟畫面差不到 1px
function fitOf(b) {
  const party = content.value === 'party', both = content.value === 'both', em = 11 * f.value, family = face()
  const w = hz.value ? b.h : px.value - 2, h = hz.value ? px.value - 2 : b.h // 格子的寬、高
  const inner = Math.max(0, w - PAD) // 折行時真正排字的寬
  const nameFont = `600 ${em}px ${family}`, tagFont = `500 ${em * 0.7}px ${family}`, partyEm = em * (both ? 0.82 : 0.92), partyFont = `${both ? 400 : 500} ${partyEm}px ${family}`
  // 名字＋註記那一塊；textW＝字最寬的那一行（水平模式：連任的虛線要避開的寬）
  let wrap = false, tags = [], nameH = 0, textW = 0
  if (!party) {
    const name = b.t.name, nameW = textWidth(name, nameFont)
    wrap = nameW > Math.max(0, w - 4)
    const lines = wrap ? wrapLines(name, inner, nameFont) : name ? 1 : 0
    if (!lines || lines >= 99 || textWidth(name[0], nameFont) > Math.max(0, w - 2)) return null
    tags = b.tags.filter((g) => textWidth(g, tagFont) + 2 <= inner)
    let x = wrap ? inner : nameW, extra = 0 // 註記多佔的行數
    for (const g of tags) {
      const tw = textWidth(g, tagFont) + 4
      if (x + tw > inner) extra++, x = tw
      else x += tw
    }
    nameH = (lines + extra) * em * 1.2
    textW = wrap || extra ? inner : x
    if (PAD + nameH + SLACK > h) return null
  }
  // 黨名那一塊
  let partyH = 0, partyOk = false
  if (party || both) {
    const lines = wrapLines(b.t.party || '—', inner, partyFont)
    partyH = lines * partyEm * 1.2
    partyOk = lines < 99 && PAD + nameH + partyH + SLACK <= h
    if (party && !partyOk) return null
    if (partyOk) textW = Math.max(textW, Math.min(inner, textWidth(b.t.party || '—', partyFont)))
  }
  // span＝字那一塊沿著時間那一邊佔多長（直向＝高、水平＝寬）：連任的虛線落在這裡面就不畫，免得穿過字
  const out = { wrap, tags, party: partyOk, d1: false, d2: false, dates: null }
  const done = (hgt) => ((out.span = (hz.value ? PAD + textW : hgt) + 2), out)
  if (!show.time) return done(PAD + nameH + (partyOk ? partyH : 0))
  // 日期：不折行，左邊留白之後還要放得進格子
  const used = PAD + nameH + (partyOk ? partyH : 0), line = em * 0.77 * 1.1, dateFont = `500 ${em * 0.77}px ${family}`
  const wide = (s) => dateTextWidth(s, dateFont) <= Math.max(0, w - 4)
  out.dates = dates(b.t)
  out.d1 = wide(out.dates[0]) && used + line + SLACK <= h
  out.d2 = out.d1 && wide(out.dates[1]) && used + 2 * line + SLACK <= h
  for (const [i, ok] of [[0, out.d1], [1, out.d2]]) if (ok) textW = Math.max(textW, dateTextWidth(out.dates[i], dateFont))
  return done(used + (out.d2 ? 2 : out.d1 ? 1 : 0) * line)
}
// 政體：每一國 V-Dem 每年的分類，連續同一類合成一段（a、b＝離最早那一天幾年，跟任期的格子一樣）
const regimes = computed(() => look.value === 'leadOnly' ? [] : cols.value.flatMap((c) => regimeRuns(c.key).map(([a, b, v]) => {
  const label = ROW_LABEL[v], color = ROW_COLOR[v]
  return { id: c.key + a, key: c.key, zh: c.zh, col: c.col, v, y0: a, y1: b - 1, years: `${a}–${b - 1}`, label, color, light: isLight(color), url: countryUrl(c),
    a: Math.max(0, a - Y0), b: Math.min(Y1, b) - Y0, tip: `${c.zh} ${a}–${b - 1}：${label}（V-Dem）` }
}).filter((s) => s.b > s.a)))
// 政體整格（政體為主、只看政體）：位置、顏色、放得下什麼（fit＝寫不寫類別；yr＝下面一行的年份：1990–2025，太窄改 '90–'25，再放不下不寫）。
// 字小一號（0.92em）、左右只留 2px（.rblk span），四個字的類別在 100% 的直向欄寬也放得下
const RPAD = 6 // 左右各 2px，再留 2px 餘裕
const regimeCells = computed(() => {
  if (!regimeMain.value) return []
  const em = 11 * f.value * 0.92, family = face(), font = `600 ${em}px ${family}`, small = `500 ${em * 0.84}px ${family}`
  return regimes.value.map((s) => {
    const len = Math.max(1, (s.b - s.a) * py.value - 1), w = hz.value ? len : px.value - 2, h = hz.value ? px.value - 2 : len
    const one = textWidth(s.label, font) + RPAD <= w && PAD + em * 1.2 + SLACK <= h
    const tall = one && PAD + em * 1.2 + em * 0.84 * 1.1 + SLACK <= h
    const yr = tall ? [s.years, `'${String(s.y0).slice(2)}–'${String(s.y1).slice(2)}`].find((t) => dateTextWidth(t, small) + RPAD <= w) : null
    return { ...s, fit: one, yr, style: { ...rect(s.a, s.b, s.col, 0, px.value - 2), backgroundColor: s.color } }
  })
})
// 畫出來的格子：勾了的國家的每一段任期，加上這一刻的位置（col、h）、底（style、light）、放得下的字（fit）。
// 算好放在這裡（computed），滑過、出資訊卡時重畫就不用每一格重量一次字寬。政體為主：只是邊上一條細線，不寫字、不放照片、不畫連任的虛線
const shown = computed(() => {
  if (look.value === 'regimeOnly') return []
  const at = colOf.value, byParty = paint.value === 'party', logo = content.value === 'party', main = leadMain.value
  return blocks.filter((b) => b.t.country in at).map((b) => {
    const s = { ...b, col: at[b.t.country], h: Math.max(1, (b.b - b.a) * py.value - 1) }
    const color = byParty ? b.pcolor : b.lcolor, img = main && show.photo ? (logo ? b.logo : b.photo) : null
    s.light = isLight(color) && !img // 淺色的格子字改深色；有照片時上面蓋著一層顏色，維持白字
    s.style = { ...place(s), ...bg(color, img, b.t.auth, logo) }
    s.fit = main ? fitOf(s) : null
    // 連任的虛線：政體為主時不畫；落在字那一塊裡面的也不畫（離格子開頭的距離見 cutStyle）
    if (!main) s.cuts = []
    else if (s.fit) s.cuts = s.cuts.filter((c) => (flip.value ? s.b - s.a - c : c) * py.value >= s.fit.span)
    return s
  })
})
// 大事：照時間排，跟上一個不到一行就往下推
const events = computed(() => {
  let prev = -99
  return EVS.map((e) => ({ ...e, p: yy(e.y) * py.value })).sort((a, b) => a.p - b.p).map((e) => ({ ...e, ly: (prev = Math.max(e.p, prev + 13 * f.value)) }))
})

// 縮放時畫面上 (ax, ay)（捲動區裡的座標）那一點不動：記下它在表上的位置（ux、uy，0–1：佔整張表的幾分之幾），每一格照它算捲動位置。
// home＝不釘某一點，表的左上角對齊凍結的欄、列（一開始、換方向、回到預設）
const clampZ = (v) => Math.min(MAX_Z, Math.max(MIN_Z, v))
let ax = 0, ay = 0, ux = 0, uy = 0, home = true, raf = 0, last = 0
function apply(zn) {
  z.value = zn
  const fn = fs.value * Math.sqrt(zn), bw = bw0.value, bh = bh0.value, el = scroller.value
  nextTick(() => {
    const left = LEFT0.value * fn, top = TOP0.value * fn // 凍結的欄寬、列高
    el.scrollLeft = ux * bw * zn + left + padX.value - (home ? left : ax)
    el.scrollTop = uy * bh * zn + top + padY.value - (home ? top : ay)
  })
}
function tick(now) {
  const dt = Math.min(50, now - last || 16)
  last = now
  if (Math.abs(Math.log(zT.value / z.value)) > 0.002) {
    apply(z.value * Math.pow(zT.value / z.value, 1 - Math.pow(0.8, dt / 16)))
    raf = requestAnimationFrame(tick)
  } else {
    apply(zT.value) // 倍數已經到了也照樣捲到位（回到預設時倍數本來就是 100%，但要捲回左上角）
    raf = 0
  }
}
// 記下 (x, y) 在表上的位置；沒給＝畫面中間
function anchor(x = (size.w + axisW.value) / 2, y = (size.h + headH.value) / 2) {
  const el = scroller.value
  home = false
  ax = x, ay = y
  ux = (el.scrollLeft + x - axisW.value - padX.value) / cw.value
  uy = (el.scrollTop + y - headH.value - padY.value) / ch.value
}
const toHome = () => { home = true; ux = uy = 0 }
function zoomTo(v, x, y) {
  anchor(x, y)
  zT.value = clampZ(v)
  if (!raf) last = performance.now(), raf = requestAnimationFrame(tick)
}
const zoomStep = (dir) => zoomTo((dir > 0 ? STOPS.find((s) => s > zT.value * 1.01) : STOPS.findLast((s) => s < zT.value / 1.01)) ?? zT.value)
// 字級：畫面中間那一點不動
function setFont(v) {
  anchor()
  fs.value = v
  apply(z.value)
}
const fontStep = (dir) => setFont((dir > 0 ? FONTS.find((s) => s > fs.value + 0.001) : FONTS.findLast((s) => s < fs.value - 0.001)) ?? fs.value)
// 換了會動到版面的設定（凍結列的高、四周的空白…）：畫面左上角那一點留在原地
function keepCorner(change) {
  anchor(axisW.value, headH.value)
  change()
  if (!raf) apply(z.value)
}
const setOp = (k) => keepCorner(() => (nav.value = k)) // 操作模式：捲動／滾輪縮放＋拖曳（四周的空白跟著有、沒有）
const setNation = (k) => keepCorner(() => (nation.value = k)) // 國家的標法（國名那一列的高會變）
const setContent = (k) => keepCorner(() => (content.value = k)) // 格子上寫什麼
// 換方向：回到左上角（直向、水平的位置對不起來）
function setDir(k) {
  dir.value = k
  toHome()
  if (!raf) apply(z.value)
}
// 回到預設：100%、預設字級、看什麼、顯示項目、方向、排序、操作模式都還原，捲回左上角
const isDefault = computed(() => zT.value === 1 && fs.value === 1 && look.value === LOOK_DEFAULT && show.time && !show.photo && paint.value === PAINT_DEFAULT && content.value === CONTENT_DEFAULT && nation.value === NATION_DEFAULT && !nav.value && rev.value === REV_DEFAULT && dir.value === DIR_DEFAULT && indOn.every(Boolean) && sort.k == null)
function reset() {
  look.value = LOOK_DEFAULT
  show.time = true
  show.photo = false
  paint.value = PAINT_DEFAULT
  content.value = CONTENT_DEFAULT
  nation.value = NATION_DEFAULT
  indOn.fill(true)
  dir.value = DIR_DEFAULT
  sort.k = null
  rev.value = REV_DEFAULT
  fs.value = 1
  nav.value = false
  zoomTo(1)
  toHome()
}

// 縮放拖曳模式：滾輪＝縮放（以游標為中心），Shift＋滾輪、橫向滑＝照一般左右捲動；捲動模式：滾輪照一般捲動
// 觸控板捏合、Ctrl＋滾輪不管開關都是縮放（不然瀏覽器會把整頁放大）
function onWheel(e) {
  if (!e.ctrlKey && (!nav.value || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return
  e.preventDefault()
  const r = scroller.value.getBoundingClientRect(), d = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
  zoomTo(zT.value * Math.exp(-d * (e.ctrlKey ? 0.012 : 0.0022)), e.clientX - r.left, e.clientY - r.top) // 捏合的數值小，倍率大一點
}

// ── 資訊卡：滑過＝跟著游標；點一下＝固定在點的地方旁邊（pin，卡上有開維基的連結；手機、電腦一樣，不會超出畫面，見 TipCard）
const tip = ref(null)
// 滑過、點到的是什麼 → 卡片的內容：格子（data-i）＝那一任領導人、國名和指標（data-c）＝國家、政體細線（data-s）
function tipOf(el, e) {
  if (!el) return null
  const pos = tipPos(e)
  if (el.dataset.i) return termTip(blocks[el.dataset.i].t, pos)
  if (el.dataset.c) return countryTip(el.dataset.c, pos)
  const s = strips.value.find((x) => x.id === el.dataset.s)
  return s ? stripTip(s, pos) : null
}
function onHover(e) {
  if (tip.value?.pin) return // 固定住的卡：留著，不跟滑鼠走
  tip.value = dragging.value ? null : tipOf(e.target.closest?.('[data-i], [data-c], [data-s]'), e)
}

// 縮放拖曳模式：滑鼠按住拖曳＝移動；沒拖動就是點一下（click()）
const dragging = ref(false)
let down = null
function onDown(e) {
  if (e.button !== 0) return
  down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0, mouse: e.pointerType === 'mouse' }
  if (down.mouse) scroller.value.setPointerCapture(e.pointerId)
}
function onMove(e) {
  if (!down || e.pointerId !== down.id) return
  const dx = e.clientX - down.x, dy = e.clientY - down.y
  down.x = e.clientX, down.y = e.clientY
  down.moved += Math.abs(dx) + Math.abs(dy)
  if (!down.mouse || !nav.value) return // 觸控：瀏覽器自己捲
  if (down.moved >= 5) dragging.value = true
  scroller.value.scrollLeft -= dx
  scroller.value.scrollTop -= dy
}
function onUp(e) {
  if (!down || e.pointerId !== down.id) return
  if (e.type === 'pointerup' && down.moved < 5 && e.timeStamp - down.t < 500) click(e, down.mouse)
  down = null
  dragging.value = false
}
// 點一下。滑鼠按下時整個捲動區接走了指標（setPointerCapture），裡面的連結自己收不到 click，要在這裡代開；觸控沒有接走，連結照常由瀏覽器開
function click(e, mouse) {
  const el = document.elementFromPoint(e.clientX, e.clientY), hit = (sel) => el?.closest(sel)
  const src = hit('a[data-src]'), srt = hit('[data-sort]'), cell = hit('[data-i], [data-s]'), head = hit('[data-c][data-url]')
  if (src) mouse && window.open(src.href, '_blank', 'noopener') // 來源連結（欄名下面、表格最下面）：開來源網站
  else if (srt) sortBy(srt.dataset.sort), (tip.value = null) // 可以排序的欄名：排序
  else if (cell) tip.value = { ...tipOf(cell, e), pin: true } // 格子、政體細線：不直接開維基，把資訊卡固定住
  else if (tip.value?.pin) tip.value = null // 已經有固定的卡：點別的地方＝收掉
  else if (head && mouse) window.open(head.dataset.url, '_blank', 'noopener') // 國名：滑鼠＝直接開國家的條目
  else if (head) tip.value = { ...countryTip(head.dataset.c, tipPos(e)), pin: true } // 觸控沒有滑過這回事、容易誤觸，不直接跳走：先出一張卡，卡上有連結
}
function onKey(e) {
  if (!props.active || e.altKey || e.target.tagName === 'INPUT') return
  if (e.key === '+' || e.key === '=') zoomStep(1)
  else if (e.key === '-' || e.key === '_') zoomStep(-1)
  else if (e.key === '0') reset()
  else return
  e.preventDefault() // 也擋掉瀏覽器自己的 ⌘＋／⌘－
}

// 觸控兩指捏合＝縮放（以兩指中間為中心）；一指照瀏覽器自己捲
let pinch = null
function onTouch(e) {
  if (e.touches.length !== 2) return (pinch = null)
  e.preventDefault()
  const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, r = scroller.value.getBoundingClientRect()
  pinch ??= { d, z: zT.value }
  tip.value = null
  zoomTo(pinch.z * (d / pinch.d), (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top)
}

// 網頁字型載好：量過的字寬作廢，重算放不放得下
const onFonts = () => { clearTextCache(); fontsV.value++ }
let ro
onMounted(() => {
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) scroller.value.addEventListener(t, onTouch, { passive: false })
  let first = true
  ro = new ResizeObserver(() => {
    const r = scroller.value.getBoundingClientRect()
    if (!r.width) return // 切到地圖分頁、這一頁藏起來的時候
    if (!first) anchor(axisW.value, headH.value) // 第一次：表的左上角對齊凍結的欄、列（home）
    first = false
    size.w = scroller.value.clientWidth, size.h = r.height // 寬不含直的捲軸（位置固定留著，見 scrollbar-gutter）
    if (!raf) apply(z.value)
  })
  ro.observe(scroller.value)
  window.addEventListener('keydown', onKey)
  document.fonts?.addEventListener('loadingdone', onFonts)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  cancelAnimationFrame(raf)
  window.removeEventListener('keydown', onKey)
  document.fonts?.removeEventListener('loadingdone', onFonts)
})
</script>

<style scoped>
.pane { flex: 1; min-height: 0; display: flex; flex-direction: column; }

.scroller { flex: 1; min-height: 0; overflow: auto; scrollbar-gutter: stable; outline: 0; cursor: default; user-select: none; -webkit-user-select: none; overscroll-behavior: contain; }
.scroller.nav { cursor: grab; }
.scroller.dragging, .scroller.dragging * { cursor: grabbing !important; }
/* 捲軸：細、圓角、深色，滑鼠移上去才亮一點（Firefox 沒有 ::-webkit-scrollbar，用標準寫法） */
.scroller::-webkit-scrollbar { width: 12px; height: 12px; }
.scroller::-webkit-scrollbar-track, .scroller::-webkit-scrollbar-corner { background: transparent; }
.scroller::-webkit-scrollbar-thumb { border: 3px solid transparent; border-radius: 6px; background: rgba(var(--fg), 0.22); background-clip: content-box; }
.scroller::-webkit-scrollbar-thumb:hover { background-color: rgba(var(--fg), 0.4); }
.scroller::-webkit-scrollbar-thumb:active { background-color: var(--accent); }
@supports (-moz-appearance: none) { .scroller { scrollbar-width: thin; scrollbar-color: rgba(var(--fg), 0.28) transparent; } }
.sheet { display: grid; width: max-content; }
/* 凍結的列、欄：跟著表走，捲出畫面時才貼在上面、左邊（表的四周是可以拖的空白） */
.corner, .heads, .axis { position: sticky; background: var(--bg); }
.corner { grid-area: 2 / 2; top: 0; left: 0; z-index: 4; }
.heads { grid-area: 2 / 3; top: 0; z-index: 3; }
.axis { grid-area: 3 / 2; left: 0; z-index: 2; }
.corner, .heads { background: var(--chrome); border-bottom: 1px solid var(--grid-strong); }
.corner, .axis { border-right: 1px solid var(--grid-strong); }
/* 格子區：直線＝欄的格線，橫線＝年份 */
.foot-l { grid-area: 4 / 2; position: sticky; left: 0; z-index: 2; display: flex; background: var(--chrome); border-top: 1px solid var(--grid-strong); border-right: 1px solid var(--grid-strong); }
.foot-b { grid-area: 4 / 3; position: relative; background: var(--chrome); border-top: 1px solid var(--grid-strong); }
.body { grid-area: 3 / 3; position: relative; background-image: linear-gradient(to right, var(--grid) 1px, transparent 1px); background-position: -1px 0; }
.line { position: absolute; left: 0; right: 0; border-top: 1px solid var(--grid); }
.line.today { z-index: 1; border-top: 1px dashed var(--accent); pointer-events: none; } /* 今天：蓋在格子上面 */
</style>
