export type MarketSession = 'waiting' | 'auction' | 'morning' | 'lunch' | 'afternoon' | 'closed'

export type MarketState = 'waiting' | 'auction' | 'trading' | 'lunch' | 'closed'

export function getMarketSession(date: Date = new Date()): MarketSession {
  const hours = date.getHours()
  const minutes = date.getMinutes()
  const timeNum = hours * 100 + minutes

  const dayOfWeek = date.getDay()
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return 'closed'
  }

  if (timeNum < 915) return 'waiting'
  if (timeNum < 930) return 'auction'
  if (timeNum < 1130) return 'morning'
  if (timeNum < 1300) return 'lunch'
  if (timeNum < 1500) return 'afternoon'
  return 'closed'
}

export function getMarketState(date: Date = new Date()): MarketState {
  const session = getMarketSession(date)
  if (session === 'morning' || session === 'afternoon') return 'trading'
  return session
}

export function isTradingTime(date: Date = new Date()): boolean {
  const state = getMarketState(date)
  return state === 'trading' || state === 'auction'
}

export function shouldRefresh(date: Date = new Date()): boolean {
  return isTradingTime(date)
}

export function formatTimestamp(date: Date = new Date()): string {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  const s = date.getSeconds().toString().padStart(2, '0')
  return `${h}:${m}:${s}`
}

export function formatTimeMs(date: Date = new Date()): string {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  const s = date.getSeconds().toString().padStart(2, '0')
  const ms = date.getMilliseconds().toString().padStart(3, '0')
  return `${h}:${m}:${s}.${ms}`
}

export function formatDate(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const d = date.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getSessionLabel(session: MarketSession): string {
  switch (session) {
    case 'waiting': return '等待开盘'
    case 'auction': return '竞价'
    case 'morning': return '早盘'
    case 'lunch': return '午休'
    case 'afternoon': return '午盘'
    case 'closed': return '收盘'
  }
}

export function isWeekend(date: Date = new Date()): boolean {
  const dayOfWeek = date.getDay()
  return dayOfWeek === 0 || dayOfWeek === 6
}

export function getSecondsUntilNextSession(date: Date = new Date()): number {
  const session = getMarketSession(date)

  if (session === 'closed') {
    const tomorrow = new Date(date)
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(9, 15, 0, 0)
    if (isWeekend(tomorrow)) {
      while (isWeekend(tomorrow)) {
        tomorrow.setDate(tomorrow.getDate() + 1)
      }
    }
    return Math.floor((tomorrow.getTime() - date.getTime()) / 1000)
  }

  if (session === 'waiting') {
    const next = new Date(date)
    next.setHours(9, 15, 0, 0)
    return Math.floor((next.getTime() - date.getTime()) / 1000)
  }

  if (session === 'auction') {
    const next = new Date(date)
    next.setHours(9, 30, 0, 0)
    return Math.floor((next.getTime() - date.getTime()) / 1000)
  }

  if (session === 'lunch') {
    const next = new Date(date)
    next.setHours(13, 0, 0, 0)
    return Math.floor((next.getTime() - date.getTime()) / 1000)
  }

  if (session === 'morning' || session === 'afternoon') {
    return 0
  }

  return 0
}