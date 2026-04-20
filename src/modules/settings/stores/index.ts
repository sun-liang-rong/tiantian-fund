import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { fetchSetting, saveSetting } from '@/shared/api/holdings'
import type { AppSettings } from '@/shared/types'

const SETTINGS_KEY = 'app_settings'

const defaultSettings: AppSettings = {
  refreshRate: 10,
  colorMode: 'cn',
  defaultDisplay: 'profit',
  floatingBallOpacity: 85,
  floatingBallHideOnEdge: true,
  floatingBallClickThrough: false
}

export const useSettingsStore = defineStore('settings', () => {
  const refreshRate = ref(defaultSettings.refreshRate)
  const colorMode = ref(defaultSettings.colorMode)
  const defaultDisplay = ref(defaultSettings.defaultDisplay)
  const floatingBallOpacity = ref(defaultSettings.floatingBallOpacity)
  const floatingBallHideOnEdge = ref(defaultSettings.floatingBallHideOnEdge)
  const floatingBallClickThrough = ref(defaultSettings.floatingBallClickThrough)
  const loaded = ref(false)

  async function loadSettings() {
    try {
      const saved = await fetchSetting(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AppSettings>
        if (parsed.refreshRate !== undefined) refreshRate.value = parsed.refreshRate
        if (parsed.colorMode !== undefined) colorMode.value = parsed.colorMode
        if (parsed.defaultDisplay !== undefined) defaultDisplay.value = parsed.defaultDisplay
        if (parsed.floatingBallOpacity !== undefined) floatingBallOpacity.value = parsed.floatingBallOpacity
        if (parsed.floatingBallHideOnEdge !== undefined) floatingBallHideOnEdge.value = parsed.floatingBallHideOnEdge
        if (parsed.floatingBallClickThrough !== undefined) floatingBallClickThrough.value = parsed.floatingBallClickThrough
      }
      loaded.value = true
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
  }

  async function saveSettings() {
    const data: AppSettings = {
      refreshRate: refreshRate.value,
      colorMode: colorMode.value,
      defaultDisplay: defaultDisplay.value,
      floatingBallOpacity: floatingBallOpacity.value,
      floatingBallHideOnEdge: floatingBallHideOnEdge.value,
      floatingBallClickThrough: floatingBallClickThrough.value
    }
    await saveSetting(SETTINGS_KEY, JSON.stringify(data))
  }

  function setRefreshRate(rate: number) {
    refreshRate.value = rate
    saveSettings()
  }

  function setColorMode(mode: 'cn' | 'us') {
    colorMode.value = mode
    saveSettings()
  }

  function setDefaultDisplay(display: 'sh' | 'sz' | 'cy' | 'profit') {
    defaultDisplay.value = display
    saveSettings()
  }

  function setFloatingBallOpacity(opacity: number) {
    floatingBallOpacity.value = opacity
    saveSettings()
  }

  function setFloatingBallHideOnEdge(hide: boolean) {
    floatingBallHideOnEdge.value = hide
    saveSettings()
  }

  function setFloatingBallClickThrough(clickThrough: boolean) {
    floatingBallClickThrough.value = clickThrough
    saveSettings()
  }

  watch(
    [refreshRate, colorMode, defaultDisplay, floatingBallOpacity, floatingBallHideOnEdge, floatingBallClickThrough],
    () => {
      if (loaded.value) {
        saveSettings()
      }
    },
    { deep: true }
  )

  return {
    refreshRate,
    colorMode,
    defaultDisplay,
    floatingBallOpacity,
    floatingBallHideOnEdge,
    floatingBallClickThrough,
    loaded,
    loadSettings,
    setRefreshRate,
    setColorMode,
    setDefaultDisplay,
    setFloatingBallOpacity,
    setFloatingBallHideOnEdge,
    setFloatingBallClickThrough
  }
})