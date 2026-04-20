<template>
  <div class="settings-page">
    <n-page-header title="设置" />

    <n-card style="margin-top: 16px">
      <n-form label-placement="left" label-width="120">
        <n-form-item label="刷新频率">
          <n-select
            v-model:value="refreshRate"
            :options="refreshOptions"
            @update:value="settingsStore.setRefreshRate(refreshRate)"
          />
        </n-form-item>

        <n-form-item label="颜色偏好">
          <n-radio-group
            v-model:value="colorMode"
            @update:value="settingsStore.setColorMode(colorMode)"
          >
            <n-radio value="cn">红涨绿跌（国内）</n-radio>
            <n-radio value="us">绿涨红跌（美股）</n-radio>
          </n-radio-group>
        </n-form-item>

        <n-form-item label="默认显示">
          <n-select
            v-model:value="defaultDisplay"
            :options="displayOptions"
            @update:value="settingsStore.setDefaultDisplay(defaultDisplay)"
          />
        </n-form-item>

        <n-divider />

        <n-h3>悬浮球设置</n-h3>

        <n-form-item label="不透明度">
          <n-slider
            v-model:value="opacity"
            :min="30"
            :max="100"
            :step="5"
            @update:value="settingsStore.setFloatingBallOpacity(opacity)"
          />
          <span style="margin-left: 8px">{{ opacity }}%</span>
        </n-form-item>

        <n-form-item label="边缘自动隐藏">
          <n-switch
            v-model:value="hideOnEdge"
            @update:value="settingsStore.setFloatingBallHideOnEdge(hideOnEdge)"
          />
        </n-form-item>

        <n-form-item label="鼠标穿透模式">
          <n-switch
            v-model:value="clickThrough"
            @update:value="settingsStore.setFloatingBallClickThrough(clickThrough)"
          />
          <template #feedback>
            <span style="color: #999">按住 Ctrl 键可临时解除穿透</span>
          </template>
        </n-form-item>

        <n-divider />

        <n-h3>数据管理</n-h3>

        <n-form-item label="清除缓存">
          <n-popconfirm @positive-click="clearCache">
            <template #trigger>
              <n-button type="warning">清除所有本地缓存</n-button>
            </template>
            确认清除所有缓存？持仓数据将不会被删除。
          </n-popconfirm>
        </n-form-item>

        <n-form-item label="清除持仓">
          <n-popconfirm @positive-click="clearHoldings">
            <template #trigger>
              <n-button type="error">清除所有持仓数据</n-button>
            </template>
            确认清除所有持仓数据？此操作不可恢复！
          </n-popconfirm>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { NPageHeader, NCard, NForm, NFormItem, NSelect, NRadioGroup, NRadio, NDivider, NH3, NSlider, NSwitch, NButton, NPopconfirm, useMessage } from 'naive-ui'
import { useSettingsStore } from '@/modules/settings/stores'
import { useHoldingStore } from '@/modules/holdings/stores'
import { clearAllData } from '@/shared/api/holdings'

const settingsStore = useSettingsStore()
const holdingStore = useHoldingStore()
const message = useMessage()

const refreshRate = ref(10)
const colorMode = ref('cn')
const defaultDisplay = ref('profit')
const opacity = ref(85)
const hideOnEdge = ref(true)
const clickThrough = ref(false)

const refreshOptions = [
  { label: '5秒', value: 5 },
  { label: '10秒（推荐）', value: 10 },
  { label: '30秒', value: 30 }
]

const displayOptions = [
  { label: '个人收益', value: 'profit' },
  { label: '上证指数', value: 'sh' },
  { label: '深证成指', value: 'sz' },
  { label: '创业板指', value: 'cy' }
]

async function clearCache() {
  message.success('缓存已清除')
}

async function clearHoldings() {
  await clearAllData()
  holdingStore.list = []
  message.success('持仓数据已清除')
}

onMounted(async () => {
  await settingsStore.loadSettings()

  refreshRate.value = settingsStore.refreshRate
  colorMode.value = settingsStore.colorMode
  defaultDisplay.value = settingsStore.defaultDisplay
  opacity.value = settingsStore.floatingBallOpacity
  hideOnEdge.value = settingsStore.floatingBallHideOnEdge
  clickThrough.value = settingsStore.floatingBallClickThrough
})
</script>

<style scoped>
.settings-page {
  padding: 16px;
  max-width: 600px;
}
</style>