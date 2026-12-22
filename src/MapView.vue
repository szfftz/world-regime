<template>
  <!-- 地圖分頁：左邊是跟編年表一樣的時間軸（年份、世界大事），在上面點、拖選一天；右邊的世界地圖畫那一天各國領導人的左右光譜 -->
  <div class="pane">
    <ToolBar>
      <CountryPicker />
      <div class="tb-grp" role="group" aria-label="時間">
        <button type="button" class="btn btn-sm btn-tb" title="上一次領導人變動（←）" :disabled="!prevDay" @click="go(prevDay)"><span class="material-symbols-outlined">skip_previous</span></button>
        <button type="button" class="btn btn-sm btn-tb" :class="{ active: playing }" :aria-pressed="playing" title="播放／暫停（空白鍵）" @click="toggle"><span class="material-symbols-outlined">{{ playing ? 'pause' : 'play_arrow' }}</span><span class="lbl">{{ playing ? '暫停' : '播放' }}</span></button>
        <button type="button" class="btn btn-sm btn-tb" title="下一次領導人變動（→）" :disabled="!nextDay" @click="go(nextDay)"><span class="material-symbols-outlined">skip_next</span></button>
        <span class="day">{{ ymd(date) }}</span>
        <button type="button" class="btn btn-sm btn-tb" title="回到現在（資料截止日）" :disabled="date === H.asOf && !playing" @click="go(H.asOf)"><span class="material-symbols-outlined">restart_alt</span><span class="lbl">回到現在</span></button>
      </div>
      <div class="tb-grp" role="radiogroup" aria-label="地圖範圍">
        <button v-for="[k, l] in VIEWS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: view === k }" :aria-checked="view === k" :title="`地圖範圍：${l}`" @click="setView(k)">{{ l }}</button>
      </div>
      <!-- 顏色：左右色／政黨色；指標地圖：用某一項民主／自由指標替國家著色（V-Dem 兩項跟著日期逐年變） -->
      <div class="tb-grp" role="radiogroup" aria-label="顏色">
        <button v-for="[k, l, tip] in PAINTS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: indSel == null && paint === k }" :aria-checked="indSel == null && paint === k" :title="tip" @click="paint = k; indSel = null">{{ l }}</button>
      </div>
      <DropMenu :label="indSel == null ? '指標地圖' : `${indInfo.label} ${indInfo.year}`" icon="monitoring" title="指標地圖：用民主／自由指標替國家著色" :on="indSel != null" :width="240">
        <template #default="{ close }">
          <div class="dm-list">
            <button v-for="(o, i) in INDS" :key="i" type="button" class="dm-opt" :class="{ on: indSel === i }" @click="indSel = i; close()">{{ o.long ?? o.label }}<small>{{ SOURCES[o.src].short }} {{ o.yearly ? '逐年' : SOURCES[o.src].year }}</small></button>
            <div class="dm-sep"></div>
            <button type="button" class="dm-opt" :class="{ on: indSel == null }" @click="indSel = null; close()">關閉（用左右色／政黨色）</button>
          </div>
        </template>
      </DropMenu>
      <!-- 顯示：國家怎麼標、國家上寫什麼、照片、時間方向 -->
      <DropMenu label="顯示" icon="tune" title="顯示設定：國家怎麼標、國家上寫什麼、照片、時間方向">
        <div class="dm-row"><span>國家</span>
          <div class="tb-grp" role="radiogroup" aria-label="國家怎麼標"><button v-for="[k, l] in MAP_NATIONS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: mapNation === k }" :aria-checked="mapNation === k" @click="mapNation = k">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>寫什麼</span>
          <div class="tb-grp" role="radiogroup" aria-label="國家上寫什麼"><button v-for="[k, l, tip] in CONTENTS" :key="k" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: content === k }" :aria-checked="content === k" :title="tip" @click="content = k">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>加上</span>
          <div class="tb-grp" role="group" aria-label="地圖上顯示什麼"><button v-for="[k, l] in SHOW" :key="k" type="button" class="btn btn-sm btn-tb" :class="{ active: show[k] }" :aria-pressed="show[k]" @click="show[k] = !show[k]">{{ l }}</button></div>
        </div>
        <div class="dm-row"><span>時間</span>
          <div class="tb-grp" role="radiogroup" aria-label="時間方向"><button v-for="[k, l, tip] in ORDERS" :key="l" type="button" role="radio" class="btn btn-sm btn-tb" :class="{ active: rev === k }" :aria-checked="rev === k" :title="tip" @click="rev = k">{{ l }}</button></div>
        </div>
      </DropMenu>
    </ToolBar>

    <div ref="split" class="split">
      <!-- 左：時間軸（跟編年表左邊凍結的兩欄一樣），整段剛好一頁高；點、拖＝選日期 -->
      <div class="taxis" :class="{ scrubbing }" :style="{ width: `${AXIS}px` }">
        <div class="thead" :style="{ height: `${HEAD}px` }">
          <div class="head" :style="{ left: 0, width: `${YEAR_W}px` }"><b>年</b></div>
          <div v-if="EV_W" class="head" :style="{ left: `${YEAR_W}px`, width: `${EV_W}px` }"><b>世界大事</b></div>
        </div>
        <div ref="tbody" class="tbody" @pointerdown="onScrub" @pointermove="onScrub" @pointerup="endScrub" @pointercancel="endScrub" @mousemove="onAxisHover" @mouseleave="ghost = null">
          <span v-for="y in ticks" :key="y" class="year" :class="{ at: date.startsWith(`${y}-`) }" :title="`${y} 年`" :style="{ top: `${yy(y - Y0) * py}px`, width: `${YEAR_W}px` }">’{{ String(y).slice(2) }}</span>
          <!-- 左右光譜的長條：那一年有領導人的國家的平均（左紅右藍），畫在年份欄裡 -->
          <svg class="drift" :style="{ left: `${YEAR_W - 6}px` }" width="5" :height="size.th"><rect v-for="d in drift" :key="d.y" x="0" :y="d.top" width="5" :height="d.h" :fill="d.color" /></svg>
          <svg v-if="EV_W" class="leads" :style="{ left: `${YEAR_W}px` }" width="12" height="1"><path v-for="e in events" :key="e.date + e.label" :class="e.kind" :d="`M1 ${e.p}L9 ${e.ly}`" /></svg>
          <div v-for="e in (EV_W ? events : [])" :key="e.date + e.label" class="ev" :class="[e.kind, { past: e.date > date, at: e.date === date }]" :data-d="e.date" :title="`${e.tip}（點一下跳到這一天）`" :style="{ left: `${YEAR_W}px`, top: `${e.ly}px` }"><small>{{ ymd(e.date) }}</small>{{ e.label }}</div>
          <!-- 滑鼠移過去的預覽（點下去會選到這一天）、選到的那一天 -->
          <div v-if="ghost" class="phead ghost" :style="{ top: `${Math.min(size.th - 1, ghost.y)}px` }"><span>{{ compact ? ghost.label.slice(0, 3) : ghost.label }}</span></div>
          <div class="phead" :class="{ low: headY > size.th - 12, high: headY < 12 }" :style="{ top: `${Math.min(size.th - 1, headY)}px` }"><span>{{ compact ? `’${date.slice(2, 4)}` : ymd(date) }}</span></div>
        </div>
      </div>

      <!-- 右：世界地圖 -->
      <div ref="mapEl" class="map" :class="{ tiny, tall, panning }">
        <svg :width="size.w" :height="size.h" @mousemove="onMapHover" @mouseleave="hotKey = null, tip?.pin || (tip = null)" @click="onMapClick" @wheel.prevent="onMapWheel" @pointerdown="onMapDown" @pointermove="onMapPointer" @pointerup="onMapUp" @pointercancel="onMapUp" @dblclick.prevent="onMapDbl">
          <defs>
            <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="rgba(14, 14, 15, 0.42)" /></pattern>
          </defs>
          <g :transform="mapT">
            <path class="sphere" :d="layout.sphere" />
            <path class="graticule" :d="layout.grat" />
            <!-- 其他國家：灰色的底 -->
            <path class="others" :d="layout.others" />
            <g class="land">
              <g v-for="s in shapes" :key="s.key" class="country" :class="{ none: !s.run }" :data-k="s.key">
                <path :d="s.d" :fill="s.fill" />
                <path v-if="s.run?.auth && indSel == null" :d="s.d" fill="url(#hatch)" class="over" />
              </g>
            </g>
            <!-- 滑鼠移到的那一國：在最上面再畫一份，變亮、浮起來 -->
            <g v-if="hot" :key="hot.key" class="lift">
              <path :d="hot.d" :fill="hot.fill" />
              <path v-if="hot.run?.auth && indSel == null" :d="hot.d" fill="url(#hatch)" />
            </g>
          </g>
          <!-- 字（和照片）：位置是 labels 排過的，互相不會蓋到；被推離原位比較遠的畫一條細線指回去 -->
          <g v-for="s in labels" :id="`lab-${s.key}`" :key="s.key" class="label">
            <line v-if="s.far" class="lead" :x1="s.x" :y1="s.ay" :x2="s.lx" :y2="s.cy" />
            <g v-if="s.face" class="face">
              <circle :cx="s.lx" :cy="s.fy" :r="FACE / 2 + 1.5" :fill="s.ring" />
              <circle v-if="s.logo" :cx="s.lx" :cy="s.fy" :r="FACE / 2" fill="#fff" />
              <image :href="s.img" :x="s.lx - FACE / 2 + (s.logo ? 3 : 0)" :y="s.fy - FACE / 2 + (s.logo ? 3 : 0)" :width="FACE - (s.logo ? 6 : 0)" :height="FACE - (s.logo ? 6 : 0)" :preserveAspectRatio="s.logo ? 'xMidYMid meet' : 'xMidYMin slice'" />
            </g>
            <text :x="s.lx" :y="s.ly">
              <tspan v-if="unitOn" class="unit" :x="s.lx">{{ s.zh }}</tspan>
              <tspan v-if="showLead && s.run" class="name" :x="s.lx" :dy="unitOn ? '1.15em' : 0">{{ s.run.name }}<tspan v-if="s.tag" class="tag" dx="2">{{ s.tag }}</tspan></tspan>
              <tspan v-if="showParty && s.run" class="party" :x="s.lx" :dy="unitOn || showLead ? '1.15em' : 0">{{ s.run.party }}</tspan>
            </text>
            <image v-if="s.flag" class="flag" :href="s.flag" :x="s.lx - s.flw / 2" :y="s.fly" :width="s.flw" :height="s.flh" preserveAspectRatio="none" />
          </g>
          <use v-if="hot" :href="`#lab-${hot.key}`" class="lift-label" />
          <!-- 微型國家的圓點：畫在國界、浮起、國名之上；疊到的會排開，並用細線指回原位 -->
          <g class="dots">
            <g v-for="s in dots" :key="s.key" :data-k="s.key">
              <line v-if="s.far" class="dot-lead" :x1="s.x0" :y1="s.y0" :x2="s.x" :y2="s.y" />
              <circle :cx="s.x" :cy="s.y" :r="s.r" :fill="s.fill" class="dot-c" :class="{ hot: hotKey === s.key, none: !s.run }" />
            </g>
          </g>
        </svg>
        <!-- 地圖控制：放大、縮小、回到原本的範圍 -->
        <div class="map-ctl kcard" role="group" aria-label="地圖控制" @pointerdown.stop @dblclick.stop @wheel.stop>
          <button type="button" title="放大（+）" :disabled="k >= MAX_K" @click="zoomStep(1)"><span class="material-symbols-outlined">zoom_in</span></button>
          <button type="button" class="pct" title="縮放回到 100%" :disabled="k === 1 && pan.x === 0 && pan.y === 0" @click="resetZoom">{{ Math.round(k * 100) }}%</button>
          <button type="button" title="縮小（-）" :disabled="k <= MIN_K" @click="zoomStep(-1)"><span class="material-symbols-outlined">zoom_out</span></button>
          <button type="button" title="回到原本的範圍（0）" :disabled="k === 1 && pan.x === 0 && pan.y === 0" @click="resetZoom"><span class="material-symbols-outlined">restart_alt</span></button>
        </div>
        <!-- 左下角的摘要卡。平常：那一天的日期、各光譜幾國、平均落在哪裡；
             指標地圖：圖例（分類的：政體、體制＝每一類各幾國；數字的：色階、最低／最高、平均），註明出處和年份 -->
        <div ref="sumEl" class="sum kcard">
          <template v-if="indSel != null">
            <div class="kcard-head"><b class="kcard-title">{{ indInfo.label }} {{ indInfo.year }}</b><span class="kcard-sub">{{ indInfo.n }} 國有資料</span></div>
            <template v-if="indInfo.cats">
              <div class="meter"><span v-for="c in indInfo.cats" :key="c.label" :style="{ flex: c.n, background: c.color }"></span></div>
              <div class="sum-tally"><span v-for="c in indInfo.cats" :key="c.label"><i class="dot" :style="{ background: c.color }"></i>{{ c.label }} <b>{{ c.n }}</b></span></div>
            </template>
            <template v-else>
              <div class="meter ramp" :style="{ background: `linear-gradient(90deg, ${RAMP.join(', ')})` }"></div>
              <div class="meter-axis"><span>{{ indInfo.lo }}</span><span class="mid">平均 {{ indInfo.avg }}</span><span>{{ indInfo.hi }}</span></div>
            </template>
            <div class="ind-src">來源：<a :href="SOURCES[indInfo.src].url" target="_blank" rel="noopener">{{ SOURCES[indInfo.src].by }}</a><template v-if="indInfo.fixed">（只有 {{ indInfo.year }} 一年，不隨日期變）</template></div>
          </template>
          <template v-else>
            <div class="kcard-head"><b class="kcard-title">{{ date.replaceAll('-', '.') }}</b><span class="kcard-sub">{{ live }} 國有領導人・{{ authN }} 國威權</span></div>
            <div class="meter" :title="`平均：${avg.toFixed(2)}（-3 極左 … +3 極右）`">
              <span v-for="p in tallyBar" :key="p.key" :style="{ flex: p.n, background: p.color }"></span>
            </div>
            <div class="meter-axis"><span>左 {{ left }}</span><span class="mid">{{ avgLabel }}</span><span>右 {{ right }}</span></div>
            <div class="sum-tally">
              <span v-for="p in tally" :key="p.key"><i class="dot" :style="{ background: p.color }"></i>{{ p.label }} <b>{{ p.n }}</b></span>
            </div>
          </template>
        </div>
        <!-- 右邊：滑鼠移到的那一國的歷任領導人（移開後留著，可以捲；點一列＝跳到那一任就任那天） -->
        <aside v-if="panel" class="hist kcard" :class="{ below }" :style="below ? { top: `${histTop}px`, bottom: `${size.sh + 16}px` } : null">
          <a class="kcard-head" :href="countryUrl(panel.c)" target="_blank" rel="noopener" :title="`維基百科：${panel.c.zhwiki || panel.c.zh}`"><b class="kcard-title"><img v-if="flagOf(panel.c.key)" class="hflag" :src="flagOf(panel.c.key)" alt="" />{{ panel.c.zh }}</b><span class="kcard-sub">{{ panel.c.office }}・{{ panel.rows.length }} 任</span><span class="material-symbols-outlined hn-link">open_in_new</span></a>
          <!-- 目前民主／威權、各項指標（出處見每一格的說明） -->
          <div class="hist-ind">
            <i v-if="panel.reg" class="reg" :class="panel.reg.demo ? 'demo' : 'auto'" :title="panel.reg.detail">目前{{ panel.reg.label }}</i>
            <span v-for="(x, i) in panel.ind" :key="i" class="hi" :title="x.tip"><small>{{ INDS[i].tag ?? INDS[i].label }}</small>{{ x.text ?? '—' }}</span>
          </div>
          <a v-if="panel.now" class="hist-now" :href="panel.now.url" target="_blank" rel="noopener" :title="`維基百科：${panel.now.name}`">
            <img v-if="panel.now.photo" class="hn-photo" :src="panel.now.photo" alt="" />
            <span v-else class="ph">{{ panel.now.name[0] }}</span>
            <span class="material-symbols-outlined hn-link">open_in_new</span>
            <span class="hn-body">
              <span class="hn-name">{{ panel.now.name }}<em v-for="g in panel.now.tags" :key="g">{{ g }}</em></span>
              <span v-if="panel.now.life" class="hn-dim">{{ panel.now.life }}</span>
              <span class="hn-row"><img v-if="panel.now.plogo" class="hn-logo" :src="panel.now.plogo" alt="" /><i class="dot" :style="{ background: panel.now.pcolor }"></i>{{ panel.now.party }}</span>
              <span class="hn-row"><i class="dot" :style="{ background: panel.now.color }"></i>{{ panel.now.lean }}</span>
              <span class="hn-row">{{ panel.now.from }} – {{ panel.now.to }}</span>
              <span class="hn-dim">在任 {{ panel.now.dur }}<template v-if="panel.now.terms > 1">・共 {{ panel.now.terms }} 任</template></span>
              <span v-if="panel.now.note" class="hn-dim hn-note">{{ panel.now.note }}</span>
            </span>
          </a>
          <div v-else class="hist-empty">這一天還沒有資料（國家尚未成立、獨立，或被占領）</div>
          <div ref="histList" class="hist-list">
            <div v-for="r in panel.rows" :key="r.t.start" role="button" tabindex="0" class="hist-row" :class="{ on: r.on }" :title="`跳到 ${ymd(r.t.start)}`" @click="go(r.t.start)" @keydown.enter="go(r.t.start)">
              <i :class="{ acting: r.t.acting, noted: r.t.auth }" :style="{ background: r.color }"></i>
              <img v-if="photos[r.t.en]" class="hr-photo" :src="photos[r.t.en]" alt="" loading="lazy" />
              <span v-else class="hr-photo none">{{ r.t.name[0] }}</span>
              <span class="hr-main"><b>{{ r.t.name }}</b><em v-for="g in r.tags" :key="g">{{ g }}</em><small>{{ r.t.party }}</small></span>
              <span class="hr-date">{{ ymd(r.t.start) }}<br>{{ endOf(r.t) }}</span>
              <a class="hr-wiki" :href="termUrl(r.t)" target="_blank" rel="noopener" :title="`維基百科：${r.t.name}`" :aria-label="`維基百科：${r.t.name}`" @click.stop @keydown.enter.stop><span class="material-symbols-outlined">open_in_new</span></a>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <TipCard :tip="tip" @close="tip = null" />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { geoBounds, geoContains, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import WORLD from 'world-atlas/countries-50m.json'
import CountryPicker from './CountryPicker.vue'
import DropMenu from './DropMenu.vue'
import TipCard from './TipCard.vue'
import ToolBar from './ToolBar.vue'
import { INDS, RAMP, SOURCES, VDEM_YEARS, indAt, indicators, regimeNow } from './indicators.js'
import { NATIONS, ORDERS, picked, rev } from './mode.js'
import { COLOR, LEANS, SCORE, UNKNOWN, colorOf, yr, ymd } from './parties.js'
import { partyColor } from './partyColors.js'
import { BY_KEY, COUNTRIES, EVS, H, NOW as TODAY, Y0, Y1, countryUrl, endOf, flagOf, fromYr, partyLogo, photos, termTags, termTip, termUrl, tipPos } from './shared.js'
import { vacant } from './theme.js'

const HEAD = 40
const NARROW = 720
const SPEED = 3 // 播放：一秒走幾年
const SHOW = [['photo', '照片']]
// 國家怎麼標：不標／國名／國旗／一起（地圖預設不標，字太多）
const MAP_NATIONS = [['none', '不標'], ...NATIONS]
const mapNation = ref('none')
const unitOn = computed(() => mapNation.value === 'name' || mapNation.value === 'both'), flagOn = computed(() => mapNation.value === 'flag' || mapNation.value === 'both')
// 國家上寫什麼：領導人／政黨／兩個都寫
const CONTENTS = [['none', '不標', '國家上不寫領導人、政黨'], ['lead', '領導人', '寫領導人'], ['party', '政黨', '寫政黨'], ['both', '一起', '領導人、政黨都寫（兩行）']]
const content = ref('lead')
const showLead = computed(() => content.value === 'lead' || content.value === 'both'), showParty = computed(() => content.value === 'party' || content.value === 'both')
const show = reactive({ photo: false })
// 國家的顏色：左右光譜／黨的代表色
const PAINTS = [['lean', '左右色', '顏色＝左右光譜：左派紅、右派藍'], ['party', '政黨色', '顏色＝黨的代表色']]
const paint = ref('lean')
const tint = (t) => (paint.value === 'party' ? partyColor(t.country, t.party, t.pcolor) : colorOf(t))
// ── 指標地圖：indSel＝indicators.js 的 INDS 第幾項（null＝關掉，用左右色／政黨色）；色階低＝褐、高＝綠
const indSel = ref(null)
// V-Dem 兩項用地圖那一天的年份（超出資料的範圍：用最早／最晚那一年）；其他只有最新一年
const indYear = computed(() => Math.min(VDEM_YEARS[1], Math.max(VDEM_YEARS[0], +date.value.slice(0, 4))))
const indVal = (key, i = indSel.value) => indAt(key, i, indYear.value)
function indColor(key) {
  const v = indVal(key)
  if (v == null) return null
  const o = INDS[indSel.value]
  if (o.cats) return o.cats[v].color
  const [lo, hi] = o.range, t = Math.min(1, Math.max(0, (v - lo) / (hi - lo))) * (RAMP.length - 1), k = Math.min(RAMP.length - 2, Math.floor(t))
  return mix(RAMP[k], RAMP[k + 1], t - k)
}
// 圖例：有資料的國家數；分類的：每一類幾國（沒有的不列）；數字的：最低／最高／平均
const indInfo = computed(() => {
  const i = indSel.value ?? 0, o = INDS[i], vals = COUNTRIES.filter((c) => picked.value.has(c.key)).map((c) => indVal(c.key, i)).filter((v) => v != null)
  const fmt = (v) => v.toFixed(o.digits)
  return { label: o.long ?? o.label, src: o.src, year: o.yearly ? indYear.value : SOURCES[o.src].year, fixed: !o.yearly, n: vals.length,
    cats: o.cats?.map((c, v) => ({ ...c, n: vals.filter((x) => x === v).length })).filter((c) => c.n),
    lo: o.range ? `${fmt(o.range[0])}（低）` : '', hi: o.range ? `${fmt(o.range[1])}（高）` : '', avg: vals.length && o.range ? fmt(vals.reduce((a, b) => a + b, 0) / vals.length) : '—' }
})
// 地圖範圍：經緯度的框（西、南、東、北）
const VIEWS = [['world', '全球'], ['asia', '亞太'], ['europe', '歐洲'], ['americas', '美洲'], ['africa', '中東・非洲']]
const BOX = { world: [-168, -56, 180, 78], asia: [24, -47, 179, 56], africa: [-20, -36, 55, 38], europe: [-24, 34.5, 42, 70.5], americas: [-128, -55, -34, 58] }
const view = ref('world')
const MIN_AREA = 900, ALWAYS = ['tw', 'kr', 'jp', 'il'] // 比這個小（px²）的國家不寫字（全球範圍 900、其他範圍 60）；微型國家畫圓點，滑過去看右邊那一欄
// 地圖縮放、平移：滾輪／兩指／＋－；拖曳移動。換範圍時回到 100%
const MIN_K = 1, MAX_K = 8, ZSTOPS = [1, 1.25, 1.5, 2, 3, 4, 6, 8]
const k = ref(1), pan = reactive({ x: 0, y: 0 })
const mapT = computed(() => `translate(${pan.x} ${pan.y}) scale(${k.value})`)
const panning = ref(false), moving = ref(false)
let skipClick = false, moveTimer = 0
const setView = (v) => { view.value = v; resetZoom() }
function resetZoom() { k.value = 1; pan.x = pan.y = 0 }
function clampPan() {
  const m = 48
  pan.x = Math.min(size.w - m, Math.max(m - k.value * size.w, pan.x))
  pan.y = Math.min(size.h - m, Math.max(m - k.value * size.h, pan.y))
}
function zoomAt(nk, x, y) {
  nk = Math.min(MAX_K, Math.max(MIN_K, nk))
  const k0 = k.value || 1
  pan.x = x - (nk / k0) * (x - pan.x)
  pan.y = y - (nk / k0) * (y - pan.y)
  k.value = nk
  clampPan()
}
function zoomStep(dir) {
  const next = dir > 0 ? ZSTOPS.find((s) => s > k.value * 1.01) : ZSTOPS.findLast((s) => s < k.value / 1.01)
  zoomAt(next ?? k.value, size.w / 2, size.h / 2)
}
function markMoving() {
  moving.value = true
  clearTimeout(moveTimer)
  moveTimer = setTimeout(() => { moving.value = false }, 140)
}
function mapXY(e) {
  const r = mapEl.value.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}

// ── 選到的那一天
const tv = ref(TODAY)
const date = computed(() => (tv.value === TODAY ? H.asOf : tv.value >= Y1 ? H.until : fromYr(Math.max(Y0, tv.value))))
const go = (d) => { playing.value = false; tv.value = Math.min(Y1, Math.max(Y0, yr(d))) }
// 領導人有變動的日子：上一次、下一次
const CHANGES = [...new Set(COUNTRIES.flatMap((c) => c.runs.map((t) => t.start)))].filter((d) => yr(d) > Y0).sort()
const prevDay = computed(() => CHANGES.findLast((d) => d < date.value))
const nextDay = computed(() => CHANGES.find((d) => d > date.value))
const playing = ref(false)
let raf = 0, last = 0
function step(now) {
  if (!playing.value) return (raf = 0)
  tv.value = Math.min(TODAY, tv.value + ((now - last) / 1000) * SPEED)
  last = now
  if (tv.value >= TODAY) tv.value = TODAY, playing.value = false
  raf = requestAnimationFrame(step)
}
function toggle() {
  playing.value = !playing.value
  if (!playing.value) return
  if (tv.value >= TODAY) tv.value = Y0
  last = performance.now()
  if (!raf) raf = requestAnimationFrame(step)
}

// ── 左邊的時間軸
const split = ref(null), tbody = ref(null), mapEl = ref(null), sumEl = ref(null)
const size = reactive({ w: 800, h: 600, page: 1200, th: 600, sh: 96 }) // 地圖的寬高、整頁的寬、時間軸的高、摘要卡的高
const compact = computed(() => size.page < NARROW || size.th < 380) // 手機直放、橫放：大事收起來
const YEAR_W = computed(() => (compact.value ? 36 : 28)) // 手機寬一點，手指才拖得到
const tiny = computed(() => size.h < 320)
const HIST_W = 272
// 直的畫面（手機、平板直放）：由上往下排＝縮放鈕、地圖、歷任領導人、摘要；放不下歷任領導人（矮的手機）就把地圖放在中間
const tall = computed(() => size.h > size.w * 1.1)
const mapH = computed(() => (size.w - 28) * (view.value === 'world' ? 0.54 : 0.8))
const TALL_TOP = 54
const histTop = computed(() => Math.round(TALL_TOP + mapH.value + 8))
const below = computed(() => tall.value && size.h - size.sh - 16 - histTop.value >= 180)
const wide = computed(() => !below.value && size.w >= 660 && !tiny.value) // 歷任領導人放在右邊
const FACE = computed(() => (tiny.value ? 16 : compact.value ? 22 : 28))
const EV_W = computed(() => (compact.value ? 0 : 150))
const AXIS = computed(() => YEAR_W.value + EV_W.value)
const py = computed(() => size.th / (Y1 - Y0))
const ticks = computed(() => {
  const step = py.value >= 20 ? 1 : py.value >= 8 ? 2 : 5
  const out = []
  for (let v = Math.ceil(Y0 / step) * step; v <= Y1; v += step) out.push(v)
  return out
})
const SPAN = Y1 - Y0
const yy = (v) => (rev.value ? SPAN - v : v)
const headY = computed(() => yy(tv.value - Y0) * py.value)
const events = computed(() => {
  let prev = -99
  return EVS.map((e) => ({ ...e, p: yy(e.y) * py.value })).sort((a, b) => a.p - b.p).map((e) => ({ ...e, ly: (prev = Math.max(e.p, prev + 13)) }))
})
// 那一天誰在任
const runAt = (c, d) => c.runs.find((t) => t.start <= d && d < t.end)
// 平均分數 → 顏色（-3 深紅 … 0 紫灰 … +3 深藍）
const mix = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`
const scoreColor = (v) => (v < 0 ? mix(COLOR.c, COLOR.l, Math.min(1, -v / 1.5)) : mix(COLOR.c, COLOR.r, Math.min(1, v / 1.5)))
// 年份欄旁邊的細長條：每一年（取 7 月 1 日那天）有領導人的國家的平均
const DRIFT = computed(() => {
  const out = []
  for (let y = Math.ceil(Y0); y < Math.floor(Math.min(Y1, TODAY + 1)); y++) {
    const d = `${y}-07-01`, s = COUNTRIES.filter((c) => picked.value.has(c.key)).map((c) => runAt(c, d)).filter((t) => t?.lean).map((t) => SCORE[t.lean])
    if (s.length) out.push({ y, v: s.reduce((a, b) => a + b, 0) / s.length })
  }
  return out
})
// 每一條佔那一整年（1 月 1 日到年底；今年只到今天），跟時間軸上的日期對齊
const drift = computed(() => DRIFT.value.map((d) => {
  const a = yy(d.y - Y0) * py.value, b = yy(Math.min(d.y + 1, TODAY) - Y0) * py.value
  return { y: d.y, top: Math.min(a, b), h: Math.abs(b - a) + 0.5, color: scoreColor(d.v) }
}))
// 在時間軸上點、拖＝選那一天
const scrubbing = ref(false)
function onScrub(e) {
  if (e.type === 'pointerdown') {
    if (e.button !== 0) return
    scrubbing.value = true
    playing.value = false
    tip.value = null
    tbody.value.setPointerCapture(e.pointerId)
  }
  if (!scrubbing.value) return
  tv.value = pick(e).v
  ghost.value = null
}
const endScrub = () => (scrubbing.value = false)
function pick(e) {
  const r = tbody.value.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
  const ev = !scrubbing.value || e.type === 'pointerdown' ? e.target.closest?.('.ev[data-d]') : null
  let v = ev ? yr(ev.dataset.d) : Y0 + yy(y / py.value)
  if (!ev && x < YEAR_W.value) v = Math.round(v)
  return { v: Math.min(Y1, Math.max(Y0, v)) }
}
const ghost = ref(null)
function onAxisHover(e) {
  if (scrubbing.value) return (ghost.value = null)
  const { v } = pick(e)
  ghost.value = { y: yy(v - Y0) * py.value, label: ymd(v >= Y1 ? H.until : fromYr(v)) }
}

// ── 地圖
// world-atlas 的英文國名 → 資料的國家代碼
const NAME = { China: 'cn', Taiwan: 'tw', Japan: 'jp', 'South Korea': 'kr', Philippines: 'ph', Singapore: 'sg', Thailand: 'th', Malaysia: 'my', Indonesia: 'id', Russia: 'ru', Turkey: 'tr', Iran: 'ir', Egypt: 'eg', 'South Africa': 'za', Australia: 'au', 'New Zealand': 'nz', 'United Kingdom': 'gb', Ireland: 'ie', France: 'fr', Germany: 'de', Netherlands: 'nl', Belgium: 'be', Switzerland: 'ch', Austria: 'at', Italy: 'it', Spain: 'es', Sweden: 'se', Norway: 'no', Denmark: 'dk', Finland: 'fi', Iceland: 'is', Poland: 'pl', Hungary: 'hu', Czechia: 'cz', Slovakia: 'sk', Greece: 'gr', 'United States of America': 'us', Canada: 'ca', Mexico: 'mx', Brazil: 'br', Venezuela: 've', Chile: 'cl', Argentina: 'ar', Paraguay: 'py', Uruguay: 'uy', Ukraine: 'ua', India: 'in', Portugal: 'pt', Luxembourg: 'lu', Estonia: 'ee', Latvia: 'lv', Lithuania: 'lt', Slovenia: 'si', Croatia: 'hr', Romania: 'ro', Bulgaria: 'bg', Cyprus: 'cy', Malta: 'mt', Israel: 'il', Mongolia: 'mn', 'Sri Lanka': 'lk', Colombia: 'co', Peru: 'pe', 'Costa Rica': 'cr', Panama: 'pa', 'Dominican Rep.': 'do', Jamaica: 'jm', Ghana: 'gh', Botswana: 'bw', Namibia: 'na', Mauritius: 'mu', 'North Korea': 'kp', Myanmar: 'mm', Vietnam: 'vn', Laos: 'la', Cambodia: 'kh', Brunei: 'bn', 'Timor-Leste': 'tl', Pakistan: 'pk', Bangladesh: 'bd', Nepal: 'np', Bhutan: 'bt', Maldives: 'mv', Afghanistan: 'af', Kazakhstan: 'kz', Uzbekistan: 'uz', Kyrgyzstan: 'kg', Tajikistan: 'tj', Turkmenistan: 'tm', Georgia: 'ge', Armenia: 'am', Azerbaijan: 'az', Iraq: 'iq', Syria: 'sy', Jordan: 'jo', Lebanon: 'lb', 'Saudi Arabia': 'sa', Yemen: 'ye', Oman: 'om', 'United Arab Emirates': 'ae', Kuwait: 'kw', Qatar: 'qa', Bahrain: 'bh', Belarus: 'by', Moldova: 'md', Serbia: 'rs', 'Bosnia and Herz.': 'ba', Macedonia: 'mk', Albania: 'al', Kosovo: 'xk', Montenegro: 'me', Liechtenstein: 'li', Monaco: 'mc', Andorra: 'ad', 'San Marino': 'sm', Vatican: 'va', 'Papua New Guinea': 'pg', Fiji: 'fj', 'Solomon Is.': 'sb', Vanuatu: 'vu', Samoa: 'ws', Tonga: 'to', Kiribati: 'ki', Nauru: 'nr', Palau: 'pw', 'Marshall Is.': 'mh', Micronesia: 'fm', Morocco: 'ma', Algeria: 'dz', Tunisia: 'tn', Libya: 'ly', Sudan: 'sd', 'S. Sudan': 'ss', Mauritania: 'mr', Ethiopia: 'et', Eritrea: 'er', Somalia: 'so', Djibouti: 'dj', Kenya: 'ke', Uganda: 'ug', Tanzania: 'tz', Rwanda: 'rw', Burundi: 'bi', 'Dem. Rep. Congo': 'cd', Congo: 'cg', Gabon: 'ga', 'Eq. Guinea': 'gq', Cameroon: 'cm', 'Central African Rep.': 'cf', Chad: 'td', 'São Tomé and Principe': 'st', Nigeria: 'ng', Niger: 'ne', Benin: 'bj', Togo: 'tg', 'Burkina Faso': 'bf', Mali: 'ml', Senegal: 'sn', Gambia: 'gm', 'Guinea-Bissau': 'gw', Guinea: 'gn', 'Sierra Leone': 'sl', Liberia: 'lr', "Côte d'Ivoire": 'ci', 'Cabo Verde': 'cv', Angola: 'ao', Zambia: 'zm', Zimbabwe: 'zw', Malawi: 'mw', Mozambique: 'mz', Madagascar: 'mg', Lesotho: 'ls', eSwatini: 'sz', Comoros: 'km', Seychelles: 'sc', Guatemala: 'gt', Honduras: 'hn', 'El Salvador': 'sv', Nicaragua: 'ni', Belize: 'bz', 'Trinidad and Tobago': 'tt', Ecuador: 'ec', Bolivia: 'bo', Guyana: 'gy', Suriname: 'sr', Cuba: 'cu', Haiti: 'ht', Bahamas: 'bs', Barbados: 'bb', 'Saint Lucia': 'lc', Grenada: 'gd', 'St. Vin. and Gren.': 'vc', 'St. Kitts and Nevis': 'kn', 'Antigua and Barb.': 'ag', Dominica: 'dm', Somaliland: 'so' }
// 字放的位置（經緯度）：形狀不規則、有很多島或海外領土的國家手動指定；其他用最大那一塊的重心
const ANCHOR = { ru: [95, 62], ca: [-102, 57], us: [-99, 39], cl: [-71, -32], no: [9, 61.5], se: [15.5, 62.5], fi: [26, 63], it: [12.5, 42.8], gr: [22, 39.6], my: [102, 4], id: [114, -1], ph: [122.5, 12], jp: [138.5, 36.5], nz: [172.5, -41.5], dk: [9.3, 56.1], fr: [2.4, 46.6], gb: [-1.8, 52.8], nl: [5.6, 52.3], at: [14.3, 47.6], cz: [15.4, 49.8], sk: [19.5, 48.7], ch: [8.2, 46.8], be: [4.6, 50.6], kr: [127.8, 36.4], tw: [121, 23.7], za: [24.5, -29.5], au: [134, -25.5], mx: [-102, 23.5], ar: [-65, -35], br: [-52, -10], ve: [-66, 7.5], py: [-58, -23.3], uy: [-56, -32.8], in: [79, 22], ua: [31.5, 49], pt: [-8, 39.7], co: [-73.5, 4], pe: [-75, -9.5], pa: [-80.2, 8.5], cr: [-84.1, 10], hr: [15.6, 45.4], gh: [-1.2, 7.9], tj: [71.1, 38.6] }
const ALL = feature(WORLD, WORLD.objects.countries).features.filter((f) => f.properties.name !== 'Antarctica')
// 同一國有好幾塊（索馬利亞＋索馬利蘭）：合成一個 MultiPolygon
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
const MERGE = {}
for (const f of ALL) { const k = NAME[f.properties.name]; if (BY_KEY[k]) (MERGE[k] ??= []).push(...polysOf(f.geometry)) }
// 地圖檔裡沒有形狀的國家（吐瓦魯）：畫一個點
const POINT = { tv: [179.2, -8.5] }
const OURS = [...Object.entries(MERGE).map(([key, p]) => ({ key, f: { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: p } } })), ...Object.entries(POINT).filter(([k]) => BY_KEY[k]).map(([key, c]) => ({ key, f: null, pt: c }))]
const OTHERS = { type: 'FeatureCollection', features: ALL.filter((f) => !BY_KEY[NAME[f.properties.name]]) }
// 每一國的經緯度範圍 [[西, 南], [東, 北]]（跨 180° 經線的國家西 > 東）：找「這一點在哪一國」時先用它篩掉大部分國家
const LAND = OURS.filter((o) => o.f).map((o) => ({ ...o, bounds: geoBounds(o.f) }))
const inBounds = ([[w, s], [e, n]], [x, y]) => y >= s && y <= n && (w <= e ? x >= w && x <= e : x >= w || x <= e)
const DOT_AREA = 12 // 畫出來比這個小（px²，100% 時）的國家＝微型國家，畫圓點
const GRAT = geoGraticule10()
const layout = computed(() => {
  const { w, h } = size, pad = 14
  const [x0, y0, x1, y1] = BOX[view.value]
  const frame = { type: 'MultiPoint', coordinates: [x0, (x0 + x1) / 2, x1].flatMap((x) => [y0, (y0 + y1) / 2, y1].map((y) => [x, y])) }
  // 左上的摘要、右邊的歷任領導人蓋在地圖上：地圖的框避開右邊那一欄
  const right = w - pad - (wide.value ? HIST_W + 12 : 0)
  // 直的畫面：地圖靠上，下面留給歷任領導人、摘要；沒放歷任領導人時地圖在剩下的地方置中
  const room = h - size.sh - 16 // 摘要卡的上緣
  const top = !tall.value ? pad : below.value ? TALL_TOP : TALL_TOP + Math.max(0, (room - TALL_TOP - mapH.value) / 2)
  const bottom = tall.value ? Math.min(room, top + mapH.value) : h - pad
  const proj = geoNaturalEarth1().fitExtent([[pad, top], [Math.max(pad + 80, right), Math.max(top + 80, bottom)]], frame)
  const path = geoPath(proj)
  const list = OURS.map(({ key, f, pt }) => {
    const c = BY_KEY[key]
    if (pt) { const [x, y] = proj(pt); return { key, zh: c.zh, c, d: '', cx: x, cy: y, area: 0, dot: true } }
    const big = polysOf(f.geometry).map((p) => ({ type: 'Polygon', coordinates: p })).reduce((a, b) => (path.area(b) > path.area(a) ? b : a))
    const [cx, cy] = ANCHOR[key] ? proj(ANCHOR[key]) : path.centroid(big)
    const area = path.area(f)
    return { key, zh: c.zh, c, d: path(f), cx, cy, area, dot: (area < DOT_AREA || key === 'hr') && key !== 'tw' }
  })
  // big＝不是微型的國家：圓點排開時不要落在它們上面
  return { list, big: new Set(list.filter((s) => s.area >= DOT_AREA).map((s) => s.key)), others: path(OTHERS), sphere: path({ type: 'Sphere' }), grat: path(GRAT), proj }
})
// 代理：顏色壓暗
const dim = (hex) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.55 + [14, 14, 15][(i - 1) / 2] * 0.45).toString(16).padStart(2, '0')).join('')}`
const shapes = computed(() => {
  const d = date.value
  return layout.value.list.map((s) => {
    const run = picked.value.has(s.key) ? runAt(s.c, d) : null // 沒勾的國家：灰色、不算
    if (indSel.value != null) {
      // 指標地圖：有勾、有資料的國家照指標著色，其他灰色
      const ic = picked.value.has(s.key) ? indColor(s.key) : null
      return { ...s, run, fill: ic ?? vacant(), tag: run ? termTags(run).filter((g) => g !== '現任').join('・') : '', ring: ic ?? vacant() }
    }
    const col = run ? tint(run) : vacant()
    return { ...s, run, fill: run?.acting ? dim(col) : col, tag: run ? termTags(run).filter((g) => g !== '現任').join('・') : '', ring: run ? tint(run) : vacant() }
  })
})
const byKey = computed(() => Object.fromEntries(shapes.value.map((s) => [s.key, s])))
// 縮放、平移之後的畫面座標：字跟著國家走，面積變大的小國也開始寫字
const placed = computed(() => shapes.value.map((s) => ({ ...s, cx: k.value * s.cx + pan.x, cy: k.value * s.cy + pan.y, area: s.area * k.value * k.value })))
// 畫面上 (x, y) 那一點落在哪一國（沒有＝null）：先用經緯度範圍篩，再仔細算（每一國逐一 geoContains 很慢）
function landAt(x, y) {
  const ll = layout.value.proj.invert([(x - pan.x) / k.value, (y - pan.y) / k.value])
  if (!ll) return null
  for (const { key, f, bounds } of LAND) if (inBounds(bounds, ll) && geoContains(f, ll)) return key
  return null
}
// 圓點的位置（畫面座標）：疊到就推開，但不落到別的大國上面；拖曳、縮放當中先不排，停下來再排。
// 只跟版面、縮放、平移有關：換日期、播放時只換顏色（dots），不用重排
const SPREAD = 18 // 最多被推離原位多遠
const dotSpots = computed(() => {
  const r = view.value !== 'world' ? 5 : size.w < 480 ? 2.5 : 3.5, gap = r * 2 + 1.4, { big } = layout.value
  const list = layout.value.list.filter((s) => s.dot).map((s) => { const x = k.value * s.cx + pan.x, y = k.value * s.cy + pan.y; return { key: s.key, area: s.area, x, y, x0: x, y0: y, r } })
    .filter((s) => s.x > -40 && s.x < size.w + 40 && s.y > -40 && s.y < size.h + 40)
  for (let it = 0; it < (moving.value ? 0 : 140); it++) {
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const A = list[a], B = list[b]
      let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy)
      if (d >= gap) continue
      if (d < 0.01) { dx = a % 2 ? 0.01 : -0.01; dy = 0.01; d = Math.hypot(dx, dy) }
      dx /= d; dy /= d
      const push = (gap - d) / 2
      A.x -= dx * push; A.y -= dy * push
      B.x += dx * push; B.y += dy * push
    }
    for (const L of list) {
      L.x += (L.x0 - L.x) * 0.015; L.y += (L.y0 - L.y) * 0.015 // 一點拉回原位的力
      const dist = Math.hypot(L.x - L.x0, L.y - L.y0)
      if (dist > SPREAD) { L.x = L.x0 + (L.x - L.x0) * SPREAD / dist; L.y = L.y0 + (L.y - L.y0) * SPREAD / dist }
      // 被推到別的大國上面：往回拉一半（還在原位附近的不用查）
      if (dist > 2) {
        const hit = landAt(L.x, L.y)
        if (hit && hit !== L.key && big.has(hit)) { L.x += (L.x0 - L.x) * 0.5; L.y += (L.y0 - L.y) * 0.5 }
      }
      L.x = Math.min(size.w - L.r - 2, Math.max(L.r + 2, L.x))
      L.y = Math.min(size.h - L.r - 2, Math.max(L.r + 2, L.y))
    }
  }
  // 大的先畫、小的後畫；被推離原位的畫一條細線指回去（far）
  return list.sort((a, b) => b.area - a.area).map((s) => ({ ...s, far: Math.hypot(s.x - s.x0, s.y - s.y0) > 2.5 }))
})
// 圓點：位置＋那一天的顏色、領導人
const dots = computed(() => dotSpots.value.map((p) => ({ ...byKey.value[p.key], ...p })))
// 字（和照片）排位置：每一國的字佔一個方框，從原本的位置出發，疊到就互相推開，同時有一點拉回原位的力
const labels = computed(() => {
  const F = FACE.value, fs = tiny.value ? 9 : compact.value || view.value === 'world' ? 10 : 12
  const list = placed.value.filter((s) => s.cx > -50 && s.cx < size.w + 50 && s.cy > -50 && s.cy < size.h + 50 && (s.run || mapNation.value !== 'none') && (unitOn.value || flagOn.value || showLead.value || showParty.value || show.photo) && (s.area >= (view.value === 'world' ? MIN_AREA : 60) || ALWAYS.includes(s.key))).map((s) => {
    // 照片：只寫政黨的時候放黨徽（白底圓形），其他放人
    const logo = content.value === 'party' && s.run && partyLogo(s.run.country, s.run.party), img = show.photo && s.run && (logo || (content.value !== 'party' && photos[s.run.en]))
    const face = !!img
    const flag = flagOn.value && flagOf(s.key), flh = flag ? Math.round(fs * 1.15) : 0, flw = Math.round(flh * 4 / 3)
    const tw = Math.max(flw, unitOn.value ? s.zh.length * fs * 0.9 : 0, showLead.value && s.run ? s.run.name.length * fs * 1.04 + (s.tag ? s.tag.length * fs * 0.78 + 4 : 0) : 0, showParty.value && s.run ? (s.run.party ?? '').length * fs * 0.85 : 0)
    const th = (flag ? flh + 3 : 0) + (unitOn.value ? fs * 1.05 : 0) + (showLead.value && s.run ? fs * 1.2 : 0) + (showParty.value && s.run ? fs * 1.1 : 0), fh = face ? F + 5 : 0
    return { s, face, img, logo: !!logo, flag, flw, flh, fh, th, hw: Math.max(tw, face ? F + 4 : 0) / 2 + 2, hh: (fh + th) / 2 + 1.5, x: s.cx, y: s.cy, x0: s.cx, y0: s.cy }
  })
  const steps = moving.value ? 0 : 240 // 拖曳、縮放當中先不互推，字跟著國家走，停下來再排開
  for (let it = 0; it < steps; it++) {
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const A = list[a], B = list[b]
      const ox = A.hw + B.hw - Math.abs(A.x - B.x), oy = A.hh + B.hh - Math.abs(A.y - B.y)
      if (ox <= 0 || oy <= 0) continue
      if (ox < oy) { const d = A.x <= B.x ? -ox : ox; A.x += d / 2; B.x -= d / 2 } else { const d = A.y <= B.y ? -oy : oy; A.y += d / 2; B.y -= d / 2 }
    }
    for (const L of list) { const pull = it < 200 ? 0.03 : 0; L.x += (L.x0 - L.x) * pull; L.y += (L.y0 - L.y) * pull; L.x = Math.min(size.w - L.hw - 2, Math.max(L.hw + 2, L.x)); L.y = Math.min(size.h - L.hh - 2, Math.max(L.hh + 2, L.y)) }
  }
  return list.map((L) => {
    const top = L.y - (L.fh + L.th) / 2
    return { ...L.s, face: L.face, img: L.img, logo: L.logo, flag: L.flag, flw: L.flw, flh: L.flh, fly: top + L.fh, lx: L.x, ly: top + L.fh + (L.flag ? L.flh + 3 : 0) + fs * 0.85, fy: top + F / 2 + 1, cy: L.y, x: L.x0, ay: L.y0, far: Math.hypot(L.x - L.x0, L.y - L.y0) > 14 }
  })
})
// 各光譜那一天有幾國
const tally = computed(() => {
  const n = {}
  for (const s of shapes.value) if (s.run) n[s.run.lean ?? ''] = (n[s.run.lean ?? ''] ?? 0) + 1
  return [...LEANS.map((l) => ({ key: l.key, label: l.label, color: COLOR[l.key], n: n[l.key] ?? 0 })), { key: '', label: '無左右', color: UNKNOWN, n: n[''] ?? 0 }].filter((p) => p.n)
})
const tallyBar = computed(() => tally.value.filter((p) => p.key))
const live = computed(() => shapes.value.filter((s) => s.run).length)
const authN = computed(() => shapes.value.filter((s) => s.run?.auth).length)
const left = computed(() => shapes.value.filter((s) => SCORE[s.run?.lean] < 0).length)
const right = computed(() => shapes.value.filter((s) => SCORE[s.run?.lean] > 0).length)
const avg = computed(() => {
  const s = shapes.value.filter((x) => x.run?.lean).map((x) => SCORE[x.run.lean])
  return s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0
})
const avgLabel = computed(() => { const v = avg.value; return `平均 ${v > 0.05 ? '偏右' : v < -0.05 ? '偏左' : '中間'} ${Math.abs(v).toFixed(2)}` })

// ── 資訊卡、點擊
const tip = ref(null)
const hotKey = ref(null)
const hot = computed(() => (byKey.value[hotKey.value]?.run ? byKey.value[hotKey.value] : null))
const pinKey = ref('tw'), histList = ref(null)
const panel = computed(() => {
  const s = (wide.value || below.value) && byKey.value[pinKey.value]
  if (!s) return null
  return { c: s.c, reg: regimeNow(s.key), ind: indicators(s.key), now: s.run ? termTip(s.run, {}) : null, rows: s.c.runs.map((t) => ({ t, on: t === s.run, color: tint(t), tags: termTags(t) })) }
})
watch(() => [pinKey.value, panel.value?.rows.find((r) => r.on)?.t.start], () => nextTick(() => histList.value?.querySelector('.on')?.scrollIntoView({ block: 'nearest' })))
// 滑鼠、手指所在的那一國（圓點或國家的形狀）
let touch = false // 這一次按下去的是不是手指（Safari 的 click 事件沒有 pointerType，按下時先記著）
function shapeOf(e) {
  const p = mapXY(e), far = (s) => Math.hypot(p.x - s.x, p.y - s.y)
  const nearest = (within) => dots.value.filter((s) => far(s) <= within(s)).sort((a, b) => far(a) - far(b))[0]
  // 圓點可能互相重疊：在圓點範圍內時，選圓心最近的那一個
  const dot = nearest((s) => s.r + 0.6)
  if (dot) return dot
  // 點擊時指標被 svg 接走了（setPointerCapture），e.target 不一定是那一國：照座標找
  const el = e.type === 'click' ? document.elementFromPoint(e.clientX, e.clientY) : e.target
  const key = el?.closest?.('[data-k]')?.dataset.k
  if (key) return byKey.value[key]
  // 手指不準：沒點到任何國家時，選 14px 內最近的圓點
  if (e.type === 'click' && touch) return nearest(() => 14)
}
function onMapHover(e) {
  if (tip.value?.pin || panning.value || pointers.size) return
  const s = shapeOf(e)
  hotKey.value = s?.run ? s.key : null
  if (s) pinKey.value = s.key
  tip.value = s?.run && !panel.value ? termTip(s.run, tipPos(e)) : null
}
function onMapClick(e) {
  if (skipClick) { skipClick = false; return }
  const s = shapeOf(e)
  if (panel.value) { if (s) pinKey.value = s.key; tip.value = null } // 歷任領導人那一欄看得到：換成這一國，不用再出一張卡
  else tip.value = s?.run ? { ...termTip(s.run, tipPos(e)), pin: true } : null
}
const pointers = new Map()
let drag = null, pinch = null
function onMapDown(e) {
  skipClick = false
  touch = e.pointerType === 'touch'
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.currentTarget.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, mapXY(e))
  if (pointers.size === 1) {
    const p = pointers.get(e.pointerId)
    drag = { x: p.x, y: p.y, panX: pan.x, panY: pan.y, moved: 0 }
    pinch = null
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: k.value, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }
    drag = null
    panning.value = true
    markMoving()
  }
}
function onMapPointer(e) {
  if (!pointers.has(e.pointerId)) return
  pointers.set(e.pointerId, mapXY(e))
  if (pointers.size === 2 && pinch) {
    const [a, b] = [...pointers.values()]
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
    pan.x += mx - pinch.mx
    pan.y += my - pinch.my
    pinch.mx = mx
    pinch.my = my
    if (pinch.d > 0) zoomAt(pinch.k * (d / pinch.d), mx, my)
    skipClick = true
    markMoving()
    return
  }
  if (!drag) return
  const p = pointers.get(e.pointerId)
  const dx = p.x - drag.x, dy = p.y - drag.y
  drag.moved = Math.max(drag.moved, Math.hypot(dx, dy))
  if (drag.moved < 5) return
  panning.value = true
  skipClick = true
  hotKey.value = null
  pan.x = drag.panX + dx
  pan.y = drag.panY + dy
  clampPan()
  markMoving()
}
function onMapUp(e) {
  pointers.delete(e.pointerId)
  if (pointers.size < 2) pinch = null
  if (pointers.size === 1) {
    const p = [...pointers.values()][0]
    drag = { x: p.x, y: p.y, panX: pan.x, panY: pan.y, moved: 0 }
  }
  if (!pointers.size) { drag = null; panning.value = false }
}
function onMapWheel(e) {
  const { x, y } = mapXY(e)
  const d = e.deltaY * (e.deltaMode === 1 ? 16 : 1) // Firefox 的滾輪以「行」為單位
  zoomAt(k.value * Math.exp(-d * (e.ctrlKey ? 0.012 : 0.0024)), x, y) // 捏合（ctrlKey）的數值小，倍率大一點
  markMoving()
}
function onMapDbl(e) {
  const { x, y } = mapXY(e)
  zoomAt(k.value * 1.6, x, y)
  markMoving()
}
function onKey(e) {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target.tagName === 'INPUT') return
  if (e.key === 'ArrowLeft' && prevDay.value) go(prevDay.value)
  else if (e.key === 'ArrowRight' && nextDay.value) go(nextDay.value)
  else if (e.key === ' ') toggle()
  else if (e.key === '+' || e.key === '=') zoomStep(1)
  else if (e.key === '-' || e.key === '_') zoomStep(-1)
  else if (e.key === '0') resetZoom()
  else return
  e.preventDefault()
}

let ro
onMounted(() => {
  ro = new ResizeObserver(() => {
    const m = mapEl.value.getBoundingClientRect()
    if (!m.width) return
    size.w = Math.round(m.width), size.h = Math.round(m.height), size.page = split.value.clientWidth, size.th = tbody.value.clientHeight
    size.sh = sumEl.value.offsetHeight
    clampPan()
  })
  ro.observe(split.value)
  ro.observe(mapEl.value)
  ro.observe(sumEl.value)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  playing.value = false
  cancelAnimationFrame(raf)
  clearTimeout(moveTimer)
  window.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.pane { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.day { min-width: 78px; padding: 0 12px; line-height: 30px; box-shadow: inset 1px 0 0 var(--tb-line); color: var(--tb-text); font-size: 13px; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }
.split { flex: 1; min-height: 0; display: flex; }

/* 左：時間軸 */
.taxis { flex: none; display: flex; flex-direction: column; border-right: 1px solid var(--grid-strong); font-size: 11px; user-select: none; -webkit-user-select: none; }
.thead { flex: none; position: relative; background: var(--chrome); border-bottom: 1px solid var(--grid-strong); }
.tbody { flex: 1; min-height: 0; position: relative; overflow: hidden; cursor: ns-resize; touch-action: none; }
.tbody .ev { cursor: pointer; border-radius: 4px; }
.tbody .ev:hover, .tbody .ev.at { background: rgba(var(--fg), 0.1); }
.tbody .year { cursor: pointer; }
.tbody .year.at { color: var(--text); font-weight: 700; }
.drift { position: absolute; top: 0; pointer-events: none; opacity: 0.9; }
.phead.ghost { z-index: 2; border-top: 1px dashed var(--muted); filter: none; }
.phead.ghost span { background: var(--elev); color: var(--text); box-shadow: 0 0 0 1px var(--line); font-weight: 600; }
.ev.past { opacity: 0.4; }
.phead { position: absolute; left: 0; right: 0; z-index: 3; height: 0; border-top: 2px solid var(--accent); pointer-events: none; filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.8)); }
.phead.low span { top: -17px; }
.phead.high span { top: 0; }
.phead span { position: absolute; right: 0; top: -9px; padding: 1px 5px; border-radius: 6px 0 0 6px; background: var(--accent); color: var(--bg); font-size: 10px; font-weight: 700; line-height: 14px; font-variant-numeric: tabular-nums; }

/* 右：地圖 */
.map { flex: 1; min-width: 0; position: relative; overflow: hidden; background: var(--bg); }
.map svg { display: block; cursor: grab; touch-action: none; }
.map.panning svg, .map.panning svg * { cursor: grabbing; }
.map-ctl { position: absolute; left: 12px; top: 12px; z-index: 4; display: flex; flex-direction: column; overflow: hidden; }
.map-ctl button { display: grid; place-items: center; width: 36px; height: 32px; border: 0; border-bottom: 1px solid var(--card-line); background: transparent; color: var(--text); cursor: pointer; }
.map-ctl button:last-child { border-bottom: 0; }
.map-ctl button:hover:not(:disabled) { background: rgba(var(--fg), 0.1); }
.map-ctl button:disabled { color: var(--dim); cursor: default; }
.map-ctl .pct { height: 26px; font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; }
.map-ctl .material-symbols-outlined { font-size: 20px; }
.sphere { fill: var(--map-glow); stroke: var(--line); stroke-width: 0.5; vector-effect: non-scaling-stroke; }
.graticule { fill: none; stroke: rgba(var(--fg), 0.06); stroke-width: 0.5; vector-effect: non-scaling-stroke; }
.others { fill: var(--vacant-land); stroke: var(--map-glow); stroke-width: 0.4; vector-effect: non-scaling-stroke; }
.land { filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.3)); }
.country path { stroke: var(--map-glow); stroke-width: 0.5; stroke-linejoin: round; transition: fill 0.25s; vector-effect: non-scaling-stroke; }
.country .over { pointer-events: none; transition: none; }
.dots { filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.3)); }
.dot-lead { stroke: var(--muted); stroke-width: 0.8; opacity: 0.7; pointer-events: none; }
.dot-c { stroke: #fff; stroke-width: 1.2; vector-effect: non-scaling-stroke; }
.dot-c.hot { filter: brightness(1.18); stroke: rgba(255, 255, 255, 0.95); }
.lift-label { pointer-events: none; }
.lift { pointer-events: none; filter: brightness(1.18) drop-shadow(0 3px 6px rgba(0, 0, 0, 0.55)); }
.lift path { stroke: rgba(255, 255, 255, 0.8); stroke-width: 1; }
@media (hover: none) { .lift { display: none; } }
.label { pointer-events: none; }
.label .lead { stroke: var(--muted); stroke-width: 0.8; opacity: 0.7; }
.face image { clip-path: circle(50%); }
.face circle { stroke: rgba(14, 14, 15, 0.85); stroke-width: 1; }
.face { filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5)); }
.label text { text-anchor: middle; fill: #fff; paint-order: stroke; stroke: rgba(0, 0, 0, 0.75); stroke-width: 2.6px; stroke-linejoin: round; font-size: 12px; letter-spacing: 0.02em; }
.label .unit { fill: rgba(255, 255, 255, 0.82); font-size: 0.85em; font-weight: 500; }
.label .name { font-weight: 700; }
.label .flag { filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6)); }
.label .party { fill: rgba(255, 255, 255, 0.9); font-size: 0.85em; font-weight: 500; }
.label .tag { fill: #ffe27a; font-size: 0.75em; font-weight: 600; }
.kcard-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
.kcard-sub { display: inline-flex; align-items: center; gap: 6px; }
.sum { position: absolute; left: 12px; bottom: 12px; width: 270px; padding: var(--card-pad); font-size: 12px; line-height: 1.6; pointer-events: none; }
/* 左右的比例：一條長條（紅到藍），下面寫左、平均、右 */
.meter { display: flex; height: 10px; margin-top: 8px; overflow: hidden; border-radius: 5px; background: var(--btn); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12); }
.meter span { min-width: 2px; transition: flex 0.25s; }
.ind-src { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--card-line); color: var(--dim); font-size: 11px; pointer-events: auto; }
.ind-src a { color: var(--accent); text-decoration: none; }
.meter-axis { display: flex; justify-content: space-between; margin-top: 2px; color: var(--muted); font-size: 11px; font-variant-numeric: tabular-nums; }
.meter-axis .mid { color: var(--text); font-weight: 600; }
.sum-tally { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--card-line); color: var(--muted); }
.sum-tally span { display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.sum-tally b { color: var(--text); font-variant-numeric: tabular-nums; }
.hist { position: absolute; right: 12px; top: 12px; bottom: 12px; width: v-bind("HIST_W + 'px'"); display: flex; flex-direction: column; font-size: 12px; overflow: hidden; }
.hflag { height: 0.8em; margin-right: 6px; vertical-align: -0.02em; border-radius: 2px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15); }
.hist .kcard-head { flex: none; padding: var(--card-pad); border-bottom: 1px solid var(--card-line); }
.hist-ind { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 6px var(--card-pad); border-bottom: 1px solid var(--card-line); font-size: 12px; font-variant-numeric: tabular-nums; }
.hist-ind .hi { cursor: help; white-space: nowrap; }
.hist-ind .hi small { margin-right: 3px; color: var(--dim); }
.hist-empty { flex: none; padding: var(--card-pad); border-bottom: 1px solid var(--card-line); color: var(--dim); }
.hist-list { flex: 1; min-height: 0; overflow-y: auto; padding: 6px; scrollbar-width: thin; scrollbar-color: rgba(var(--fg), 0.28) transparent; }
.hist-row { display: flex; align-items: center; gap: 8px; width: 100%; margin-bottom: 1px; padding: 4px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--text); font: inherit; text-align: left; cursor: pointer; transition: background-color 0.12s; }
.hist-row:hover { background: rgba(var(--fg), 0.07); }
.hist-row.on { background: rgba(var(--fg), 0.12); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14); }
.hist-row i { flex: none; position: relative; width: 6px; align-self: stretch; border-radius: 2px; overflow: hidden; }
.hist-row i.noted { background-image: repeating-linear-gradient(135deg, rgba(14, 14, 15, 0.55) 0 2px, transparent 2px 5px); }
.hist-row i.acting::after { content: ''; position: absolute; inset: 0; background: rgba(14, 14, 15, 0.45); }
.hr-photo { flex: none; width: 30px; height: 38px; border-radius: 6px; object-fit: cover; object-position: top; background: var(--btn); }
.hr-photo.none { display: grid; place-items: center; color: var(--dim); font-size: 14px; }
.hist-now { position: relative; flex: none; display: flex; gap: 12px; padding: var(--card-pad); border-bottom: 1px solid var(--card-line); color: var(--text); transition: background-color 0.12s; }
.hist-now:hover { background: rgba(var(--fg), 0.05); }
.hist-now .hn-photo, .hist-now .ph { flex: none; width: 76px; height: 100px; border-radius: 8px; object-fit: cover; object-position: top; background: var(--btn); box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25); }
.hist-now .ph { display: grid; place-items: center; color: var(--dim); font-size: 26px; }
.hn-body { min-width: 0; display: flex; flex-direction: column; gap: 1px; font-size: 12px; line-height: 1.5; }
.hn-name { padding-right: 26px; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-bottom: 2px; font-size: 17px; font-weight: 700; line-height: 1.3; }
.hn-name em { padding: 1px 6px; border-radius: 999px; background: rgba(var(--fg), 0.1); color: var(--muted); font-style: normal; font-size: 10.5px; font-weight: 500; }
.hn-row { display: flex; align-items: center; gap: 6px; font-variant-numeric: tabular-nums; }
.hn-logo { flex: none; width: 20px; height: 20px; padding: 2px; border-radius: 5px; background: #fff; object-fit: contain; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.12); }
.hn-note { margin-top: 2px; font-size: 11px; }
.hn-link { position: absolute; right: 12px; top: 12px; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; color: var(--dim); font-size: 16px; transition: background-color 0.12s, color 0.12s; }
.hist .kcard-head { position: relative; padding-right: 44px; color: var(--text); }
.hist .kcard-head .hn-link { top: 50%; translate: 0 -50%; }
.hist .kcard-head:hover .hn-link, .hist-now:hover .hn-link { background: rgba(var(--fg), 0.12); color: var(--text); }
.hn-dim { color: var(--muted); font-variant-numeric: tabular-nums; }
.hr-main { flex: 1; min-width: 0; line-height: 1.35; }
.hr-main b { font-weight: 600; }
.hr-main em { margin-left: 4px; padding: 0 4px; border-radius: 999px; background: rgba(var(--fg), 0.1); color: var(--muted); font-style: normal; font-size: 10px; white-space: nowrap; }
.hr-main small { display: block; overflow: hidden; color: var(--dim); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.hr-wiki { flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 8px; color: var(--dim); transition: background-color 0.12s, color 0.12s; }
.hr-wiki:hover { background: rgba(var(--fg), 0.12); color: var(--text); }
.hr-wiki .material-symbols-outlined { font-size: 16px; }
.hr-date { flex: none; color: var(--text); opacity: 0.8; font-size: 10.5px; line-height: 1.25; text-align: right; font-variant-numeric: tabular-nums; }
.map.tiny .label text { font-size: 9px; stroke-width: 2px; }
.hist.below { left: 8px; right: 8px; width: auto; }
/* 直的畫面：縮放鈕橫排在地圖上面，摘要卡跟畫面一樣寬 */
.map.tall .map-ctl { left: 8px; top: 8px; flex-direction: row; }
.map.tall .map-ctl button { width: 44px; height: 38px; border-bottom: 0; border-right: 1px solid var(--card-line); }
.map.tall .map-ctl button:last-child { border-right: 0; }
.map.tall .sum { left: 8px; right: 8px; bottom: 8px; width: auto; }
/* 很矮（手機橫放）：縮放鈕移到右上，不跟摘要疊在一起；摘要只留長條 */
.map.tiny .map-ctl { left: auto; right: 8px; top: 8px; }
.map.tiny .sum-tally { display: none; }
.map.tiny .sum { width: 200px; padding: 6px 8px; font-size: 11px; }
@media (max-width: 720px) {
  .sum { left: 8px; bottom: 8px; width: 210px; padding: 8px; font-size: 11px; }
  .sum .kcard-title { font-size: 15px; }
}
/* 工具列放不下日期（摘要卡上有）：省下來的位置讓播放鍵留在工具列上 */
@media (max-width: 720px) { .ctl .day { display: none; } }
@media (max-width: 359px) { .ctl .tb-grp > .btn-tb { --bs-btn-padding-x: 6px; } }
</style>
