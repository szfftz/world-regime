<template>
  <!-- 編年表分頁：像試算表——上面一列（國家）、左邊兩欄（年份、世界大事）凍結，其他照一般捲動；上面的工具列：顯示什麼、字級、縮放、操作模式 -->
  <div class="pane">
    <!-- 工具列（Bootstrap 元件、Material Symbols 圖示）：顯示什麼、字級、縮放、滾輪縮放模式／拖曳模式、回到預設 -->
    <ToolBar>
      <CountryPicker />
      <IndPicker v-show="!compact" :items="IND_ITEMS" :on="indOn" />
      <!-- 方向：直向（國家一欄一欄、時間由上往下）／水平（國家一列一列、時間由左往右，左邊放得下各項指標） -->
      <div class="tb-grp" role="radiogroup" aria-label="方向">
        <button v-for="[k, l, t] in DIRS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: dir === k }" :aria-checked="dir === k" :title="t" @click="setDir(k)">{{ l }}</button>
      </div>
      <!-- 格子的顏色：左右光譜（左紅右藍）／黨的代表色 -->
      <div class="tb-grp" role="radiogroup" aria-label="顏色">
        <button v-for="[k, l, tip] in PAINTS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: paint === k }" :aria-checked="paint === k" :title="tip" @click="paint = k">{{ l }}</button>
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
      <button type="button" class="btn btn-sm btn-tb" title="縮放 100%、字級、顯示項目、滾輪縮放模式、拖曳模式都回到預設（0）" :disabled="isDefault" @click="reset"><span class="material-symbols-outlined">restart_alt</span><span class="lbl">回到預設</span></button>
    </ToolBar>

    <div ref="scroller" class="scroller" :class="{ dragging, nav, hz }" tabindex="0" :style="{ fontSize: `${11 * f}px` }"
      @wheel="onWheel" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @mousemove="onHover" @mouseleave="tip?.sheet || tip?.pin || (tip = null)" @scroll="tip = null">
      <div class="sheet" :style="{ gridTemplateColumns: `${padX}px ${axisW}px ${cw}px ${padX}px`, gridTemplateRows: `${padY}px ${headH}px ${ch}px ${footH}px ${padY}px` }">
        <!-- 左上角：凍結欄的欄名 -->
        <div v-if="hz" class="corner">
          <!-- 點欄名排序：第一次由高到低（國家：照筆畫），再點一次反過來，第三次回到照地區排 -->
          <div class="head srt" :class="{ on: sort.k === 'name' }" data-sort="name" title="點一下照國名排序；再點反過來；第三次回到照地區排" :style="{ left: 0, width: `${NAME_W * f}px` }"><b>國家<i class="arr">{{ arrow('name') }}</i></b><small>{{ sort.k == null ? '照地區' : '' }}</small></div>
          <div v-for="({ x, i }, j) in inds" :key="x[0]" class="head ind srt" :class="{ on: sort.k === i }" :data-sort="i" :title="`${x[2]}\n來源：${SOURCES[x[1]].by}（${SOURCES[x[1]].year}）\n點一下排序（高到低）；再點反過來；第三次回到照地區排`" :style="{ left: `${(NAME_W + j * indW) * f}px`, width: `${indW * f}px` }"><b>{{ x[0] }}<i class="arr">{{ arrow(i) }}</i></b><a class="src" data-src :href="SOURCES[x[1]].url" target="_blank" rel="noopener" :title="`開啟來源：${SOURCES[x[1]].by}`">{{ SOURCES[x[1]].short }}</a></div>
        </div>
        <div v-else class="corner">
          <div class="head" :style="{ left: 0, width: `${YEAR_W * f}px`, bottom: 'auto', height: `${HEADS_BASE * f}px` }"><b>年</b></div>
          <div v-if="EV_W" class="head" :style="{ left: `${YEAR_W * f}px`, width: `${EV_W * f}px`, bottom: 'auto', height: `${HEADS_BASE * f}px` }"><b>世界大事</b></div>
          <!-- 直向：國名下面每一列一個指標；這裡是列名，點了開來源 -->
          <a v-for="({ x }, j) in inds" :key="x[0]" class="vlab" data-src :href="SOURCES[x[1]].url" target="_blank" rel="noopener" :title="`${x[2]}\n來源：${SOURCES[x[1]].by}（${SOURCES[x[1]].year}）`" :style="{ top: `${(HEADS_BASE + j * IND_H) * f}px`, height: `${IND_H * f}px` }"><b>{{ x[0] }}</b><small>{{ SOURCES[x[1]].short }} {{ SOURCES[x[1]].year }}</small></a>
        </div>
        <!-- 國名（凍結在上面），下面一行小字是地區（每一區的第一國才寫）；點了開維基 -->
        <div v-if="hz" class="heads">
          <span v-for="y in ticks" :key="y" class="year" :title="y" :style="{ left: `${tpos(y - Y0) * py}px` }">{{ y }}</span>
        </div>
        <div v-else class="heads">
          <!-- 地區：最上面一列，橫跨這一區的每一欄 -->
          <div v-for="g in regionSpans" :key="g.region" class="rband" :title="g.region" :style="{ left: `${g.col * px}px`, width: `${g.n * px}px`, height: `${REG_H * f}px` }"><span>{{ g.region }}</span></div>
          <div v-for="c in cols" :key="c.key" class="head" :class="{ first: c.first }" :style="{ left: `${c.col * px}px`, width: `${px}px`, top: `${REG_H * f}px`, bottom: 'auto', height: `${(HEADS_BASE - REG_H) * f}px` }">
            <b :class="{ stack: nation === 'both' }" :data-c="c.key" :data-url="countryUrl(c)" :data-name="c.zh" :title="c.zh + (c.zhwiki ? `　維基百科：${c.zhwiki}` : '')"><img v-if="nation !== 'name' && flagOf(c.key)" class="flag" :src="flagOf(c.key)" :alt="c.zh" /><template v-if="nation !== 'flag' || !flagOf(c.key)">{{ countryLabel(c) }}</template></b>
            <i v-if="c.reg" class="reg" :class="c.reg.demo ? 'demo' : 'auto'" :data-c="c.key">{{ c.reg.label }}</i>
          </div>
          <template v-for="c in cols" :key="c.key + 'i'"><span v-for="({ i }, j) in inds" :key="i" class="vind" :class="c.ind[i][4]" :data-c="c.key" :title="c.ind[i][2]" :style="{ left: `${c.col * px}px`, width: `${px}px`, top: `${(HEADS_BASE + j * IND_H) * f}px`, height: `${IND_H * f}px` }">{{ c.ind[i][1] ?? '—' }}</span></template>
        </div>
        <!-- 左邊凍結：年份、世界大事 -->
        <div v-if="hz" class="axis">
          <!-- 地區：照地區排的時候，每一區前面一列 -->
          <div v-for="g in regionRows" :key="g.region" class="rrow" :style="{ top: `${g.col * px}px`, height: `${px}px` }"><b>{{ g.region }}</b><small>{{ g.n }} 國</small></div>
          <div v-for="c in cols" :key="c.key" class="crow" :class="{ first: c.first }" :style="{ top: `${c.col * px}px`, height: `${px}px` }">
            <div class="rname" :style="{ width: `${NAME_W * f}px` }" :data-c="c.key" :data-url="countryUrl(c)" :data-name="c.zh">
              <b :title="c.zh"><img v-if="nation !== 'name' && flagOf(c.key)" class="flag" :src="flagOf(c.key)" :alt="c.zh" /><template v-if="nation !== 'flag' || !flagOf(c.key)">{{ countryLabel(c) }}</template></b>
              <i v-if="c.reg" class="reg" :class="c.reg.demo ? 'demo' : 'auto'">{{ c.reg.label }}</i>
            </div>
            <span v-for="{ i } in inds" :key="i" class="ival" :class="c.ind[i][4]" :data-c="c.key" :title="c.ind[i][2]" :style="{ width: `${indW * f}px` }">{{ c.ind[i][1] ?? '—' }}</span>
          </div>
        </div>
        <div v-else class="axis">
          <span v-for="y in ticks" :key="y" class="year" :title="y" :style="{ top: `${yy(y - Y0) * py}px`, width: `${YEAR_W * f}px` }">’{{ String(y).slice(2) }}</span>
          <!-- 大事：日期＋名稱；擠在一起的往下排開，引線指回實際的時間 -->
          <svg v-if="EV_W" class="leads" :style="{ left: `${YEAR_W * f}px` }" width="12" height="1"><path v-for="e in events" :key="e.date + e.label" :class="e.kind" :d="`M1 ${e.p}L${9 * f} ${e.ly}`" /></svg>
          <div v-for="e in (EV_W ? events : [])" :key="e.date + e.label" class="ev" :class="e.kind" :title="e.tip" :style="{ left: `${YEAR_W * f}px`, top: `${e.ly}px` }"><small>{{ ymd(e.date) }}</small>{{ e.label }}</div>
        </div>
        <!-- 格子：一格一人，點了開維基 -->
        <div class="body" :style="{ backgroundSize: hz ? `100% ${px}px` : `${px}px 100%` }">
          <div v-for="y in ticks" :key="y" class="line" :style="hz ? { left: `${tpos(y - Y0) * py}px` } : { top: `${yy(y - Y0) * py}px` }"></div>
          <!-- 今天（資料截止日）：之後是還沒發生的（現任做到 12-25、當選人的任期） -->
          <div class="line today" :title="`今天 ${ymd(H.asOf)}`" :style="hz ? { left: `${tpos(NOW - Y0) * py}px` } : { top: `${yy(NOW - Y0) * py}px` }"></div>
          <!-- 水平模式：每一列下緣一條細線＝V-Dem 每年的政體（綠＝民主、褐＝威權，越深越極端） -->
          <div v-for="g in (hz ? regionRows : [])" :key="g.region" class="rrow-b" :style="{ top: `${g.col * px}px`, height: `${px}px` }"></div>
          <template v-if="hz && inds.length"><i v-for="s in strips" :key="s.id" class="strip" :title="s.tip" :style="{ left: `${s.a * py}px`, width: `${(s.b - s.a) * py}px`, top: `${(s.col + 1) * px - 4}px`, background: ROW_COLOR[s.v] }"></i></template>
          <div v-for="b in shown" :key="b.id" class="blk" :class="{ acting: b.t.acting, noted: b.t.auth, light: isLight(paint === 'party' ? b.pcolor : b.lcolor) && !(show.photo && (content === 'party' ? partyLogo(b.t.country, b.t.party) : photos[b.t.en])) }" :aria-label="b.tip" :data-i="b.i" :data-url="b.url"
            :style="{ ...place(b), ...bg(paint === 'party' ? b.pcolor : b.lcolor, content === 'party' ? partyLogo(b.t.country, b.t.party) : photos[b.t.en], b.t.auth, content === 'party') }">
            <i v-for="c in b.cuts" :key="c" class="cut" :style="{ top: `${cut(b, c) * py}px` }"></i>
            <span v-if="fits(b, 'name')" :style="{ top: `${headH}px`, left: `${axisW}px` }"><template v-if="content !== 'party'"><b :class="{ wrap: nameWrap(b) }"><template v-for="(p, i) in breakParts(b.t.name)" :key="i"><wbr v-if="i" />{{ p }}</template></b><em v-for="g in shownTags(b)" :key="g" :class="{ now: g === '現任' }">{{ g }}</em></template><b v-if="content === 'party' || (content === 'both' && fits(b, 'party'))" class="pty" :class="{ sub: content === 'both' }"><template v-for="(p, i) in breakParts(b.t.party || '—')" :key="i"><wbr v-if="i" />{{ p }}</template></b><template v-if="show.time"><small v-if="fits(b, 'd1')">{{ dates(b.t)[0] }}</small><small v-if="fits(b, 'd2')">{{ dates(b.t)[1] }}</small></template></span>
          </div>
        </div>
        <!-- 表格最下面：資料來源。直向＝每一欄（國家）的歷任資料出處；水平＝每一個指標欄的出處，時間那一塊寫領導人、黨色、照片的出處 -->
        <div class="foot-l">
          <template v-if="hz">
            <div class="fcell fname" :style="{ width: `${NAME_W * f}px` }"><b>資料來源</b></div>
            <a v-for="{ x } in inds" :key="x[0]" class="fcell" data-src :href="SOURCES[x[1]].url" target="_blank" rel="noopener" :title="`${SOURCES[x[1]].name}（${SOURCES[x[1]].by}）${SOURCES[x[1]].year}`" :style="{ width: `${indW * f}px` }">{{ SOURCES[x[1]].short }}<small>{{ SOURCES[x[1]].year }}</small></a>
          </template>
          <div v-else class="fcell fname"><b>資料來源</b><small>歷任領導人：各國職位的維基百科條目與歷任列表（點下面的條目名開啟）；大事：維基百科</small></div>
        </div>
        <div class="foot-b">
          <div v-if="hz" class="fnote" :style="{ left: `${axisW}px` }">歷任領導人：英文維基百科各國歷任列表，逐筆查核（每一國的出處見「資料」分頁）・黨色：英文維基百科 Module:Political party・照片、黨徽：維基百科、維基共享資源・政體細線：V-Dem（Our World in Data）</div>
          <template v-else>
            <a v-for="c in cols" :key="c.key" class="fcol" data-src :href="leaderSrc(c.key).url" target="_blank" rel="noopener" :title="`${c.zh}的資料來源：${leaderSrc(c.key).title}`" :style="{ left: `${c.col * px}px`, width: `${px}px` }"><small>{{ leaderSrc(c.key).site }}</small><span>{{ leaderSrc(c.key).title }}</span></a>
          </template>
        </div>
      </div>
    </div>

    <TipCard :tip="tip" @close="tip = null" />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import TipCard from './TipCard.vue'
import DropMenu from './DropMenu.vue'
import ToolBar from './ToolBar.vue'
import { NATIONS, NATION_DEFAULT, ORDERS, REV_DEFAULT, nation, picked, rev } from './mode.js'
import CountryPicker from './CountryPicker.vue'
import IndPicker from './IndPicker.vue'
import { partyColor } from './partyColors.js'
import { LEAN_LABEL, colorOf, isLight, yr, ymd } from './parties.js'
import { COUNTRIES, EVS, SOURCES, leaderSrc, indValues, indicators, regimeNow, regimeRuns, countryTip, flagOf, partyLogo, H, NOW, Y0, Y1, countryUrl, cutsOf, endOf, loadPhotos, photos, termTags, termTip, termUrl, tipPos } from './shared.js'
import { breakParts, dateTextWidth, fitCountryName, textWidth, wrapLines } from './shortNames.js'

const props = defineProps({ active: { type: Boolean, default: true } }) // 這個分頁是不是正在看（藏起來時不收鍵盤）
const YEAR_W = 28 // 年份欄的寬（100%、預設字級時的 px）
// 上面國名那一列的高：國旗、國名一起的時候國旗疊在國名上面，高一點
const REG_H = 20 // 直向：最上面地區那一列的高
const IND_H = 18 // 直向：國名下面每一個指標一列的高
const HEADS_BASE = computed(() => (nation.value === 'both' ? 98 : 78)) // 地區＋國名＋民主／威權
const HEADS = computed(() => HEADS_BASE.value + inds.value.length * IND_H) // 再加上開著的指標，一個一列
const MIN_COL = 50, MIN_SUB = 42, MIN_YEAR = 12 // 100% 時一欄最少幾 px（放得下三個字的名字＋兩邊的留白）、一年最少幾 px：畫面小就用捲的，不硬擠到看不到
const NARROW = 720 // 畫面比這個窄＝手機版面
const SHORT = 420 // 表格區比這個矮＝手機橫放
const MIN_Z = 0.25, MAX_Z = 4 // 縮放範圍（100%＝整張表剛好放進畫面）
const STOPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4] // ＋／－ 按鈕一次跳一格
const FONTS = [0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2] // 字級（A－／A＋ 一次跳一格）
// 操作模式：二選一（false＝捲動、true＝滾輪縮放＋拖曳）
const OPS = [[false, '捲動', '捲動模式：滾輪＝一般捲動（預設）'], [true, '縮放拖曳', '縮放拖曳模式：滾輪＝縮放（以游標為中心），按住拖曳＝移動（表的四周可以拖出去）']]
const SHOW = [['time', '時間'], ['photo', '照片']]
const CONTENTS = [['lead', '領導人', '格子上寫領導人'], ['party', '政黨', '格子上寫政黨（開「照片」時是黨徽）'], ['both', '一起', '格子上寫領導人，下面一行寫政黨（預設）']]
const CONTENT_DEFAULT = 'both'
const PAINTS = [['lean', '左右色', '顏色＝左右光譜：左派紅、右派藍（預設）'], ['party', '政黨色', '顏色＝黨的代表色']]
const PAINT_DEFAULT = 'lean'
// 方向：直向（預設）／水平
const DIRS = [['v', '直向', '直向：國家一欄一欄、時間由上往下（預設）'], ['h', '水平', '水平：國家一列一列、時間由左往右；左邊列出各項民主／自由指標']]
const DIR_DEFAULT = 'v'
const dir = ref(new URLSearchParams(location.search).get('dir') === 'h' ? 'h' : DIR_DEFAULT) // 網址加 ?dir=h 直接開水平模式
const hz = computed(() => dir.value === 'h')
// 水平模式左邊凍結的欄：國名（下面一行民主／威權）、各項指標一欄一個；上面一列是年份
const NAME_W = 92, TOP_H = 34, MIN_ROW = 36, MIN_YEAR_W = 10
const IND_HEADS = [['政體', 'vdem', 'V-Dem 政體分類（Regimes of the World），最新一年'], ['自由民主', 'vdem', 'V-Dem 自由民主指數（0–1），最新一年'], ['民主指數', 'eiu', 'EIU 民主指數（0–10）'], ['自由度', 'fh', '自由之家 世界自由度（0–100）'], ['新聞自由', 'rsf', '無國界記者 世界新聞自由指數（名次）'], ['經濟自由', 'hf', '傳統基金會 經濟自由度指數（0–100）']]
// V-Dem 政體的顏色：封閉威權、選舉威權、選舉民主、自由民主
const ROW_COLOR = ['#8a3b1f', '#d08a3c', '#7cc79b', '#2e8b57']
const IND_CLS = { 封閉威權: 'auto2', 選舉威權: 'auto1', 選舉民主: 'demo1', 自由民主: 'demo2' }

// 國家照地區排（scripts/build_data.py 的 REGIONS），一國一欄
// 只畫選單（CountryPicker）勾了的國家
// 水平模式的排序：k＝null（照地區）、'name'（國名筆畫）、0–5（第幾個指標）；沒評的一律排最後
const sort = reactive({ k: null, desc: true })
const ZH = new Intl.Collator('zh-Hant-TW-u-co-stroke')
function sortBy(k) {
  k = k === 'name' ? 'name' : +k
  if (sort.k !== k) sort.k = k, sort.desc = k !== 'name'
  else if (sort.desc === (k !== 'name')) sort.desc = !sort.desc
  else sort.k = null
}
{ const q = new URLSearchParams(location.search).get('sort'); if (q) sortBy(q.replace(/^-/, '')), q.startsWith('-') && sortBy(q.replace(/^-/, '')) } // 網址 ?sort=2（第 3 個指標，高到低）、?sort=-2（低到高）、?sort=name
const arrow = (k) => (sort.k === k ? (sort.desc ? '▼' : '▲') : '')
// 國名：欄寬放得下全名就用全名，放不下用簡稱（阿聯、波赫…）；滑過仍看得到全名
const countryLabel = (c) => {
  const flagBeside = hz.value && nation.value !== 'name' && flagOf(c.key) // 直向「一起」國旗疊在國名上面，不佔左右寬
  const width = hz.value ? NAME_W * f.value - 12 - (flagBeside ? 18 * f.value : 0) : px.value - 2
  const size = 11 * f.value * (hz.value ? 1.05 : 1.09)
  return fitCountryName(c, width, `600 ${size}px ${getComputedStyle(document.body).fontFamily}`, hz.value ? 0 : size * 0.02)
}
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
  // 水平、照地區排：每一區前面空一列放地區的名字（col＝第幾列，地區那一列也算）
  let slot = 0
  return list.map((c, i) => {
    const first = !sorted && (i === 0 || list[i - 1].region !== c.region)
    if (first && hz.value) slot++
    return { ...c, col: slot++, first, reg: regimeNow(c.key), ind: indicators(c.key).map((x) => [...x, IND_CLS[x[1]] ?? '']) }
  })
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

// 格子：每個國家的每一段任期；位置先算成「年」（a、b），畫的時候再乘上每年幾 px
// 每一段任期一格；兩種顏色都先算好（lcolor 左右色、pcolor 黨色）；i＝在 blocks 裡的位置（滑過、點的時候找回來）
const blocks = COUNTRIES.flatMap((c) => c.runs.flatMap((t) => ['lead'].map((kind) => {
  const a = Math.max(Y0, yr(t.start)) - Y0, b = Math.min(Y1, yr(t.end)) - Y0
  return {
    id: c.key + t.start + kind, kind, t, a, b, lcolor: colorOf(t), pcolor: partyColor(c.key, t.party, t.pcolor), tags: termTags(t), cuts: cutsOf(t.cuts, a, b), url: termUrl(t), span: 1,
    tip: `${c.zh}　${t.start}–${endOf(t)}　${termTags(t).map((g) => `${g} `).join('')}${t.name}（${t.party ?? ''}${t.lean ? `・${LEAN_LABEL[t.lean]}` : ''}）`,
  }
}))).filter((b) => b.b > b.a).map((b, i) => ({ ...b, i }))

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
// 指標：每一項可以開關（工具列「指標」選單），預設全開；手機版面不顯示
const indOn = reactive(IND_HEADS.map(() => true))
const IND_ITEMS = IND_HEADS.map((x) => [...x, SOURCES[x[1]].short])
const inds = computed(() => (compact.value ? [] : IND_HEADS.map((x, i) => ({ x, i })).filter(({ i }) => indOn[i])))
const fs = ref(1) // 字級
const wheel = ref(false) // 滾輪縮放模式（預設關：滾輪照一般捲動，像試算表）
const nav = ref(false) // 拖曳模式（預設關）：按住拖曳＝移動，表的四周留空白可以拖出去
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
// 格子的高（hf＝換算回預設字級的高：放不放得下名字、日期）。名字四邊一律留 p-1（0.25rem）。名字 ≥ 11；加就任日 ≥ 27；再加卸任日 ≥ 36
// 時間 → 位置：v＝離最早那一天幾年。遠到近照原樣；近到遠（預設）＝上下顛倒
const SPAN = Y1 - Y0
const yy = (v) => (rev.value ? SPAN - v : v)
const top = (b) => (rev.value ? SPAN - b.b : b.a) // 一格的上緣
const cut = (b, c) => (rev.value ? b.b - b.a - c : c) // 連任的虛線離上緣多遠
// 水平模式：時間一律由左（早）往右（近）
const tpos = (v) => v
// 一格的位置、大小
function place(b) {
  if (hz.value) return { top: `${b.col * px.value}px`, height: `${px.value - 2}px`, left: `${b.a * py.value}px`, width: `${b.h}px` }
  return { left: `${b.col * px.value}px`, width: `${b.span * px.value - 2}px`, top: `${top(b) * py.value}px`, height: `${b.h}px` }
}
// 格子裡放得下什麼：字不超出格子。名字四字以內可佔用左右留白、維持一行；再長就折行。折行後的黨名、日期依剩下的高度決定寫不寫
const PAD = 8 // .blk span 的 p-1（0.25rem）兩邊
const face = () => getComputedStyle(document.body).fontFamily
const cellW = (b) => (hz.value ? b.h : b.span * px.value - 2)
const cellH = (b) => (hz.value ? px.value - 2 : b.h)
const innerW = (b) => Math.max(0, cellW(b) - PAD) // 折行時真正排字的寬
function nameFont() { return `600 ${11 * f.value}px ${face()}` }
function partyFont() { return `${content.value === 'both' ? 400 : 500} ${11 * f.value * (content.value === 'both' ? 0.82 : 0.92)}px ${face()}` }
function dateFont() { return `500 ${11 * f.value * 0.77}px ${face()}` }
function tagFont() { return `500 ${11 * f.value * 0.7}px ${face()}` }
function linesOf(text, font, inner) {
  return wrapLines(text, inner, font)
}
function nameLines(b) {
  if (content.value === 'party') return 0
  if (!nameWrap(b)) return 1
  return wrapLines(b.t.name, innerW(b), nameFont())
}
function shownTags(b) {
  if (content.value === 'party') return []
  return (b.tags || []).filter((g) => textWidth(g, tagFont()) + 2 <= innerW(b)) // 註記比格子寬就不寫，避免被切掉
}
function tagLines(b) {
  const tags = shownTags(b)
  if (!tags.length) return 0
  const inner = innerW(b) // 註記跟在名字後面，折行寬是扣掉留白之後的
  let w = nameWrap(b) ? inner : textWidth(b.t.name, nameFont()), extra = 0
  for (const g of tags) {
    const tw = textWidth(g, tagFont()) + 4
    if (w + tw > inner) { extra++; w = tw }
    else w += tw
  }
  return extra
}
function partyLines(b) {
  return linesOf(b.t.party || '—', partyFont(), innerW(b))
}
function nameBlockH(b) { return (nameLines(b) + tagLines(b)) * 11 * f.value * 1.2 }
function partyBlockH(b) { return partyLines(b) * 11 * f.value * (content.value === 'both' ? 0.82 : 0.92) * 1.2 }
function fits(b, what) {
  const ih = cellH(b), inner = Math.max(0, cellW(b) - 2)
  const nLines = nameLines(b)
  const slack = 1 // 行高量出來跟畫面差不到 1px
  const nameOk = content.value === 'party'
    ? partyLines(b) < 99 && PAD + partyBlockH(b) + slack <= ih
    : nLines >= 1 && nLines < 99 && textWidth(b.t.name[0] ?? '', nameFont()) <= inner && PAD + nameBlockH(b) + slack <= ih
  const partyOk = partyLines(b) < 99 && PAD + (content.value === 'party' ? 0 : nameBlockH(b)) + partyBlockH(b) + slack <= ih
  if (what === 'name') return nameOk
  if (what === 'party') return nameOk && partyOk
  const used = PAD + (content.value === 'party' ? partyBlockH(b) : nameBlockH(b) + (content.value === 'both' && partyOk ? partyBlockH(b) : 0))
  const dLh = 11 * f.value * 0.77 * 1.1
  const dateOk = (s) => dateTextWidth(s, dateFont()) <= Math.max(0, cellW(b) - 4) // 日期不折行：左邊留白之後還要放得進格子
  if (what === 'd1') return nameOk && dateOk(dates(b.t)[0]) && used + dLh + slack <= ih
  return fits(b, 'd1') && dateOk(dates(b.t)[1]) && used + 2 * dLh + slack <= ih
}
// 名字比格子寬才折行；四個字放得下就維持一行（左邊留白 4px，右邊可以貼齊格子）
function nameWrap(b) {
  return textWidth(b.t.name, nameFont()) > Math.max(0, cellW(b) - 4)
}
// 格子裡的兩行日期：上面那一行是格子上緣的日期（遠到近＝就任、卸任；近到遠＝卸任、就任）
const dates = (t) => { const d = [ymd(t.start), endOf(t)]; return rev.value ? d.reverse() : d }
const sized = (b) => { const h = Math.max(1, (b.b - b.a) * py.value - 1); return { ...b, h, hf: h / f.value } }
// 水平模式每一列下緣的政體細線（V-Dem 每年）
const strips = computed(() => cols.value.flatMap((c) => regimeRuns(c.key).map(([a, b, v]) => ({ id: c.key + a, col: c.col, v, a: Math.max(0, a - Y0), b: Math.min(Y1, b) - Y0, tip: `${c.zh} ${a}–${b - 1}：${['封閉威權', '選舉威權', '選舉民主', '自由民主'][v]}（V-Dem）` })).filter((s) => s.b > s.a)))
const shown = computed(() => blocks.filter((b) => b.t.country in colOf.value).map((b) => sized({ ...b, col: colOf.value[b.t.country] })))
// 大事：照時間排，跟上一個不到一行就往下推
const events = computed(() => {
  let prev = -99
  return EVS.map((e) => ({ ...e, p: yy(e.y) * py.value })).sort((a, b) => a.p - b.p).map((e) => ({ ...e, ly: (prev = Math.max(e.p, prev + 13 * f.value)) }))
})

// 縮放時畫面上 (ax, ay)（捲動區裡的座標）那一點不動：記下它在表上的位置（100% 的座標），每一格照它算捲動位置
const clampZ = (v) => Math.min(MAX_Z, Math.max(MIN_Z, v))
let ax = 0, ay = 0, ux = 0, uy = 0, raf = 0, last = 0
function apply(zn) {
  z.value = zn
  const fn = fs.value * Math.sqrt(zn), bw = bw0.value, bh = bh0.value, el = scroller.value
  nextTick(() => {
    el.scrollLeft = ux * bw * zn + LEFT0.value * fn + padX.value - ax
    el.scrollTop = uy * bh * zn + TOP0.value * fn + padY.value - ay
  })
}
function tick(now) {
  const dt = Math.min(50, now - last || 16)
  last = now
  if (Math.abs(Math.log(zT.value / z.value)) > 0.002) {
    apply(z.value * Math.pow(zT.value / z.value, 1 - Math.pow(0.8, dt / 16)))
    raf = requestAnimationFrame(tick)
  } else {
    if (z.value !== zT.value) apply(zT.value)
    raf = 0
  }
}
// 記下 (x, y) 在表上的位置（0–1：佔整張表的幾分之幾）
function anchor(x = (size.w + axisW.value) / 2, y = (size.h + headH.value) / 2) {
  const el = scroller.value
  ax = x, ay = y
  ux = (el.scrollLeft + x - axisW.value - padX.value) / cw.value
  uy = (el.scrollTop + y - headH.value - padY.value) / ch.value
}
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
// 操作模式：捲動／滾輪縮放＋拖曳，二選一（wheel、nav 兩個一起開、一起關）。
// 切換時四周的空白跟著有、沒有，畫面左上角那一點留在原地
function setOp(k) {
  anchor(axisW.value, headH.value)
  wheel.value = nav.value = k
  if (!raf) apply(z.value)
}
// 換國家的標法（國名那一列的高會變）：畫面左上角那一點留在原地
function setNation(k) {
  anchor(axisW.value, headH.value)
  nation.value = k
  if (!raf) apply(z.value)
}
// 換方向：回到左上角（直向、水平的位置對不起來）
function setDir(k) {
  dir.value = k
  ax = LEFT0.value * f.value, ay = TOP0.value * f.value, ux = uy = 0
  if (!raf) apply(z.value)
}
// 換「格子上寫什麼」
function setContent(k) {
  anchor(axisW.value, headH.value)
  content.value = k
  if (!raf) apply(z.value)
}
// 回到預設：100%、預設字級、三樣都顯示、滾輪縮放模式、拖曳模式關掉、捲回左上角
const isDefault = computed(() => zT.value === 1 && fs.value === 1 && show.time && !show.photo && paint.value === PAINT_DEFAULT && content.value === CONTENT_DEFAULT && nation.value === NATION_DEFAULT && !wheel.value && !nav.value && rev.value === REV_DEFAULT && dir.value === DIR_DEFAULT && indOn.every(Boolean) && sort.k == null)
function reset() {
  show.time = true
  paint.value = PAINT_DEFAULT
  content.value = CONTENT_DEFAULT
  nation.value = NATION_DEFAULT
  show.photo = false
  indOn.fill(true)
  dir.value = DIR_DEFAULT
  sort.k = null
  rev.value = REV_DEFAULT
  fs.value = 1
  wheel.value = nav.value = false
  zoomTo(1)
  ax = LEFT0.value, ay = TOP0.value, ux = uy = 0 // 表的左上角對齊凍結的欄、列
}

// 開了滾輪縮放：滾輪＝縮放（以游標為中心），Shift＋滾輪、橫向滑＝照一般左右捲動；沒開：滾輪照一般捲動
// 觸控板捏合、Ctrl＋滾輪不管開關都是縮放（不然瀏覽器會把整頁放大）
function onWheel(e) {
  if (!e.ctrlKey && (!wheel.value || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return
  e.preventDefault()
  const r = scroller.value.getBoundingClientRect(), d = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
  zoomTo(zT.value * Math.exp(-d * (e.ctrlKey ? 0.012 : 0.0022)), e.clientX - r.left, e.clientY - r.top) // 捏合的數值小，倍率大一點
}

// ── 資訊卡
// 格子的底：黨色（不顯示政黨色＝灰）；非民選加斜線；開了「照片」而且有照片：照片鋪滿，上面蓋一層黨色（上濃下淡，字在上面看得清楚）
const HATCH = 'repeating-linear-gradient(135deg, rgba(14, 14, 15, 0.4) 0 2px, transparent 2px 6px)'
// 政黨那一格（logo＝true）：黨徽整個放進格子裡（不裁切），放在字的下面、格子中間
function bg(color, src, note, logo) {
  const c = color, photo = show.photo && src
  const img = [note && HATCH, photo && `linear-gradient(${c}f2 0, ${c}b3 2.5em, ${c}${logo ? '66' : '33'} 6em)`, photo && `url("${photo}")`].filter(Boolean)
  const last = img.length - 1
  return { backgroundColor: c, ...(img.length ? { backgroundImage: img.join(', '), backgroundSize: img.map((_, i) => (photo && i === last ? (logo ? '70% auto' : 'cover') : 'auto')).join(', '), backgroundPosition: img.map((_, i) => (photo && i === last && logo ? 'center 2.8em' : 'center top')).join(', '), backgroundRepeat: 'no-repeat' } : {}) }
}
const tip = ref(null)
function onHover(e) {
  if (tip.value?.sheet || tip.value?.pin) return // 固定住的卡：留著，不跟滑鼠走
  const el = dragging.value ? null : e.target.closest?.('[data-i], [data-c]')
  if (!el) return (tip.value = null)
  tip.value = el.dataset.c ? countryTip(el.dataset.c, tipPos(e)) : termTip(blocks[el.dataset.i].t, tipPos(e))
}

// 開了拖曳：滑鼠按住拖曳＝移動；沒拖動就是點擊（格子開這位領導人的維基條目，國名開國家的條目）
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
  if (e.type === 'pointerup' && down.moved < 5 && e.timeStamp - down.t < 500) {
    const el = document.elementFromPoint(e.clientX, e.clientY), blk = el?.closest('[data-i]')
    // 點格子不直接開維基：把資訊卡固定在點的地方旁邊（手機、電腦一樣），卡上有開維基的連結。
    // 已經有固定的卡：點別的地方＝收掉。上面的國名是連結，點了開國家的條目
    const hold = { pin: true } // 手機跟電腦一樣：卡片固定在點的地方旁邊（不會超出畫面，見 TipCard）
    const src = el?.closest('a[data-src]'), srt = el?.closest('[data-sort]') // 欄名下面、表格最下面的來源連結；可以排序的欄名
    if (src) window.open(src.href, '_blank', 'noopener') // 欄名下面的來源：開來源網站
    else if (srt) sortBy(srt.dataset.sort), (tip.value = null) // 欄名：排序
    else if (blk) tip.value = { ...termTip(blocks[blk.dataset.i].t, tipPos(e)), ...hold }
    else if (tip.value?.sheet || tip.value?.pin) tip.value = null
    else {
      // 上面的國名：滑鼠＝直接開國家的條目；觸控沒有滑過這回事、容易誤觸，不直接跳走：先出一張卡，卡上有連結
      const head = el?.closest('[data-c][data-url]')
      if (head && down.mouse) window.open(head.dataset.url, '_blank', 'noopener')
      else if (head) tip.value = { ...countryTip(head.dataset.c, tipPos(e)), pin: true }
    }
  }
  down = null
  dragging.value = false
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

let ro
onMounted(() => {
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) scroller.value.addEventListener(t, onTouch, { passive: false })
  let first = true
  ro = new ResizeObserver(() => {
    const r = scroller.value.getBoundingClientRect()
    if (!r.width) return // 切到地圖分頁、這一頁藏起來的時候
    if (first) ax = LEFT0.value, ay = TOP0.value, ux = uy = 0, first = false
    else anchor(axisW.value, headH.value)
    size.w = scroller.value.clientWidth, size.h = r.height // 寬不含直的捲軸（位置固定留著，見 scrollbar-gutter）
    if (!raf) apply(z.value)
  })
  ro.observe(scroller.value)
  window.addEventListener('keydown', onKey)
  loadPhotos()
})
onBeforeUnmount(() => {
  ro?.disconnect()
  cancelAnimationFrame(raf)
  window.removeEventListener('keydown', onKey)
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
