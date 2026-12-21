<template>
  <!-- 選要顯示哪些國家：一個按鈕（國家 已選/全部），按了掉出一個選單：常用組合、搜尋、照地區分組的勾選框 -->
  <div class="cp" @click.stop>
    <button ref="btn" type="button" class="btn btn-sm btn-tb" :class="{ active: open }" :aria-expanded="open" title="選要顯示哪些國家" @click="toggleOpen">
      <span class="material-symbols-outlined">public</span><span class="cp-word">國家</span> {{ picked.size }}/{{ ALL.length }}<span class="material-symbols-outlined caret">expand_more</span>
    </button>
    <div v-if="open" class="cp-pop kcard" role="dialog" aria-label="選要顯示哪些國家" :style="pos" @click.stop>
      <div class="cp-presets">
        <button v-for="[l, keys, tip] in PRESETS" :key="l" type="button" class="btn btn-sm btn-tb chip" :class="{ active: same(keys) }" :title="tip ? `${tip}（${keys.length} 國）` : `${keys.length} 國`" @click="setPicked(keys)">{{ l }}</button>
      </div>
      <input v-model="q" type="search" class="form-control form-control-sm cp-q" placeholder="搜尋國名" aria-label="搜尋國名" />
      <div class="cp-list">
        <section v-for="g in groups" :key="g.region">
          <label class="cp-region"><input type="checkbox" :checked="g.all" :indeterminate.prop="g.some && !g.all" @change="toggleGroup(g, $event.target.checked)" />{{ g.region }}<small>{{ g.n }}/{{ g.list.length }}</small></label>
          <div class="cp-items">
            <label v-for="c in g.list" :key="c.key" class="cp-item"><input type="checkbox" :checked="picked.has(c.key)" @change="toggle(c.key, $event.target.checked)" /><img v-if="flagOf(c.key)" :src="flagOf(c.key)" alt="" />{{ c.zh }}</label>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { menuId, openMenu, picked, setPicked } from './mode.js'
import { COUNTRIES, flagOf, hasElections, regimeNow } from './shared.js'

const ALL = COUNTRIES
const has = (keys) => keys.filter((k) => ALL.some((c) => c.key === k))
// 常用組合（只留資料裡有的國家）
const PRESETS = [
  ['全部', ALL.map((c) => c.key)],
  ['清除', []],
  // 目前民主／威權（V-Dem 最新一年；沒評的用 EIU、自由之家，見 shared.js 的 regimeNow）
  ['民主', ALL.filter((c) => regimeNow(c.key)?.demo === true).map((c) => c.key)],
  ['威權', ALL.filter((c) => regimeNow(c.key)?.demo === false).map((c) => c.key)],
  // 有沒有多黨選舉（V-Dem：封閉威權＝沒有；見 shared.js 的 hasElections）
  ['有民主選舉', ALL.filter((c) => hasElections(c.key) === true).map((c) => c.key), '有多黨選舉：V-Dem 選舉威權、選舉民主、自由民主（V-Dem 沒評的看自由之家）'],
  ['無民主選舉', ALL.filter((c) => hasElections(c.key) === false).map((c) => c.key), '沒有多黨選舉：V-Dem 封閉威權（一黨專政、君主專制、軍政府）'],
  ['重要', has('cn tw us jp ca de fr kr gb it es se br sg my id in ru mx ph ua pl au nz'.split(' '))],
  ['G7', has('us ca gb fr de it jp'.split(' '))],
  ['G20', has('ar au br ca cn fr de in id it jp kr mx ru sa za tr gb us'.split(' '))],
  ['歐盟', has('at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se'.split(' '))],
  ['北約', has('al be bg ca hr cz dk ee fi fr de gr hu is it lv lt lu me nl mk no pl pt ro sk si es se tr gb us'.split(' '))],
  ['東協', has('bn kh id la my mm ph sg th vn tl'.split(' '))],
]
const same = (keys) => keys.length === picked.value.size && keys.every((k) => picked.value.has(k))
const open = ref(false), q = ref(''), btn = ref(null), pos = ref({})
// 工具列會把超出的部分切掉（overflow: hidden）：選單用 fixed，位置照按鈕算，不超出畫面
const me = menuId()
watch(openMenu, (v) => v !== me && (open.value = false)) // 一次只開一個選單
function toggleOpen() {
  open.value = !open.value
  if (!open.value) return
  openMenu.value = me
  const r = btn.value.getBoundingClientRect(), w = Math.min(420, innerWidth - 24)
  pos.value = { left: `${Math.max(12, Math.min(r.left, innerWidth - w - 12))}px`, top: `${r.bottom + 8}px`, maxHeight: `min(620px, calc(100dvh - ${Math.round(r.bottom + 20)}px))` }
}
const groups = computed(() => {
  const out = []
  for (const c of ALL) {
    if (q.value && !c.zh.includes(q.value.trim())) continue
    let g = out.find((x) => x.region === c.region)
    if (!g) out.push((g = { region: c.region, list: [] }))
    g.list.push(c)
  }
  return out.map((g) => { const n = g.list.filter((c) => picked.value.has(c.key)).length; return { ...g, n, all: n === g.list.length, some: n > 0 } })
})
function toggle(k, on) {
  const s = new Set(picked.value)
  on ? s.add(k) : s.delete(k)
  setPicked([...s])
}
function toggleGroup(g, on) {
  const s = new Set(picked.value)
  for (const c of g.list) on ? s.add(c.key) : s.delete(c.key)
  setPicked([...s])
}
// 點選單外面＝關掉
const close = () => (open.value = false)
// 轉向、改視窗寬：位置不對了，關掉（只看寬：搜尋時手機鍵盤跳出來只會變矮，不能關）
let vw = innerWidth
const onResize = () => { if (innerWidth !== vw) vw = innerWidth, close() }
onMounted(() => { document.addEventListener('click', close); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => { document.removeEventListener('click', close); window.removeEventListener('resize', onResize) })
</script>

<style scoped>
.cp { position: relative; }
.cp-pop { position: fixed; z-index: 30; display: flex; flex-direction: column; gap: 8px; width: min(420px, calc(100vw - 24px)); padding: var(--card-pad); color: var(--text); font-size: 12px; }
.cp-presets { display: flex; flex-wrap: wrap; gap: 4px; }
.caret { margin: 0 -4px 0 -2px; font-size: 18px !important; opacity: 0.7; }
/* 常用組合：一顆一顆膠囊，細框（跟按鈕組的框一樣） */
.chip { border: 1px solid var(--tb-line) !important; }
.cp-q { flex: none; }
.cp-presets { flex: none; }
.cp-list { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; scrollbar-width: thin; }
.cp-region { display: flex; align-items: center; gap: 6px; margin: 8px 0 4px; font-weight: 700; }
.cp-region small { color: var(--dim); font-weight: 500; }
.cp-items { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 2px 8px; padding-left: 18px; }
.cp-item { display: flex; align-items: center; gap: 5px; white-space: nowrap; cursor: pointer; }
.cp-item img { width: 16px; height: 12px; border-radius: 2px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15); }
input[type='checkbox'] { accent-color: var(--accent); }
/* 手機：按鈕只留圖示和數字，位置讓給旁邊的按鈕 */
@media (max-width: 720px) { .cp-word { display: none; } }
/* 手指點的：一列高一點；常用組合排成一行左右滑，位置留給清單 */
@media (pointer: coarse) {
  .cp-item, .cp-region { min-height: 34px; margin: 0; font-size: 14px; }
  .cp-presets { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .cp-presets .chip { flex: none; }
}
</style>
