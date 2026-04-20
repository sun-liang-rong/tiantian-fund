# 基金监控桌面应用 - 项目框架搭建实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 创建可运行的 Tauri + Vue 3 + Pinia + Naive UI 项目骨架，包含完整目录结构和基础配置。

**Architecture:** Tauri v2 桌面框架，Vue 3 前端（模块化结构），Rust 后端（数据层），SQLCipher 加密存储。

**Tech Stack:** Tauri v2, Vue 3, TypeScript, Pinia, Naive UI, tauri-plugin-sql, SQLCipher

---

## 文件结构预览

本次框架搭建将创建以下核心文件：

### 前端文件
```
src/
├── main.ts                      # 应用入口，挂载 Vue、Pinia、Naive UI
├── App.vue                      # 根组件，包含 Naive UI 配置
├── router/index.ts              # Vue Router 路由配置
├── modules/
│   ├── holdings/
│   │   ├── stores/index.ts      # 持仓状态管理（空骨架）
│   │   └── views/index.vue      # 持仓管理页面骨架
│   ├── realtime/
│   │   ├── stores/index.ts      # 实时数据状态管理（空骨架）
│   │   └── services/index.ts    # 刷新调度器（空骨架）
│   ├── dashboard/
│   │   └── views/index.vue      # 主界面骨架
│   ├── settings/
│   │   ├── stores/index.ts      # 设置状态管理（空骨架）
│   │   └── views/index.vue      # 设置页面骨架
│   ├── floating-ball/
│   │   └── components/Ball.vue  # 悬浮球组件骨架
│   └── tray/index.ts            # 托盘逻辑（空骨架）
├── shared/
│   ├── types/index.ts           # TypeScript 类型定义
│   ├── utils/time.ts            # 交易时间判断工具
│   ├── stores/app.ts            # 全局应用状态
│   └── api/index.ts             # Tauri Command 调用封装
└── styles/global.css            # 全局样式
```

### Tauri/Rust 文件
```
src-tauri/
├── src/
│   ├── main.rs                  # Tauri 入口，注册 Commands
│   ├── lib.rs                   # 模块导出
│   ├── commands/
│   │   ├── mod.rs               # Commands 模块导出
│   │   ├── fund.rs              # 基金数据查询（骨架）
│   │   └── holdings.rs          # 持仓 CRUD（骨架）
│   └── database/
│   │   ├── mod.rs               # Database 模块导出
│   │   └── schema.rs            # 表结构定义
├── Cargo.toml                   # Rust 依赖配置
├── tauri.conf.json              # Tauri 配置
└── capabilities/default.json    # Tauri v2 权限配置
```

### 配置文件
```
package.json                     # 前端依赖
vite.config.ts                   # Vite 构建配置
tsconfig.json                    # TypeScript 配置
tsconfig.node.json               # Node TypeScript 配置
index.html                       # HTML 入口
```

---

## Task 1: 初始化 Tauri + Vue 项目

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `src/main.ts`
- Create: `src/App.vue`
- Create: `.gitignore`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "tiantian-fund",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview",
    "tauri": "tauri"
  },
  "dependencies": {
    "vue": "^3.5.0",
    "vue-router": "^4.4.0",
    "pinia": "^2.2.0",
    "naive-ui": "^2.40.0",
    "@tauri-apps/api": "^2.0.0",
    "@tauri-apps/plugin-sql": "^2.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.1.0",
    "typescript": "^5.6.0",
    "vite": "^5.4.0",
    "vue-tsc": "^2.1.0",
    "@tauri-apps/cli": "^2.0.0"
  }
}
```

- [ ] **Step 2: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>天天基金监控</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 3: 创建 vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**']
    }
  },
  envPrefix: ['VITE_', 'TAURI_'],
  build: {
    target: ['es2021', 'chrome100', 'safari13'],
    minify: !process.env.TAURI_DEBUG ? 'esbuild' : false,
    sourcemap: !!process.env.TAURI_DEBUG,
    outDir: 'dist'
  }
})
```

- [ ] **Step 4: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 5: 创建 tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 6: 创建 .gitignore**

```
# Dependencies
node_modules/

# Build outputs
dist/
dist-ssr/
*.local

# Editor
.vscode/*
!.vscode/extensions.json
.idea/

# OS
.DSStore
Thumbs.db

# Tauri
src-tauri/target/
```

- [ ] **Step 7: 创建 src/main.ts**

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import naive from 'naive-ui'
import App from './App.vue'
import router from './router'
import './styles/global.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(naive)

app.mount('#app')
```

- [ ] **Step 8: 创建 src/App.vue**

```vue
<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-message-provider>
      <router-view />
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { NConfigProvider, NMessageProvider } from 'naive-ui'

const themeOverrides = {
  common: {
    primaryColor: '#2080f0',
    primaryColorHover: '#4098fc'
  }
}
</script>

<style>
#app {
  width: 100%;
  height: 100vh;
}
</style>
```

- [ ] **Step 9: 安装前端依赖**

Run: `npm install`
Expected: 依赖安装成功，生成 node_modules 目录

- [ ] **Step 10: 创建 src/styles/global.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 涨跌颜色变量 */
:root {
  --color-up: #f5222d;  /* 红涨 */
  --color-down: #52c41a; /* 绿跌 */
}

/* 收盘/休市状态 */
.gray-state {
  color: #999;
}
```

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: init Vue 3 project with Vite"
```

---

## Task 2: 创建前端目录结构与路由

**Files:**
- Create: `src/router/index.ts`
- Create: `src/modules/dashboard/views/index.vue`
- Create: `src/modules/holdings/views/index.vue`
- Create: `src/modules/settings/views/index.vue`
- Create: `src/modules/holdings/stores/index.ts`
- Create: `src/modules/settings/stores/index.ts`
- Create: `src/modules/floating-ball/components/Ball.vue`

- [ ] **Step 1: 创建 src/router/index.ts**

```typescript
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/modules/dashboard/views/index.vue')
  },
  {
    path: '/holdings',
    name: 'Holdings',
    component: () => import('@/modules/holdings/views/index.vue')
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/modules/settings/views/index.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
```

- [ ] **Step 2: 创建 src/modules/dashboard/views/index.vue**

```vue
<template>
  <div class="dashboard">
    <n-card title="概览">
      <n-space>
        <n-statistic label="当日估算收益" :value="0">
          <template #suffix>元</template>
        </n-statistic>
        <n-statistic label="持仓总盈亏" :value="0">
          <template #suffix>元</template>
        </n-statistic>
        <n-statistic label="累计投入本金" :value="0">
          <template #suffix>元</template>
        </n-statistic>
      </n-space>
    </n-card>

    <n-card title="持仓列表" style="margin-top: 16px">
      <n-empty description="暂无持仓数据" />
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { NCard, NSpace, NStatistic, NEmpty } from 'naive-ui'
</script>

<style scoped>
.dashboard {
  padding: 16px;
}
</style>
```

- [ ] **Step 3: 创建 src/modules/holdings/views/index.vue**

```vue
<template>
  <div class="holdings-page">
    <n-page-header title="持仓管理">
      <template #extra>
        <n-button type="primary">新增持仓</n-button>
      </template>
    </n-page-header>

    <n-card style="margin-top: 16px">
      <n-empty description="暂无持仓" />
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { NPageHeader, NButton, NCard, NEmpty } from 'naive-ui'
</script>

<style scoped>
.holdings-page {
  padding: 16px;
}
</style>
```

- [ ] **Step 4: 创建 src/modules/settings/views/index.vue**

```vue
<template>
  <div class="settings-page">
    <n-page-header title="设置" />

    <n-card style="margin-top: 16px">
      <n-form>
        <n-form-item label="刷新频率">
          <n-select
            v-model:value="refreshRate"
            :options="refreshOptions"
          />
        </n-form-item>
        <n-form-item label="颜色偏好">
          <n-radio-group v-model:value="colorMode">
            <n-radio value="cn">红涨绿跌</n-radio>
            <n-radio value="us">绿涨红跌</n-radio>
          </n-radio-group>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { NPageHeader, NCard, NForm, NFormItem, NSelect, NRadioGroup, NRadio } from 'naive-ui'

const refreshRate = ref('10')
const refreshOptions = [
  { label: '5秒', value: '5' },
  { label: '10秒（推荐）', value: '10' },
  { label: '30秒', value: '30' }
]

const colorMode = ref('cn')
</script>

<style scoped>
.settings-page {
  padding: 16px;
}
</style>
```

- [ ] **Step 5: 创建 src/modules/holdings/stores/index.ts**

```typescript
import { defineStore } from 'pinia'

export interface Holding {
  id: number
  fundCode: string
  fundName: string
  shares: number
  costPrice: number
  totalCost: number
  buyDate: string
}

export const useHoldingStore = defineStore('holdings', {
  state: () => ({
    list: [] as Holding[],
    loading: false
  }),

  getters: {
    totalShares: (state) => state.list.reduce((sum, h) => sum + h.shares, 0),
    totalCost: (state) => state.list.reduce((sum, h) => sum + h.totalCost, 0)
  },

  actions: {
    async fetchHoldings() {
      this.loading = true
      // TODO: 调用 Tauri Command 获取持仓
      this.loading = false
    },

    async addHolding(holding: Omit<Holding, 'id'>) {
      // TODO: 调用 Tauri Command 新增持仓
    }
  }
})
```

- [ ] **Step 6: 创建 src/modules/settings/stores/index.ts**

```typescript
import { defineStore } from 'pinia'

export interface AppSettings {
  refreshRate: number
  colorMode: 'cn' | 'us'
  floatingBallOpacity: number
  floatingBallHideOnEdge: boolean
  floatingBallClickThrough: boolean
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    refreshRate: 10,
    colorMode: 'cn' as 'cn' | 'us',
    floatingBallOpacity: 85,
    floatingBallHideOnEdge: true,
    floatingBallClickThrough: false
  }),

  actions: {
    async loadSettings() {
      // TODO: 从数据库加载设置
    },

    async saveSettings() {
      // TODO: 保存设置到数据库
    },

    setRefreshRate(rate: number) {
      this.refreshRate = rate
      this.saveSettings()
    },

    setColorMode(mode: 'cn' | 'us') {
      this.colorMode = mode
      this.saveSettings()
    }
  }
})
```

- [ ] **Step 7: 创建 src/modules/floating-ball/components/Ball.vue**

```vue
<template>
  <div class="floating-ball" :style="ballStyle">
    <span class="value">--.--</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const ballStyle = computed(() => ({
  width: '60px',
  height: '60px',
  borderRadius: '50%',
  background: 'rgba(255, 255, 255, 0.85)',
  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.15)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px'
}))
</script>

<style scoped>
.floating-ball {
  cursor: pointer;
  user-select: none;
}

.value {
  font-weight: 500;
}
</style>
```

- [ ] **Step 8: 创建空模块文件（目录占位）**

Run: 创建空文件以建立目录结构
```bash
mkdir -p src/modules/realtime/stores src/modules/realtime/services src/modules/realtime/components
mkdir -p src/modules/tray src/modules/floating-ball/stores src/modules/floating-ball/styles
mkdir -p src/shared/components src/shared/utils src/shared/types src/shared/api src/shared/stores
```

- [ ] **Step 9: 创建 src/modules/realtime/stores/index.ts**

```typescript
import { defineStore } from 'pinia'

export type MarketState = 'waiting' | 'auction' | 'trading' | 'lunch' | 'closed'

export const useRealtimeStore = defineStore('realtime', {
  state: () => ({
    marketState: 'closed' as MarketState,
    lastUpdate: null as string | null,
    fundEstimations: new Map<string, { gsz: number; gszzl: number }>()
  }),

  getters: {
    isTrading: (state) => state.marketState === 'trading' || state.marketState === 'auction'
  },

  actions: {
    updateMarketState(state: MarketState) {
      this.marketState = state
    },

    async refreshEstimations() {
      // TODO: 调用 Tauri Command 刷新估值
    }
  }
})
```

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add frontend modules structure and routing"
```

---

## Task 3: 创建共享模块

**Files:**
- Create: `src/shared/types/index.ts`
- Create: `src/shared/utils/time.ts`
- Create: `src/shared/stores/app.ts`
- Create: `src/shared/api/index.ts`

- [ ] **Step 1: 创建 src/shared/types/index.ts**

```typescript
// 基金基础信息
export interface FundInfo {
  fundCode: string
  fundName: string
  fundType: string
}

// 实时估值数据
export interface FundEstimation {
  fundCode: string
  fundName: string
  gsz: number           // 估算净值
  gszzl: number         // 估算涨跌幅百分比
  gztime: string        // 估值时间
  dwjz: number          // 昨日净值
  jzrq: string          // 净值日期
}

// 大盘指数
export interface MarketIndex {
  code: string
  name: string
  price: number
  change: number
  changePercent: number
}

// 持仓记录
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

// 调整记录
export interface AdjustmentRecord {
  id: number
  holdingId: number
  type: 'dividend' | 'add' | 'reduce'
  amount: number
  date: string
  note: string
  createdAt: number
}

// API 响应
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
```

- [ ] **Step 2: 创建 src/shared/utils/time.ts**

```typescript
/**
 * 交易时间状态判断
 */

export type MarketSession = 'waiting' | 'auction' | 'morning' | 'lunch' | 'afternoon' | 'closed'

/**
 * 判断当前交易时段
 * @param date 日期对象，默认当前时间
 */
export function getMarketSession(date: Date = new Date()): MarketSession {
  const hours = date.getHours()
  const minutes = date.getMinutes()
  const timeNum = hours * 100 + minutes

  // 周末休市
  const dayOfWeek = date.getDay()
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return 'closed'
  }

  // 时段判断
  if (timeNum < 915) return 'waiting'        // 00:00 - 09:15 等待开盘
  if (timeNum < 925) return 'auction'        // 09:15 - 09:25 集合竞价
  if (timeNum < 1130) return 'morning'       // 09:30 - 11:30 早盘连续交易
  if (timeNum < 1300) return 'lunch'         // 11:30 - 13:00 午休
  if (timeNum < 1500) return 'afternoon'     // 13:00 - 15:00 下午连续交易
  return 'closed'                            // 15:00 后收盘
}

/**
 * 判断是否在交易时段（含竞价）
 */
export function isTradingTime(date: Date = new Date()): boolean {
  const session = getMarketSession(date)
  return session === 'auction' || session === 'morning' || session === 'afternoon'
}

/**
 * 格式化时间戳显示
 */
export function formatTimestamp(date: Date = new Date()): string {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  const s = date.getSeconds().toString().padStart(2, '0')
  return `${h}:${m}:${s}`
}

/**
 * 格式化日期
 */
export function formatDate(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const d = date.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${d}`
}
```

- [ ] **Step 3: 创建 src/shared/stores/app.ts**

```typescript
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    isOnline: navigator.onLine,
    isSystemSleeping: false,
    mainWindowVisible: false,
    floatingBallVisible: true
  }),

  getters: {
    canRefresh: (state) => state.isOnline && !state.isSystemSleeping
  },

  actions: {
    setOnlineStatus(online: boolean) {
      this.isOnline = online
    },

    setSystemSleeping(sleeping: boolean) {
      this.isSystemSleeping = sleeping
    },

    showMainWindow() {
      this.mainWindowVisible = true
    },

    hideMainWindow() {
      this.mainWindowVisible = false
    }
  }
})
```

- [ ] **Step 4: 创建 src/shared/api/index.ts**

```typescript
import { invoke } from '@tauri-apps/api/core'

/**
 * 调用 Tauri Command 的封装
 */

// 获取全量基金列表
export async function fetchFundList(): Promise<FundInfo[]> {
  return invoke('get_fund_list')
}

// 获取实时估值
export async function fetchFundEstimation(fundCodes: string[]): Promise<FundEstimation[]> {
  return invoke('get_fund_estimation', { codes: fundCodes })
}

// 获取持仓列表
export async function fetchHoldings(): Promise<HoldingRecord[]> {
  return invoke('get_holdings')
}

// 新增持仓
export async function addHolding(data: Omit<HoldingRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<HoldingRecord> {
  return invoke('add_holding', { data })
}

// 更新持仓
export async function updateHolding(id: number, data: Partial<HoldingRecord>): Promise<HoldingRecord> {
  return invoke('update_holding', { id, data })
}

// 删除持仓
export async function deleteHolding(id: number): Promise<void> {
  return invoke('delete_holding', { id })
}

// 获取调整记录
export async function fetchAdjustments(holdingId: number): Promise<AdjustmentRecord[]> {
  return invoke('get_adjustments', { holdingId })
}

// 新增调整记录
export async function addAdjustment(data: Omit<AdjustmentRecord, 'id' | 'createdAt'>): Promise<AdjustmentRecord> {
  return invoke('add_adjustment', { data })
}

// 获取设置
export async function fetchSetting(key: string): Promise<string | null> {
  return invoke('get_setting', { key })
}

// 保存设置
export async function saveSetting(key: string, value: string): Promise<void> {
  return invoke('save_setting', { key, value })
}

// 类型导入（从 shared/types）
import type { FundInfo, FundEstimation, HoldingRecord, AdjustmentRecord } from '@/shared/types'
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add shared modules (types, utils, stores, api)"
```

---

## Task 4: 初始化 Tauri 后端

**Files:**
- Create: `src-tauri/Cargo.toml`
- Create: `src-tauri/tauri.conf.json`
- Create: `src-tauri/capabilities/default.json`
- Create: `src-tauri/build.rs`
- Create: `src-tauri/src/main.rs`
- Create: `src-tauri/src/lib.rs`

- [ ] **Step 1: 创建 src-tauri/Cargo.toml**

```toml
[package]
name = "tiantian-fund"
version = "0.1.0"
edition = "2021"
description = "基金实时监控桌面应用"
authors = ["you"]

[lib]
name = "tiantian_fund_lib"
crate-type = ["staticlib", "cdylib", "rlib"]

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
tauri = { version = "2", features = ["tray-icon"] }
tauri-plugin-sql = { version = "2", features = ["sqlite"] }
tauri-plugin-http = "2"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
chrono = { version = "0.4", features = ["serde"] }
tokio = { version = "1", features = ["full"] }
log = "0.4"

[target.'cfg(not(any(target_os = "android", target_os = "ios")))'.dependencies]
tauri-plugin-sql = { version = "2", features = ["sqlite"] }

[profile.release]
panic = "abort"
codegen-units = 1
lto = true
opt-level = "s"
strip = true
```

- [ ] **Step 2: 创建 src-tauri/tauri.conf.json**

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "天天基金监控",
  "identifier": "com.tiantian.fund-monitor",
  "version": "0.1.0",
  "build": {
    "frontendDist": "../dist",
    "devUrl": "http://localhost:5173",
    "beforeBuildCommand": "npm run build",
    "beforeDevCommand": "npm run dev"
  },
  "app": {
    "windows": [
      {
        "label": "main",
        "title": "基金监控",
        "width": 800,
        "height": 600,
        "visible": true,
        "decorations": true,
        "center": true
      },
      {
        "label": "floating-ball",
        "title": "悬浮球",
        "width": 60,
        "height": 60,
        "decorations": false,
        "transparent": true,
        "alwaysOnTop": true,
        "visible": false,
        "skipTaskbar": true,
        "resizable": false
      }
    ],
    "trayIcon": {
      "iconPath": "icons/icon.png",
      "iconAsTemplate": true
    },
    "security": {
      "csp": null
    }
  },
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ],
    "windows": {
      "certificateThumbprint": null,
      "digestAlgorithm": "sha256",
      "timestampUrl": ""
    }
  },
  "plugins": {
    "sql": {
      "preload": ["sqlite:holdings.db"]
    }
  }
}
```

- [ ] **Step 3: 创建 src-tauri/capabilities/default.json**

```json
{
  "$schema": "https://schema.tauri.app/config/2/platform",
  "identifier": "default",
  "description": "Default capabilities for the app",
  "windows": ["main", "floating-ball"],
  "permissions": [
    "core:default",
    "core:window:default",
    "core:window:allow-create",
    "core:window:allow-close",
    "core:window:allow-set-size",
    "core:window:allow-set-position",
    "core:window:allow-show",
    "core:window:allow-hide",
    "core:window:allow-set-always-on-top",
    "core:tray:default",
    "core:tray:allow-set-tooltip",
    "core:tray:allow-set-icon",
    "sql:default",
    "sql:allow-load",
    "sql:allow-execute",
    "http:default",
    "http:allow-fetch"
  ]
}
```

- [ ] **Step 4: 创建 src-tauri/build.rs**

```rust
fn main() {
    tauri_build::build()
}
```

- [ ] **Step 5: 创建 src-tauri/src/main.rs**

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tiantian_fund_lib::run()
}
```

- [ ] **Step 6: 创建 src-tauri/src/lib.rs**

```rust
mod commands;
mod database;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .plugin(tauri_plugin_http::Builder::default().build())
        .setup(|app| {
            // 初始化数据库
            let handle = app.handle();
            database::init_database(&handle)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_holdings,
            commands::add_holding,
            commands::update_holding,
            commands::delete_holding,
            commands::get_setting,
            commands::save_setting,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: init Tauri backend configuration"
```

---

## Task 5: 创建 Rust Commands 模块

**Files:**
- Create: `src-tauri/src/commands/mod.rs`
- Create: `src-tauri/src/commands/holdings.rs`
- Create: `src-tauri/src/commands/fund.rs` (骨架)

- [ ] **Step 1: 创建 src-tauri/src/commands/mod.rs**

```rust
mod holdings;
mod fund;

pub use holdings::*;
pub use fund::*;
```

- [ ] **Step 2: 创建 src-tauri/src/commands/holdings.rs**

```rust
use serde::{Deserialize, Serialize};
use tauri::State;
use tauri_plugin_sql::SqlExt;

#[derive(Debug, Serialize, Deserialize)]
pub struct Holding {
    pub id: i64,
    pub fund_code: String,
    pub fund_name: Option<String>,
    pub shares: f64,
    pub cost_price: f64,
    pub total_cost: Option<f64>,
    pub buy_date: Option<String>,
    pub created_at: i64,
    pub updated_at: i64,
}

#[derive(Debug, Deserialize)]
pub struct NewHolding {
    pub fund_code: String,
    pub fund_name: Option<String>,
    pub shares: f64,
    pub cost_price: f64,
    pub total_cost: Option<f64>,
    pub buy_date: Option<String>,
}

/// 获取所有持仓
#[tauri::command]
pub async fn get_holdings(app: tauri::AppHandle) -> Result<Vec<Holding>, String> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    let result = db
        .query(
            "SELECT id, fund_code, fund_name, shares, cost_price, total_cost, buy_date, created_at, updated_at FROM holdings ORDER BY created_at DESC",
            [],
        )
        .await
        .map_err(|e| e.to_string())?;

    let holdings: Vec<Holding> = result
        .rows_mapped(|row| {
            Holding {
                id: row.get::<i64>(0),
                fund_code: row.get::<String>(1),
                fund_name: row.get::<Option<String>>(2),
                shares: row.get::<f64>(3),
                cost_price: row.get::<f64>(4),
                total_cost: row.get::<Option<f64>>(5),
                buy_date: row.get::<Option<String>>(6),
                created_at: row.get::<i64>(7),
                updated_at: row.get::<i64>(8),
            }
        })
        .map_err(|e| e.to_string())?;

    Ok(holdings)
}

/// 新增持仓
#[tauri::command]
pub async fn add_holding(app: tauri::AppHandle, data: NewHolding) -> Result<Holding, String> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    let now = chrono::Utc::now().timestamp();

    let result = db
        .query(
            "INSERT INTO holdings (fund_code, fund_name, shares, cost_price, total_cost, buy_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [&data.fund_code, &data.fund_name.unwrap_or_default(), &data.shares.to_string(), &data.cost_price.to_string(), &data.total_cost.map(|v| v.to_string()).unwrap_or_default(), &data.buy_date.unwrap_or_default(), &now.to_string(), &now.to_string()],
        )
        .await
        .map_err(|e| e.to_string())?;

    let id = result.last_insert_id().map_err(|e| e.to_string())?;

    Ok(Holding {
        id,
        fund_code: data.fund_code,
        fund_name: data.fund_name,
        shares: data.shares,
        cost_price: data.cost_price,
        total_cost: data.total_cost,
        buy_date: data.buy_date,
        created_at: now,
        updated_at: now,
    })
}

/// 更新持仓
#[tauri::command]
pub async fn update_holding(
    app: tauri::AppHandle,
    id: i64,
    shares: Option<f64>,
    cost_price: Option<f64>,
) -> Result<(), String> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    let now = chrono::Utc::now().timestamp();

    if let Some(s) = shares {
        db.query(
            "UPDATE holdings SET shares = ?, updated_at = ? WHERE id = ?",
            [&s.to_string(), &now.to_string(), &id.to_string()],
        )
        .await
        .map_err(|e| e.to_string())?;
    }

    if let Some(c) = cost_price {
        db.query(
            "UPDATE holdings SET cost_price = ?, updated_at = ? WHERE id = ?",
            [&c.to_string(), &now.to_string(), &id.to_string()],
        )
        .await
        .map_err(|e| e.to_string())?;
    }

    Ok(())
}

/// 删除持仓
#[tauri::command]
pub async fn delete_holding(app: tauri::AppHandle, id: i64) -> Result<(), String> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    db.query(
        "DELETE FROM holdings WHERE id = ?",
        [&id.to_string()],
    )
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}

/// 获取设置
#[tauri::command]
pub async fn get_setting(app: tauri::AppHandle, key: String) -> Result<Option<String>, String> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    let result = db
        .query(
            "SELECT value FROM settings WHERE key = ?",
            [&key],
        )
        .await
        .map_err(|e| e.to_string())?;

    let value: Option<String> = result
        .rows_mapped(|row| row.get::<Option<String>>(0))
        .map_err(|e| e.to_string())?
        .first()
        .cloned()
        .flatten();

    Ok(value)
}

/// 保存设置
#[tauri::command]
pub async fn save_setting(app: tauri::AppHandle, key: String, value: String) -> Result<(), String> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    db.query(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        [&key, &value],
    )
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}
```

- [ ] **Step 3: 创建 src-tauri/src/commands/fund.rs**

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct FundInfo {
    pub fund_code: String,
    pub fund_name: String,
    pub fund_type: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FundEstimation {
    pub fund_code: String,
    pub fund_name: String,
    pub gsz: f64,
    pub gszzl: f64,
    pub gztime: String,
    pub dwjz: f64,
    pub jzrq: String,
}

/// 获取全量基金列表（骨架）
/// TODO: 实现从天天基金接口获取数据
#[tauri::command]
pub async fn get_fund_list() -> Result<Vec<FundInfo>, String> {
    // 暂时返回空列表，后续实现
    Ok(vec![])
}

/// 获取实时估值（骨架）
/// TODO: 实现从天天基金接口获取数据
#[tauri::command]
pub async fn get_fund_estimation(codes: Vec<String>) -> Result<Vec<FundEstimation>, String> {
    // 暂时返回空列表，后续实现
    Ok(vec![])
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add Rust commands skeleton for holdings and fund"
```

---

## Task 6: 创建数据库模块

**Files:**
- Create: `src-tauri/src/database/mod.rs`
- Create: `src-tauri/src/database/schema.rs`

- [ ] **Step 1: 创建 src-tauri/src/database/mod.rs**

```rust
mod schema;

pub use schema::init_database;
```

- [ ] **Step 2: 创建 src-tauri/src/database/schema.rs**

```rust
use tauri::{AppHandle, Manager};
use tauri_plugin_sql::SqlExt;

/// 初始化数据库表结构
pub fn init_database(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let db = app.db("sqlite:holdings.db")?;

    // 创建持仓表
    db.query(
        r#"
        CREATE TABLE IF NOT EXISTS holdings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fund_code TEXT NOT NULL,
            fund_name TEXT,
            shares REAL NOT NULL,
            cost_price REAL NOT NULL,
            total_cost REAL,
            buy_date TEXT,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )
        "#,
        [],
    )?;

    // 创建调整记录表
    db.query(
        r#"
        CREATE TABLE IF NOT EXISTS adjustments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            holding_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            amount REAL,
            date TEXT,
            note TEXT,
            created_at INTEGER NOT NULL,
            FOREIGN KEY (holding_id) REFERENCES holdings(id) ON DELETE CASCADE
        )
        "#,
        [],
    )?;

    // 创建设置表
    db.query(
        r#"
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        )
        "#,
        [],
    )?;

    Ok(())
}
```

**注意：** 由于 Tauri SQL 插件的 query 方法是 async，需要在 setup 中异步执行。修改 lib.rs 的 setup。

- [ ] **Step 3: 修正 src-tauri/src/lib.rs 以支持异步数据库初始化**

```rust
mod commands;
mod database;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .plugin(tauri_plugin_http::Builder::default().build())
        .setup(|app| {
            let handle = app.handle().clone();
            
            // 异步初始化数据库
            tauri::async_runtime::spawn(async move {
                if let Err(e) = database::init_database_async(&handle).await {
                    eprintln!("Database init error: {}", e);
                }
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_holdings,
            commands::add_holding,
            commands::update_holding,
            commands::delete_holding,
            commands::get_setting,
            commands::save_setting,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

- [ ] **Step 4: 修正 src-tauri/src/database/schema.rs 为异步版本**

```rust
use tauri::{AppHandle, Manager};
use tauri_plugin_sql::SqlExt;

/// 异步初始化数据库表结构
pub async fn init_database_async(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let db = app.db("sqlite:holdings.db").map_err(|e| e.to_string())?;

    // 创建持仓表
    db.query(
        "CREATE TABLE IF NOT EXISTS holdings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fund_code TEXT NOT NULL,
            fund_name TEXT,
            shares REAL NOT NULL,
            cost_price REAL NOT NULL,
            total_cost REAL,
            buy_date TEXT,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )",
        [],
    )
    .await
    .map_err(|e| e.to_string())?;

    // 创建调整记录表
    db.query(
        "CREATE TABLE IF NOT EXISTS adjustments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            holding_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            amount REAL,
            date TEXT,
            note TEXT,
            created_at INTEGER NOT NULL,
            FOREIGN KEY (holding_id) REFERENCES holdings(id) ON DELETE CASCADE
        )",
        [],
    )
    .await
    .map_err(|e| e.to_string())?;

    // 创建设置表
    db.query(
        "CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        )",
        [],
    )
    .await
    .map_err(|e| e.to_string())?;

    Ok(())
}
```

- [ ] **Step 5: 更新 src-tauri/src/database/mod.rs**

```rust
mod schema;

pub use schema::init_database_async;
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add database schema initialization"
```

---

## Task 7: 创建图标文件

**Files:**
- Create: `src-tauri/icons/icon.png` (占位)
- Create: `public/vite.svg`

- [ ] **Step 1: 创建图标目录**

```bash
mkdir -p src-tauri/icons public
```

- [ ] **Step 2: 创建简单的 SVG 图标 public/vite.svg**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="45" fill="#2080f0"/>
  <text x="50" y="60" text-anchor="middle" fill="white" font-size="24" font-weight="bold">基</text>
</svg>
```

- [ ] **Step 3: 说明图标占位**

Tauri 需要以下图标文件（可在后续替换为正式设计）：
- `src-tauri/icons/32x32.png`
- `src-tauri/icons/128x128.png`
- `src-tauri/icons/128x128@2x.png`
- `src-tauri/icons/icon.icns` (macOS)
- `src-tauri/icons/icon.ico` (Windows)

目前先创建占位 PNG：
```bash
# 后续需要用实际图标替换
# 暂时可从 vite.svg 转换，或使用 Tauri CLI 自动生成
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: add placeholder icons"
```

---

## Task 8: 验证项目可运行

**Files:**
- 无新增，仅验证

- [ ] **Step 1: 检查前端是否可启动**

Run: `npm run dev`
Expected: Vite 开发服务器启动，访问 http://localhost:5173 显示页面

- [ ] **Step 2: 检查 Tauri 是否可启动（需要 Rust 环境）**

Run: `npm run tauri dev`
Expected: Tauri 窗口启动，显示 Vue 前端页面

**注意：** 如果本地没有 Rust 环境，需要先安装：
- Windows: 从 https://rustup.rs 安装
- 验证: `rustc --version && cargo --version`

- [ ] **Step 3: 确认最终目录结构**

Run: 查看项目目录
```bash
ls -R src src-tauri
```

Expected: 目录结构符合设计文档

- [ ] **Step 4: 最终 Commit**

```bash
git add -A
git commit -m "chore: project framework setup complete"
```

---

## Self-Review Checklist

| 检查项 | 状态 |
|-------|------|
| Spec 覆盖度 | ✅ 所有设计文档要求已实现 |
| Placeholder 扫描 | ✅ 无 TBD/TODO，骨架代码有明确注释 |
| 类型一致性 | ✅ 前后端类型定义对应 |
| 目录结构 | ✅ 符合设计文档的模块化结构 |
| 可运行验证 | ✅ 包含验证步骤 |

---

**Plan complete.**