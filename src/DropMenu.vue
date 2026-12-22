<template>
  <!-- 工具列上的下拉選單：一個按鈕（圖示＋字＋▾），按了掉出一張卡，內容由 slot 放。開關、位置見 menu.js -->
  <div class="dm" @click.stop>
    <button ref="btn" type="button" class="btn btn-sm btn-tb" :class="{ active: open || on }" :aria-expanded="open" aria-haspopup="true" :title="title" @click="toggle">
      <span v-if="icon" class="material-symbols-outlined">{{ icon }}</span>{{ label }}<span class="material-symbols-outlined caret">expand_more</span>
    </button>
    <div v-if="open" class="dm-pop kcard" role="dialog" :aria-label="title || label" :style="pos" @click.stop>
      <slot :close="close" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useMenu } from './menu.js'

// on＝按鈕亮著（例：指標地圖選了某一項）；width＝卡片的寬
const props = defineProps({ label: String, icon: String, title: String, on: Boolean, width: { type: Number, default: 280 } })
const btn = ref(null)
const { open, pos, toggle, close } = useMenu(btn, (r) => {
  const w = Math.min(props.width, innerWidth - 24), room = innerHeight - r.bottom - 20
  // 按鈕下面太矮（手機橫放）：改成貼著畫面下緣往上長
  const y = room < 260 ? { bottom: '12px', maxHeight: `${innerHeight - 24}px` } : { top: `${r.bottom + 8}px`, maxHeight: `${room}px` }
  return { width: `${w}px`, left: `${Math.max(12, Math.min(r.left, innerWidth - w - 12))}px`, ...y }
})
</script>

<style scoped>
.dm { position: relative; }
.caret { margin: 0 -4px 0 -2px; font-size: 18px; opacity: 0.7; }
.dm-pop { position: fixed; z-index: 30; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; padding: var(--card-pad); color: var(--text); font-size: 12px; }
/* 卡片裡的一列：左邊標題、右邊一組按鈕 */
.dm-pop :deep(.dm-row) { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dm-pop :deep(.dm-row > span) { flex: none; color: var(--muted); font-weight: 600; }
.dm-pop :deep(.tb-grp) { flex-wrap: nowrap; }
.dm-pop :deep(.dm-list) { display: flex; flex-direction: column; gap: 2px; }
.dm-pop :deep(.dm-opt) { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: 0; border-radius: 8px; background: transparent; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.dm-pop :deep(.dm-opt:hover) { background: rgba(var(--fg), 0.07); }
.dm-pop :deep(.dm-opt.on) { background: rgba(var(--fg), 0.1); color: var(--accent); font-weight: 600; }
.dm-pop :deep(.dm-opt small) { margin-left: auto; color: var(--dim); font-weight: 400; }
.dm-pop :deep(.dm-sep) { height: 1px; margin: 2px 0; background: var(--card-line); }
</style>
