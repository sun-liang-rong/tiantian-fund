<template>
  <div class="tooltip">
    <div class="tooltip-row">
      <span class="label">当日收益</span>
      <span class="value" :style="{ color: profitColor }">
        {{ profitText }}
      </span>
    </div>
    <div class="tooltip-row">
      <span class="label">更新时间</span>
      <span class="time">{{ realtimeStore.lastUpdate || '--' }}</span>
    </div>
    <div class="tooltip-row">
      <span class="label">状态</span>
      <span class="status">{{ stateText }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFloatingBallStore } from '@/modules/floating-ball/stores'
import { useRealtimeStore } from '@/modules/realtime/stores'
import { useSettingsStore } from '@/modules/settings/stores'
import { getSessionLabel } from '@/shared/utils/time'

const ballStore = useFloatingBallStore()
const realtimeStore = useRealtimeStore()
const settingsStore = useSettingsStore()

const profitColor = computed(() => {
  const value = realtimeStore.todayProfit
  const upColor = settingsStore.colorMode === 'cn' ? '#f5222d' : '#52c41a'
  const downColor = settingsStore.colorMode === 'cn' ? '#52c41a' : '#f5222d'
  return value >= 0 ? upColor : downColor
})

const profitText = computed(() => {
  const value = realtimeStore.todayProfit
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)} 元`
})

const stateText = computed(() => {
  return getSessionLabel(realtimeStore.marketState as any)
})
</script>

<style scoped>
.tooltip {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-top: 8px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  min-width: 160px;
  font-size: 12px;
}

.tooltip::before {
  content: '';
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 6px solid rgba(255, 255, 255, 0.95);
}

.tooltip-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.tooltip-row:last-child {
  margin-bottom: 0;
}

.label {
  color: #666;
}

.value {
  font-weight: bold;
}

.time {
  color: #333;
}

.status {
  color: #2080f0;
}
</style>