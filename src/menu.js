// 工具列上的下拉選單（DropMenu、CountryPicker、ToolBar 的「更多」）共用的開關：
// 一次只開一個；點外面、按 Esc、轉向或改視窗寬就關掉
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

// 打開的那一個把自己的代號放進來，其他看到不是自己就關掉
export const openMenu = ref(null)
let seq = 0
export const menuId = () => ++seq

// btn＝按鈕的 ref；place(r)＝照按鈕的位置（getBoundingClientRect）算出卡片的 style。
// 工具列會把超出的部分切掉（overflow: hidden），所以卡片用 fixed，位置照按鈕算、不超出畫面
export function useMenu(btn, place) {
  const open = ref(false), pos = ref({})
  const me = menuId()
  const close = () => (open.value = false)
  function toggle() {
    open.value = !open.value
    if (!open.value) return
    openMenu.value = me
    pos.value = place(btn.value.getBoundingClientRect())
  }
  watch(openMenu, (v) => v !== me && close()) // 別的選單打開了：這個關掉
  const onKey = (e) => e.key === 'Escape' && close()
  // 位置不對了就關掉。只看寬：手機鍵盤跳出來（搜尋國名）只會變矮，不能關
  let vw = innerWidth
  const onResize = () => { if (innerWidth !== vw) vw = innerWidth, close() }
  onMounted(() => { document.addEventListener('click', close); window.addEventListener('keydown', onKey); window.addEventListener('resize', onResize) })
  onBeforeUnmount(() => { document.removeEventListener('click', close); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize) })
  return { open, pos, toggle, close }
}
