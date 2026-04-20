<template>
  <div class="panel">
    <div class="panel-header" data-tauri-drag-region>
      <div class="market-row" data-tauri-drag-region>
        <span class="market-name">上证</span>
        <span class="market-value" data-tauri-drag-region>{{ realtimeStore.marketIndex.sh.toFixed(2) }}</span>
      </div>
      <div class="market-row" data-tauri-drag-region>
        <span class="market-name">深证</span>
        <span class="market-value" data-tauri-drag-region>{{ realtimeStore.marketIndex.sz.toFixed(2) }}</span>
      </div>
      <div class="market-row" data-tauri-drag-region>
        <span class="market-name">创业板</span>
        <span class="market-value" data-tauri-drag-region>{{ realtimeStore.marketIndex.cy.toFixed(2) }}</span>
      </div>
    </div>

    <div class="panel-divider"></div>

    <div class="panel-body">
      <div class="holdings-header">
        <span>持仓速览</span>
        <span class="profit-sum" :style="{ color: profitColor }">
          {{ profitText }}
        </span>
      </div>

      <div class="holdings-list">
        <div
          v-for="holding in ballStore.topHoldings"
          :key="holding.id"
          class="holding-row"
        >
          <span class="holding-name">{{ holding.fundName || holding.fundCode }}</span>
          <span class="holding-change" :style="{ color: getChangeColor(holding) }">
            {{ getChangeText(holding) }}
          </span>
          <span class="holding-profit" :style="{ color: getProfitColor(holding) }">
            {{ getProfitText(holding) }}
          </span>
        </div>
      </div>
    </div>

    <div class="panel-footer">
      <button class="open-main-btn" @click="openMain">
        打开主界面
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFloatingBallStore } from '@/modules/floating-ball/stores'
import { useRealtimeStore } from '@/modules/realtime/stores'
import { useSettingsStore } from '@/modules/settings/stores'
import type { HoldingRecord } from '@/shared/types'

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
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}`
})

function getEstimation(holding: HoldingRecord) {
  return realtimeStore.getEstimation(holding.fundCode)
}

function getChangeColor(holding: HoldingRecord) {
  const est = getEstimation(holding)
  if (!est) return '#999'

  const upColor = settingsStore.colorMode === 'cn' ? '#f5222d' : '#52c41a'
  const downColor = settingsStore.colorMode === 'cn' ? '#52c41a' : '#f5222d'
  return est.gszzl >= 0 ? upColor : downColor
}

function getChangeText(holding: HoldingRecord) {
  const est = getEstimation(holding)
  if (!est) return '--'
  const sign = est.gszzl >= 0 ? '+' : ''
  return `${sign}${est.gszzl.toFixed(2)}%`
}

function getProfitColor(holding: HoldingRecord) {
  const est = getEstimation(holding)
  if (!est || est.gsz === 0) return '#999'

  const profit = holding.shares * (est.gsz - est.dwjz)

  const upColor = settingsStore.colorMode === 'cn' ? '#f5222d' : '#52c41a'
  const downColor = settingsStore.colorMode === 'cn' ? '#52c41a' : '#f5222d'
  return profit >= 0 ? upColor : downColor
}

function getProfitText(holding: HoldingRecord) {
  const est = getEstimation(holding)
  if (!est || est.gsz === 0) return '--'

  const profit = holding.shares * (est.gsz - est.dwjz)
  const sign = profit >= 0 ? '+' : ''
  return `${sign}${profit.toFixed(0)}`
}

async function openMain() {
  await ballStore.openMainWindow()
  ballStore.collapseToLv1()
}
</script>

<style scoped>
.panel {
  width: 280px;
  padding: 12px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  cursor: grab;
}

.panel-header:active {
  cursor: grabbing;
}

.market-row {
  text-align: center;
}

.market-name {
  display: block;
  font-size: 10px;
  color: #999;
  margin-bottom: 2px;
}

.market-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.panel-divider {
  height: 1px;
  background: #eee;
  margin: 12px 0;
}

.panel-body {
  min-height: 120px;
}

.holdings-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
}

.holdings-header span:first-child {
  color: #666;
}

.profit-sum {
  font-weight: bold;
}

.holdings-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.holding-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  font-size: 11px;
}

.holding-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #333;
}

.holding-change {
  width: 50px;
  text-align: right;
}

.holding-profit {
  width: 40px;
  text-align: right;
  font-weight: bold;
}

.panel-footer {
  margin-top: 12px;
  text-align: center;
}

.open-main-btn {
  background: #2080f0;
  color: white;
  border: none;
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.open-main-btn:hover {
  background: #4098fc;
}
</style>