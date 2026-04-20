<template>
  <div class="dashboard">
    <n-card title="概览" :bordered="false">
      <n-space :size="24" justify="space-between">
        <n-statistic label="当日估算收益">
          <template #prefix>
            <span :style="{ color: realtimeStore.todayProfit >= 0 ? '#f5222d' : '#52c41a' }">
              {{ realtimeStore.todayProfit >= 0 ? '+' : '' }}
            </span>
          </template>
          <span :style="{ color: realtimeStore.todayProfit >= 0 ? '#f5222d' : '#52c41a' }">
            {{ realtimeStore.todayProfit.toFixed(2) }}
          </span>
          <template #suffix>元</template>
        </n-statistic>

        <n-statistic label="持仓总盈亏">
          <template #prefix>
            <span :style="{ color: realtimeStore.totalProfit >= 0 ? '#f5222d' : '#52c41a' }">
              {{ realtimeStore.totalProfit >= 0 ? '+' : '' }}
            </span>
          </template>
          <span :style="{ color: realtimeStore.totalProfit >= 0 ? '#f5222d' : '#52c41a' }">
            {{ realtimeStore.totalProfit.toFixed(2) }}
          </span>
          <template #suffix>元</template>
        </n-statistic>

        <n-statistic label="持仓市值">
          <span>{{ realtimeStore.totalMarketValue.toFixed(2) }}</span>
          <template #suffix>元</template>
        </n-statistic>

        <n-statistic label="累计投入">
          <span>{{ holdingStore.totalCost.toFixed(2) }}</span>
          <template #suffix>元</template>
        </n-statistic>
      </n-space>

      <template #header-extra>
        <n-space align="center">
          <n-tag :type="realtimeStore.isTrading ? 'success' : 'default'" size="small">
            {{ realtimeStore.marketState === 'trading' ? '交易中' : realtimeStore.marketState }}
          </n-tag>
          <span style="color: #999; font-size: 12px">
            {{ realtimeStore.lastUpdate ? `${realtimeStore.lastUpdate} 更新` : '等待更新' }}
          </span>
          <n-button size="small" @click="realtimeStore.refreshEstimations" :loading="realtimeStore.refreshing">
            刷新
          </n-button>
        </n-space>
      </template>
    </n-card>

    <n-card title="大盘指数" style="margin-top: 16px" :bordered="false">
      <n-space :size="24">
        <n-statistic label="上证指数">
          <span>{{ realtimeStore.marketIndex.sh.toFixed(2) }}</span>
        </n-statistic>
        <n-statistic label="深证成指">
          <span>{{ realtimeStore.marketIndex.sz.toFixed(2) }}</span>
        </n-statistic>
        <n-statistic label="创业板指">
          <span>{{ realtimeStore.marketIndex.cy.toFixed(2) }}</span>
        </n-statistic>
      </n-space>
    </n-card>

    <n-card title="持仓列表" style="margin-top: 16px" :bordered="false">
      <n-data-table
        :columns="columns"
        :data="sortedHoldings"
        :loading="holdingStore.loading"
        :row-key="row => row.id"
      />
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { computed, h, onMounted } from 'vue'
import { NCard, NSpace, NStatistic, NTag, NButton, NDataTable, NProgress } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useHoldingStore } from '@/modules/holdings/stores'
import { useRealtimeStore } from '@/modules/realtime/stores'
import { useSettingsStore } from '@/modules/settings/stores'
import { useRouter } from 'vue-router'
import type { HoldingRecord } from '@/shared/types'

const holdingStore = useHoldingStore()
const realtimeStore = useRealtimeStore()
const settingsStore = useSettingsStore()
const router = useRouter()

const sortedHoldings = computed(() => {
  const list = [...holdingStore.list]
  return list.sort((a, b) => {
    const estA = realtimeStore.getEstimation(a.fundCode)
    const estB = realtimeStore.getEstimation(b.fundCode)
    const profitA = estA ? a.shares * (estA.gsz - estA.dwjz) : 0
    const profitB = estB ? b.shares * (estB.gsz - estB.dwjz) : 0
    return profitB - profitA
  })
})

const colorMode = computed(() => settingsStore.colorMode)
const upColor = computed(() => colorMode.value === 'cn' ? '#f5222d' : '#52c41a')
const downColor = computed(() => colorMode.value === 'cn' ? '#52c41a' : '#f5222d')

function getProfitColor(value: number): string {
  return value >= 0 ? upColor.value : downColor.value
}

const columns: DataTableColumns<HoldingRecord> = [
  {
    title: '基金名称',
    key: 'fundName',
    render: row => h('a', {
      style: { cursor: 'pointer', color: '#2080f0' },
      onClick: () => router.push(`/detail/${row.fundCode}`)
    }, row.fundName || row.fundCode)
  },
  {
    title: '份额',
    key: 'shares',
    render: row => row.shares.toFixed(2)
  },
  {
    title: '成本价',
    key: 'costPrice',
    render: row => row.costPrice.toFixed(4)
  },
  {
    title: '估算净值',
    key: 'gsz',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est || est.gsz === 0) return '--'
      const stale = realtimeStore.isStale(row.fundCode)
      return h('span', { style: stale ? { color: '#faad14' } : {} }, est.gsz.toFixed(4))
    }
  },
  {
    title: '估算涨跌',
    key: 'gszzl',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est) return '--'
      const color = est.gszzl >= 0 ? upColor.value : downColor.value
      const sign = est.gszzl >= 0 ? '+' : ''
      return h(NTag, { color: { color, textColor: color }, bordered: false }, () => `${sign}${est.gszzl.toFixed(2)}%`)
    }
  },
  {
    title: '估算收益',
    key: 'todayProfit',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est || est.gsz === 0) return '--'
      const profit = row.shares * (est.gsz - est.dwjz)
      return h('span', { style: { color: getProfitColor(profit), fontWeight: 'bold' } },
        `${profit >= 0 ? '+' : ''}${profit.toFixed(2)}`)
    }
  },
  {
    title: '持仓占比',
    key: 'ratio',
    render: row => {
      const total = holdingStore.totalShares
      if (total === 0) return '--'
      const ratio = (row.shares / total * 100).toFixed(1)
      return h(NProgress, {
        type: 'line',
        percentage: parseFloat(ratio),
        indicatorPlacement: 'inside',
        height: 18,
        showIndicator: true
      })
    }
  },
  {
    title: '更新时间',
    key: 'gztime',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est || !est.gztime) return '--'
      const stale = realtimeStore.isStale(row.fundCode)
      return h('span', { style: stale ? { color: '#faad14' } : { color: '#999' } },
        est.gztime.split(' ')[1] || est.gztime)
    }
  }
]

onMounted(async () => {
  await holdingStore.loadHoldings()
  await settingsStore.loadSettings()

  realtimeStore.updateMarketState()
  realtimeStore.startAutoRefresh()
})
</script>

<style scoped>
.dashboard {
  padding: 16px;
  max-width: 1200px;
}
</style>