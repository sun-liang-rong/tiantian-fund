import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  fetchHoldings,
  addHolding,
  updateHolding,
  deleteHolding,
  fetchAdjustments,
  addAdjustment,
  deleteAdjustment
} from '@/shared/api/holdings'
import type { HoldingRecord, AdjustmentRecord } from '@/shared/types'

export const useHoldingStore = defineStore('holdings', () => {
  const list = ref<HoldingRecord[]>([])
  const loading = ref(false)
  const adjustments = ref<Map<number, AdjustmentRecord[]>>(new Map())

  const totalShares = computed(() =>
    list.value.reduce((sum, h) => sum + h.shares, 0)
  )

  const totalCost = computed(() =>
    list.value.reduce((sum, h) => sum + h.totalCost, 0)
  )

  async function loadHoldings() {
    loading.value = true
    try {
      list.value = await fetchHoldings()
    } catch (e) {
      console.error('Failed to load holdings:', e)
    } finally {
      loading.value = false
    }
  }

  async function createHolding(data: Omit<HoldingRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const holding = await addHolding(data)
    list.value.unshift(holding)
    return holding
  }

  async function editHolding(id: number, data: Partial<HoldingRecord>) {
    await updateHolding(id, data)
    const index = list.value.findIndex(h => h.id === id)
    if (index !== -1) {
      list.value[index] = { ...list.value[index], ...data, updatedAt: Date.now() }
    }
  }

  async function removeHolding(id: number) {
    await deleteHolding(id)
    list.value = list.value.filter(h => h.id !== id)
    adjustments.value.delete(id)
  }

  async function loadAdjustments(holdingId: number) {
    const records = await fetchAdjustments(holdingId)
    adjustments.value.set(holdingId, records)
  }

  async function createAdjustment(data: Omit<AdjustmentRecord, 'id' | 'createdAt'>) {
    const record = await addAdjustment(data)
    const existing = adjustments.value.get(data.holdingId) || []
    adjustments.value.set(data.holdingId, [record, ...existing])

    if (data.type === 'dividend' || data.type === 'add') {
      const holding = list.value.find(h => h.id === data.holdingId)
      if (holding) {
        const newShares = holding.shares + (data.sharesChange || 0)
        const newCost = data.amount
          ? (holding.costPrice * holding.shares + data.amount) / newShares
          : holding.costPrice
        await editHolding(data.holdingId, { shares: newShares, costPrice: newCost })
      }
    }

    return record
  }

  async function removeAdjustment(holdingId: number, adjustmentId: number) {
    await deleteAdjustment(adjustmentId)
    const records = adjustments.value.get(holdingId) || []
    adjustments.value.set(holdingId, records.filter(a => a.id !== adjustmentId))
  }

  return {
    list,
    loading,
    adjustments,
    totalShares,
    totalCost,
    loadHoldings,
    createHolding,
    editHolding,
    removeHolding,
    loadAdjustments,
    createAdjustment,
    removeAdjustment
  }
})