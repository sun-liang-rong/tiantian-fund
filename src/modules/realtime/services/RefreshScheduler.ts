import { fetchFundEstimation } from '@/shared/api'
import { shouldRefresh } from '@/shared/utils/time'
import type { FundEstimation } from '@/shared/types'

interface RefreshQueueItem {
  code: string
  retries: number
  lastAttempt: number
}

export class RefreshScheduler {
  private queue: RefreshQueueItem[] = []
  private results: Map<string, FundEstimation> = new Map()
  private pending: Set<string> = new Set()
  private maxConcurrent = 3
  private maxRetries = 3
  private retryDelay = 30000
  private refreshInterval = 10000
  private timer: ReturnType<typeof setInterval> | null = null
  private onUpdate: ((results: Map<string, FundEstimation>) => void) | null = null

  constructor(
    codes: string[],
    options?: {
      maxConcurrent?: number
      maxRetries?: number
      retryDelay?: number
      refreshInterval?: number
    }
  ) {
    this.queue = codes.map(code => ({ code, retries: 0, lastAttempt: 0 }))
    if (options) {
      this.maxConcurrent = options.maxConcurrent ?? this.maxConcurrent
      this.maxRetries = options.maxRetries ?? this.maxRetries
      this.retryDelay = options.retryDelay ?? this.retryDelay
      this.refreshInterval = options.refreshInterval ?? this.refreshInterval
    }
  }

  setOnUpdate(callback: (results: Map<string, FundEstimation>) => void) {
    this.onUpdate = callback
  }

  setCodes(codes: string[]) {
    this.queue = codes.map(code => ({ code, retries: 0, lastAttempt: 0 }))
  }

  start() {
    if (this.timer) {
      clearInterval(this.timer)
    }

    this.tick()

    this.timer = setInterval(() => {
      if (shouldRefresh()) {
        this.tick()
      }
    }, this.refreshInterval)
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  private async tick() {
    const now = Date.now()
    const available = this.queue.filter(item => {
      if (this.pending.has(item.code)) return false
      if (item.retries >= this.maxRetries) return false
      if (now - item.lastAttempt < this.retryDelay && item.retries > 0) return false
      return true
    })

    const toFetch = available.slice(0, this.maxConcurrent)

    if (toFetch.length === 0) return

    for (const item of toFetch) {
      this.pending.add(item.code)
      item.lastAttempt = now
    }

    const codes = toFetch.map(item => item.code)

    try {
      const results = await fetchFundEstimation(codes)

      for (const est of results) {
        this.results.set(est.fundCode, est)
        const queueItem = this.queue.find(q => q.code === est.fundCode)
        if (queueItem) {
          queueItem.retries = 0
        }
      }

      if (this.onUpdate) {
        this.onUpdate(this.results)
      }
    } catch (e) {
      console.error('Refresh failed:', e)

      for (const item of toFetch) {
        item.retries++
        if (item.retries >= this.maxRetries) {
          const existing = this.results.get(item.code)
          if (existing) {
            existing.gsz = 0
          }
        }
      }
    } finally {
      for (const item of toFetch) {
        this.pending.delete(item.code)
      }
    }
  }

  getResults(): Map<string, FundEstimation> {
    return this.results
  }

  clearResults() {
    this.results.clear()
  }
}

export function createRefreshScheduler(
  codes: string[],
  intervalSeconds: number = 10
): RefreshScheduler {
  return new RefreshScheduler(codes, { refreshInterval: intervalSeconds * 1000 })
}