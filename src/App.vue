<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-layout>
        <n-layout-header bordered style="padding: 12px 16px; display: flex; align-items: center; justify-content: space-between">
          <n-space align="center">
            <span style="font-weight: bold; font-size: 16px">天天基金监控</span>
          </n-space>
          <n-menu mode="horizontal" :options="menuOptions" :value="currentKey" @update:value="handleMenuChange" />
          <n-space align="center">
            <n-button size="small" @click="minimizeToBall">
              悬浮球
            </n-button>
          </n-space>
        </n-layout-header>
        <n-layout-content style="padding: 0">
          <router-view />
        </n-layout-content>
      </n-layout>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed, h, onMounted } from 'vue'
import { NConfigProvider, NMessageProvider, NLayout, NLayoutHeader, NLayoutContent, NMenu, NSpace, NButton } from 'naive-ui'
import { useRouter, useRoute } from 'vue-router'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { WebviewWindow } from '@tauri-apps/api/webviewWindow'
import { useRealtimeStore } from '@/modules/realtime/stores'
import { useSettingsStore } from '@/modules/settings/stores'
import { useHoldingStore } from '@/modules/holdings/stores'
import type { MenuOption } from 'naive-ui'

const router = useRouter()
const route = useRoute()

const realtimeStore = useRealtimeStore()
const settingsStore = useSettingsStore()
const holdingStore = useHoldingStore()

const themeOverrides = {
  common: {
    primaryColor: '#2080f0',
    primaryColorHover: '#4098fc'
  }
}

const currentKey = computed(() => route.path)

const menuOptions: MenuOption[] = [
  {
    label: () => h('span', '概览'),
    key: '/'
  },
  {
    label: () => h('span', '持仓'),
    key: '/holdings'
  },
  {
    label: () => h('span', '设置'),
    key: '/settings'
  }
]

function handleMenuChange(key: string) {
  router.push(key)
}

async function minimizeToBall() {
  try {
    const ballWindow = await WebviewWindow.getByLabel('floating-ball')
    if (ballWindow) {
      await ballWindow.show()
    }

    const mainWindow = getCurrentWindow()
    await mainWindow.hide()
  } catch (e) {
    console.error('Failed to minimize to ball:', e)
  }
}

onMounted(async () => {
  await holdingStore.loadHoldings()
  await settingsStore.loadSettings()

  realtimeStore.updateMarketState()
  realtimeStore.startAutoRefresh()

  const mainWindow = getCurrentWindow()

  mainWindow.onCloseRequested(async (event) => {
    event.preventDefault()

    try {
      const ballWindow = await WebviewWindow.getByLabel('floating-ball')
      if (ballWindow) {
        await ballWindow.show()
      }
      await mainWindow.hide()
    } catch (e) {
      console.error('Failed to hide on close:', e)
    }
  })
})
</script>

<style>
#app {
  width: 100%;
  height: 100vh;
}
</style>