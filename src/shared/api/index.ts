import { invoke } from '@tauri-apps/api/core'
import type { FundInfo, FundEstimation } from '@/shared/types'

export * from './database'
export * from './holdings'

export interface MarketIndex {
  sh: number
  sz: number
  cy: number
}

export async function fetchFundList(): Promise<FundInfo[]> {
  return invoke('get_fund_list')
}

export async function fetchFundEstimation(fundCodes: string[]): Promise<FundEstimation[]> {
  return invoke('get_fund_estimation', { codes: fundCodes })
}

export async function fetchMarketIndex(): Promise<MarketIndex> {
  return invoke('get_market_index')
}