<template>
  <!-- 選要顯示哪些指標：一個按鈕（指標 已選/全部），按了掉出勾選框；全部／清除 -->
  <div class="ip" @click.stop>
    <button ref="btn" type="button" class="btn btn-sm btn-tb" :class="{ active: open || n > 0 }" :aria-expanded="open" title="選要顯示哪些民主／自由指標" @click="toggleOpen">
      <span class="material-symbols-outlined">monitoring</span>指標 {{ n }}/{{ items.length }}
    </button>
    <div v-if="open" class="ip-pop kcard" role="dialog" aria-label="選要顯示哪些指標" :style="pos" @click.stop>
      <div class="ip-presets">
        <button type="button" class="btn btn-sm btn-tb" :class="{ active: n === items.length }" @click="setAll(true)">全部</button>
        <button type="button" class="btn btn-sm btn-tb" :class="{ active: n === 0 }" @click="setAll(false)">清除</button>
      </div>
      <label v-for="(x, i) in items" :key="x[0]" class="ip-item" :title="x[2]"><input type="checkbox" :checked="on[i]" @change="on[i] = $event.target.checked" />{{ x[0] }}<small>{{ x[3] }}</small></label>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// items：[名稱, 來源代號, 說明, 來源簡稱]；on：每一項開不開（reactive 陣列，直接改）
const props = defineProps({ items: { type: Array, required: true }, on: { type: Array, required: true } })
const n = computed(() => props.on.filter(Boolean).length)
const open = ref(false), btn = ref(null), pos = ref({})
// 工具列會把超出的部分切掉：選單用 fixed，位置照按鈕算
function toggleOpen() {
  open.value = !open.value
  if (!open.value) return
  const r = btn.value.getBoundingClientRect(), w = 220
  pos.value = { left: `${Math.max(12, Math.min(r.left, innerWidth - w - 12))}px`, top: `${r.bottom + 8}px` }
}
const setAll = (v) => props.on.forEach((_, i) => (props.on[i] = v))
const close = () => (open.value = false)
onMounted(() => document.addEventListener('click', close))
onBeforeUnmount(() => document.removeEventListener('click', close))
</script>

<style scoped>
.ip { position: relative; }
.ip-pop { position: fixed; z-index: 30; display: flex; flex-direction: column; gap: 6px; width: 220px; padding: var(--card-pad); color: var(--text); font-size: 12px; }
.ip-presets { display: flex; gap: 4px; margin-bottom: 2px; }
.ip-item { display: flex; align-items: center; gap: 6px; white-space: nowrap; cursor: pointer; }
.ip-item small { margin-left: auto; color: var(--dim); }
</style>
