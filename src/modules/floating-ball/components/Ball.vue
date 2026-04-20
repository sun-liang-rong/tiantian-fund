<template>
  <div
    class="floating-ball"
    :class="{ 'click-through': ballStore.clickThrough && !ballStore.ctrlPressed, 'hidden': ballStore.isHidden }"
    :style="ballStyle"
    data-tauri-drag-region
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @click="onClick"
    @dblclick="onDoubleClick"
  >
    <div class="ball-content" data-tauri-drag-region>
      <span class="value" :style="{ color: valueColor }" data-tauri-drag-region>
        {{ displayValue }}
      </span>
    </div>

    <Tooltip v-if="ballStore.level === 'lv2'" />
    <Panel v-if="ballStore.level === 'lv3'" @dblclick="onDoubleClick" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useFloatingBallStore } from '@/modules/floating-ball/stores'
import { useRealtimeStore } from '@/modules/realtime/stores'
import Tooltip from './Tooltip.vue'
import Panel from './Panel.vue'

const ballStore = useFloatingBallStore()
const realtimeStore = useRealtimeStore()

const ballStyle = computed(() => ({
  width: ballStore.level === 'lv3' ? '280px' : '60px',
  height: ballStore.level === 'lv3' ? 'auto' : '60px',
  borderRadius: ballStore.level === 'lv3' ? '12px' : '50%',
  background: `rgba(255, 255, 255, ${ballStore.opacity / 100})`,
  boxShadow: ballStore.isHidden
    ? 'none'
    : '0 2px 12px rgba(0, 0, 0, 0.15)',
  transition: ballStore.isDragging ? 'none' : 'all 0.2s ease'
}))

const displayValue = computed(() => {
  if (realtimeStore.marketState === 'closed') {
    return '--'
  }

  const content = ballStore.displayContent

  if (content.type === 'profit') {
    return content.formatted
  }

  return content.formatted
})

const valueColor = computed(() => {
  const content = ballStore.displayContent

  if (content.type === 'profit') {
    return content.value >= 0 ? '#f5222d' : '#52c41a'
  }

  return '#333'
})

function onMouseEnter() {
  if (ballStore.clickThrough && !ballStore.ctrlPressed) {
    return
  }
  ballStore.showTooltip()
}

function onMouseLeave() {
  ballStore.hideTooltip()
}

function onClick() {
  if (ballStore.clickThrough && !ballStore.ctrlPressed) {
    return
  }

  if (ballStore.level === 'lv1' || ballStore.level === 'lv2') {
    ballStore.expandToLv3()
  }
}

function onDoubleClick(e: Event) {
  e.preventDefault()
  e.stopPropagation()

  if (ballStore.level === 'lv3') {
    ballStore.collapseToLv1()
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Control') {
    ballStore.setCtrlPressed(true)
  }
}

function onKeyUp(e: KeyboardEvent) {
  if (e.key === 'Control') {
    ballStore.setCtrlPressed(false)
  }
}

onMounted(async () => {
  await ballStore.init()

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
})
</script>

<style scoped>
.floating-ball {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  user-select: none;
  position: relative;
}

.floating-ball:active {
  cursor: grabbing;
}

.floating-ball.click-through {
  cursor: default;
}

.floating-ball.hidden {
  opacity: 0.5;
}

.ball-content {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.value {
  font-weight: 600;
  font-size: 12px;
}
</style>