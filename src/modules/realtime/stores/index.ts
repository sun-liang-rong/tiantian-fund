import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { fetchFundEstimation, fetchMarketIndex } from '@/shared/api'
import { getMarketState, isTradingTime, formatTimestamp, shouldRefresh } from '@/shared/utils/time'
import type { FundEstimation } from '@/shared/types'
import { useSettingsStore } from '@/modules/settings/stores'
import { useHoldingStore } from '@/modules/holdings/stores'

export type MarketState = 'waiting' | 'auction' | 'trading' | 'lunch' | 'closed'

export const useRealtimeStore = defineStore('realtime', () => {
  const marketState = ref<MarketState>('closed')
  const marketIndex = ref({ sh: 0, sz: 0, cy: 0 })
  const estimations = ref<Map<string, FundEstimation>>(new Map())
  const lastUpdate = ref<string | null>(null)
  const refreshing = ref(false)
  const errorCount = ref<Map<string, number>>(new Map())

  const settingsStore = useSettingsStore()
  const holdingStore = useHoldingStore()

  const isTrading = computed(() =>
    marketState.value === 'trading' || marketState.value === 'auction'
  )

  const todayProfit = computed(() => {
    let total = 0
    for (const holding of holdingStore.list) {
      const est = estimations.value.get(holding.fundCode)
      if (est && est.gsz > 0) {
        const profit = holding.shares * (est.gsz - est.dwjz)
        total += profit
      }
    }
    return total
  })

  const totalProfit = computed(() => {
    let total = 0
    for (const holding of holdingStore.list) {
      const est = estimations.value.get(holding.fundCode)
      if (est && est.gsz > 0) {
        const marketValue = holding.shares * est.gsz
        total += marketValue - holding.totalCost
      }
    }
    return total
  })

  const totalMarketValue = computed(() => {
    let total = 0
    for (const holding of holdingStore.list) {
      const est = estimations.value.get(holding.fundCode)
      if (est && est.gsz > 0) {
        total += holding.shares * est.gsz
      }
    }
    return total
  })

  function updateMarketState() {
    marketState.value = getMarketState()
  }

  async function refreshMarketIndex() {
    try {
      marketIndex.value = await fetchMarketIndex()
    } catch (e) {
      console.error('Failed to fetch market index:', e)
    }
  }

  async function refreshEstimations() {
    if (!shouldRefresh()) {
      return
    }

    if (refreshing.value) {
      return
    }

    refreshing.value = true

    const codes = holdingStore.list.map(h => h.fundCode)
    if (codes.length === 0) {
      refreshing.value = false
      return
    }

    try {
      const results = await fetchFundEstimation(codes)

      for (const est of results) {
        const prevEst = estimations.value.get(est.fundCode)

        if (est.gsz === est.dwjz && prevEst) {
          continue
        }

        estimations.value.set(est.fundCode, est)

        const count = errorCount.value.get(est.fundCode) || 0
        if (count > 0) {
          errorCount.value.set(est.fundCode, 0)
        }
      }

      lastUpdate.value = formatTimestamp()
    } catch (e) {
      console.error('Failed to refresh estimations:', e)

      for (const code of codes) {
        const count = (errorCount.value.get(code) || 0) + 1
        errorCount.value.set(code, count)

        if (count >= 3) {
          const est = estimations.value.get(code)
          if (est) {
            est.gsz = 0
            estimations.value.set(code, est)
          }
        }
      }
    } finally {
      refreshing.value = false
    }
  }

  let refreshTimer: ReturnType<typeof setInterval> | null = null

  function startAutoRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer)
    }

    updateMarketState()

    const interval = (settingsStore.refreshRate || 10) * 1000

    refreshTimer = setInterval(() => {
      updateMarketState()

      if (shouldRefresh()) {
        refreshEstimations()
        refreshMarketIndex()
      }
    }, interval)
  }

  function stopAutoRefresh() {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  watch(() => settingsStore.refreshRate, () => {
    if (refreshTimer) {
      startAutoRefresh()
    }
  })

  function getEstimation(fundCode: string): FundEstimation | undefined {
    return estimations.value.get(fundCode)
  }

  function isStale(fundCode: string): boolean {
    const est = estimations.value.get(fundCode)
    if (!est || !est.gztime) return true

    const estTime = new Date(est.gztime)
    const now = new Date()
    const diffMinutes = (now.getTime() - estTime.getTime()) / 60000

    return diffMinutes > 2
  }

  function getErrorCount(fundCode: string): number {
    return errorCount.value.get(fundCode) || 0
  }

  return {
    marketState,
    marketIndex,
    estimations,
    lastUpdate,
    refreshing,
    isTrading,
    todayProfit,
    totalProfit,
    totalMarketValue,
    updateMarketState,
    refreshMarketIndex,
    refreshEstimations,
    startAutoRefresh,
    stopAutoRefresh,
    getEstimation,
    isStale,
    getErrorCount
  }
})