import { getDatabase } from './database'
import type { HoldingRecord, AdjustmentRecord } from '@/shared/types'

export async function fetchHoldings(): Promise<HoldingRecord[]> {
  const db = getDatabase()
  const result = await db.select<HoldingRecord[]>(
    'SELECT * FROM holdings ORDER BY created_at DESC'
  )
  return result
}

export async function addHolding(data: Omit<HoldingRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<HoldingRecord> {
  const db = getDatabase()
  const now = Date.now()

  const result = await db.execute(
    'INSERT INTO holdings (fund_code, fund_name, shares, cost_price, total_cost, buy_date, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
    [data.fundCode, data.fundName ?? null, data.shares, data.costPrice, data.totalCost ?? null, data.buyDate ?? null, now, now]
  )

  return {
    id: result.lastInsertId,
    fundCode: data.fundCode,
    fundName: data.fundName ?? '',
    shares: data.shares,
    costPrice: data.costPrice,
    totalCost: data.totalCost ?? data.shares * data.costPrice,
    buyDate: data.buyDate ?? '',
    createdAt: now,
    updatedAt: now
  }
}

export async function updateHolding(id: number, data: Partial<HoldingRecord>): Promise<void> {
  const db = getDatabase()
  const now = Date.now()

  const fields: string[] = []
  const values: unknown[] = []

  if (data.shares !== undefined) {
    fields.push('shares = $1')
    values.push(data.shares)
  }
  if (data.costPrice !== undefined) {
    fields.push('cost_price = $2')
    values.push(data.costPrice)
  }
  if (data.fundName !== undefined) {
    fields.push('fund_name = $3')
    values.push(data.fundName)
  }

  fields.push('updated_at = $4')
  values.push(now)
  values.push(id)

  await db.execute(
    `UPDATE holdings SET ${fields.join(', ')} WHERE id = $5`,
    values
  )
}

export async function deleteHolding(id: number): Promise<void> {
  const db = getDatabase()
  await db.execute('DELETE FROM holdings WHERE id = $1', [id])
}

export async function fetchAdjustments(holdingId: number): Promise<AdjustmentRecord[]> {
  const db = getDatabase()
  const result = await db.select<AdjustmentRecord[]>(
    'SELECT * FROM adjustments WHERE holding_id = $1 ORDER BY created_at DESC',
    [holdingId]
  )
  return result
}

export async function addAdjustment(data: Omit<AdjustmentRecord, 'id' | 'createdAt'>): Promise<AdjustmentRecord> {
  const db = getDatabase()
  const now = Date.now()

  const result = await db.execute(
    'INSERT INTO adjustments (holding_id, type, amount, shares_change, date, note, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
    [data.holdingId, data.type, data.amount ?? null, data.sharesChange ?? null, data.date ?? null, data.note ?? null, now]
  )

  return {
    id: result.lastInsertId,
    holdingId: data.holdingId,
    type: data.type,
    amount: data.amount ?? 0,
    sharesChange: data.sharesChange ?? 0,
    date: data.date ?? '',
    note: data.note ?? '',
    createdAt: now
  }
}

export async function deleteAdjustment(id: number): Promise<void> {
  const db = getDatabase()
  await db.execute('DELETE FROM adjustments WHERE id = $1', [id])
}

export async function fetchSetting(key: string): Promise<string | null> {
  const db = getDatabase()
  const result = await db.select<{ value: string | null }[]>(
    'SELECT value FROM settings WHERE key = $1',
    [key]
  )
  return result[0]?.value ?? null
}

export async function saveSetting(key: string, value: string): Promise<void> {
  const db = getDatabase()
  await db.execute(
    'INSERT OR REPLACE INTO settings (key, value) VALUES ($1, $2)',
    [key, value]
  )
}

export async function deleteAllSettings(): Promise<void> {
  const db = getDatabase()
  await db.execute('DELETE FROM settings')
}

export async function clearAllData(): Promise<void> {
  const db = getDatabase()
  await db.execute('DELETE FROM adjustments')
  await db.execute('DELETE FROM holdings')
  await db.execute('DELETE FROM settings')
}