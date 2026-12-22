<template>
  <!-- 選要顯示哪些指標：跟其他下拉選單一樣（DropMenu）；全部／清除＋每一項一個勾選框 -->
  <DropMenu :label="`指標 ${n}/${items.length}`" icon="monitoring" title="選要顯示哪些民主／自由指標" :width="240">
    <div class="dm-row"><span>指標</span>
      <div class="tb-grp">
        <button type="button" class="btn btn-sm btn-tb" :class="{ active: n === items.length }" @click="setAll(true)">全部</button>
        <button type="button" class="btn btn-sm btn-tb" :class="{ active: n === 0 }" @click="setAll(false)">清除</button>
      </div>
    </div>
    <div class="dm-list">
      <label v-for="(x, i) in items" :key="x.label" class="dm-opt" :title="x.title"><input type="checkbox" :checked="on[i]" @change="on[i] = $event.target.checked" />{{ x.label }}<small>{{ SOURCES[x.src].short }}</small></label>
    </div>
  </DropMenu>
</template>

<script setup>
import { computed } from 'vue'
import DropMenu from './DropMenu.vue'
import { SOURCES } from './indicators.js'

// items：指標（indicators.js 的 INDS）；on：每一項開不開（reactive 陣列，直接改）
const props = defineProps({ items: { type: Array, required: true }, on: { type: Array, required: true } })
const n = computed(() => props.on.filter(Boolean).length)
const setAll = (v) => props.on.forEach((_, i) => (props.on[i] = v))
</script>
