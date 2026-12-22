<template>
  <!-- 工具列上的單選下拉選單：按鈕上寫目前選的那一項；打開後每一項一列，下面一行小字是說明。
       items：[值, 名稱, 說明]；{ head: '標題' } 是一組的小標題（前面畫一條分隔線）。選了發出 pick(值) -->
  <DropMenu :label="label ?? current?.[1]" :icon="icon" :title="title" :on="on ?? value !== def" :width="width">
    <template #default="{ close }">
      <div class="dm-list" role="radiogroup" :aria-label="title">
        <template v-for="(x, i) in items" :key="x.head ?? x[0]">
          <template v-if="x.head"><div v-if="i" class="dm-sep"></div><div class="dm-head">{{ x.head }}</div></template>
          <button v-else type="button" role="radio" class="dm-opt dm-desc" :class="{ on: value === x[0] }" :aria-checked="value === x[0]" @click="$emit('pick', x[0]); close()"><b>{{ x[1] }}</b><small v-if="x[2]">{{ x[2] }}</small></button>
        </template>
      </div>
    </template>
  </DropMenu>
</template>

<script setup>
import { computed } from 'vue'
import DropMenu from './DropMenu.vue'

// value＝目前選的；def＝預設（不是預設時按鈕亮著，on 可以另外指定）；label＝按鈕上的字（沒給＝目前那一項的名稱）
const props = defineProps({ items: Array, value: [String, Number, Boolean], def: [String, Number, Boolean], label: String, on: { type: Boolean, default: undefined }, icon: String, title: String, width: { type: Number, default: 280 } })
defineEmits(['pick'])
const current = computed(() => props.items.find((x) => !x.head && x[0] === props.value))
</script>

<style scoped>
.dm-head { padding: 2px 8px 0; color: var(--muted); font-size: 11px; font-weight: 600; }
/* 名稱一行、說明一行（說明可以折行） */
.dm-list .dm-opt.dm-desc { flex-direction: column; align-items: flex-start; gap: 1px; }
.dm-list .dm-opt.dm-desc b { font-weight: inherit; }
.dm-pop .dm-list .dm-opt.dm-desc small { margin-left: 0; white-space: normal; line-height: 1.4; }
</style>
