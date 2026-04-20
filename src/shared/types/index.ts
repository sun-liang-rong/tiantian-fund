export interface FundInfo {
  fundCode: string
  fundName: string
  fundType: string
}

export interface FundEstimation {
  fundCode: string
  fundName: string
  gsz: number
  gszzl: number
  gztime: string
  dwjz: number
  jzrq: string
}

export interface MarketIndex {
  code: string
  name: string
  price: number
  change: number
  changePercent: number
}

export interface HoldingRecord {
  id: number
  fundCode: string
  fundName: string
  shares: number
  costPrice: number
  totalCost: number
  buyDate: string
  createdAt: number
  updatedAt: number
}

export interface AdjustmentRecord {
  id: number
  holdingId: number
  type: 'dividend' | 'add' | 'reduce'
  amount: number
  sharesChange: number
  date: string
  note: string
  createdAt: number
}

export interface FundWithEstimation extends HoldingRecord {
  gsz: number
  gszzl: number
  gztime: string
  dwjz: number
  todayProfit: number
  totalProfit: number
  marketValue: number
  stale: boolean
}

export interface AppSettings {
  refreshRate: number
  colorMode: 'cn' | 'us'
  defaultDisplay: 'sh' | 'sz' | 'cy' | 'profit'
  floatingBallOpacity: number
  floatingBallHideOnEdge: boolean
  floatingBallClickThrough: boolean
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}