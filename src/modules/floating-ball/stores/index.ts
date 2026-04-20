import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCurrentWebviewWindow, WebviewWindow } from '@tauri-apps/api/webviewWindow'
import { useSettingsStore } from '@/modules/settings/stores'
import { useRealtimeStore } from '@/modules/realtime/stores'
import { useHoldingStore } from '@/modules/holdings/stores'
import { saveSetting, fetchSetting } from '@/shared/api/holdings'

export type InteractionLevel = 'lv1' | 'lv2' | 'lv3'
export type EdgePosition = 'none' | 'left' | 'right' | 'top' | 'bottom'

const POSITION_KEY = 'floating_ball_position'
const EDGE_THRESHOLD = 20
const HIDE_WIDTH = 4

export const useFloatingBallStore = defineStore('floatingBall', () => {
  const level = ref<InteractionLevel>('lv1')
  const position = ref({ x: 100, y: 100 })
  const isDragging = ref(false)
  const isEdgeAttached = ref(false)
  const edgePosition = ref<EdgePosition>('none')
  const isHidden = ref(false)
  const clickThrough = ref(false)
  const ctrlPressed = ref(false)
  const windowVisible = ref(false)

  const settingsStore = useSettingsStore()
  const realtimeStore = useRealtimeStore()
  const holdingStore = useHoldingStore()

  const opacity = computed(() => {
    if (clickThrough.value && !ctrlPressed.value) {
      return 25
    }
    return settingsStore.floatingBallOpacity
  })

  const displayContent = computed(() => {
    if (settingsStore.defaultDisplay === 'profit') {
      return {
        type: 'profit',
        value: realtimeStore.todayProfit,
        formatted: `${realtimeStore.todayProfit >= 0 ? '+' : ''}${realtimeStore.todayProfit.toFixed(2)}`
      }
    }

    const indexMap = {
      sh: realtimeStore.marketIndex.sh,
      sz: realtimeStore.marketIndex.sz,
      cy: realtimeStore.marketIndex.cy
    }

    const key = settingsStore.defaultDisplay as 'sh' | 'sz' | 'cy'
    return {
      type: 'index',
      value: indexMap[key],
      formatted: indexMap[key].toFixed(2)
    }
  })

  const topHoldings = computed(() => {
    const list = [...holdingStore.list]
    return list
      .sort((a, b) => {
        const estA = realtimeStore.getEstimation(a.fundCode)
        const estB = realtimeStore.getEstimation(b.fundCode)
        const profitA = estA ? a.shares * (estA.gsz - estA.dwjz) : 0
        const profitB = estB ? b.shares * (estB.gsz - estB.dwjz) : 0
        return profitB - profitA
      })
      .slice(0, 5)
  })

  async function loadPosition() {
    const saved = await fetchSetting(POSITION_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        position.value = { x: parsed.x ?? 100, y: parsed.y ?? 100 }
      } catch {
        // ignore
      }
    }
  }

  async function savePosition() {
    await saveSetting(POSITION_KEY, JSON.stringify(position.value))
  }

  function setLevel(newLevel: InteractionLevel) {
    level.value = newLevel
  }

  function expandToLv3() {
    setLevel('lv3')
    updateWindowSize(280, 200)
  }

  function collapseToLv1() {
    setLevel('lv1')
    updateWindowSize(60, 60)
  }

  function showTooltip() {
    if (level.value === 'lv1') {
      setLevel('lv2')
    }
  }

  function hideTooltip() {
    if (level.value === 'lv2') {
      setLevel('lv1')
    }
  }

  async function updateWindowSize(width: number, height: number) {
    try {
      const window = getCurrentWebviewWindow()
      await window.setSize({ type: 'Physical', width, height })
    } catch (e) {
      console.error('Failed to update window size:', e)
    }
  }

  async function updateWindowPosition(x: number, y: number) {
    try {
      const window = getCurrentWebviewWindow()
      await window.setPosition({ type: 'Physical', x, y })
      position.value = { x, y }
      await savePosition()
    } catch (e) {
      console.error('Failed to update window position:', e)
    }
  }

  function checkEdgeAttachment(x: number, y: number, screenWidth: number, screenHeight: number) {
    if (!settingsStore.floatingBallHideOnEdge) {
      isEdgeAttached.value = false
      edgePosition.value = 'none'
      return
    }

    if (x < EDGE_THRESHOLD) {
      isEdgeAttached.value = true
      edgePosition.value = 'left'
    } else if (x + 60 > screenWidth - EDGE_THRESHOLD) {
      isEdgeAttached.value = true
      edgePosition.value = 'right'
    } else if (y < EDGE_THRESHOLD) {
      isEdgeAttached.value = true
      edgePosition.value = 'top'
    } else if (y + 60 > screenHeight - EDGE_THRESHOLD) {
      isEdgeAttached.value = true
      edgePosition.value = 'bottom'
    } else {
      isEdgeAttached.value = false
      edgePosition.value = 'none'
    }
  }

  async function hideAtEdge() {
    if (!isEdgeAttached.value) return

    isHidden.value = true

    const { x, y } = position.value
    let newX = x
    let newY = y

    switch (edgePosition.value) {
      case 'left':
        newX = -60 + HIDE_WIDTH
        break
      case 'right':
        newX = await getScreenWidth() - HIDE_WIDTH
        break
      case 'top':
        newY = -60 + HIDE_WIDTH
        break
      case 'bottom':
        newY = await getScreenHeight() - HIDE_WIDTH
        break
    }

    await updateWindowPosition(newX, newY)
  }

  async function showFromEdge() {
    if (!isHidden.value) return

    isHidden.value = false

    const { x, y } = position.value
    let newX = x
    let newY = y

    switch (edgePosition.value) {
      case 'left':
        newX = EDGE_THRESHOLD
        break
      case 'right':
        newX = await getScreenWidth() - 60 - EDGE_THRESHOLD
        break
      case 'top':
        newY = EDGE_THRESHOLD
        break
      case 'bottom':
        newY = await getScreenHeight() - 60 - EDGE_THRESHOLD
        break
    }

    await updateWindowPosition(newX, newY)
  }

  async function getScreenWidth(): Promise<number> {
    return 1920
  }

  async function getScreenHeight(): Promise<number> {
    return 1080
  }

  async function setClickThrough(enabled: boolean) {
    clickThrough.value = enabled
    try {
      const window = getCurrentWebviewWindow()
      await window.setIgnoreCursorEvents(enabled)
    } catch (e) {
      console.error('Failed to set click through:', e)
    }
  }

  function setCtrlPressed(pressed: boolean) {
    ctrlPressed.value = pressed

    if (clickThrough.value && pressed) {
      setClickThrough(false)
    } else if (clickThrough.value && !pressed) {
      setClickThrough(true)
    }
  }

  async function showFloatingBall() {
    try {
      const window = await WebviewWindow.getByLabel('floating-ball')
      if (window) {
        await window.show()
        await window.setFocus()
        windowVisible.value = true
      }
    } catch (e) {
      console.error('Failed to show floating ball:', e)
    }
  }

  async function hideFloatingBall() {
    try {
      const window = await WebviewWindow.getByLabel('floating-ball')
      if (window) {
        await window.hide()
        windowVisible.value = false
      }
    } catch (e) {
      console.error('Failed to hide floating ball:', e)
    }
  }

  async function openMainWindow() {
    try {
      const window = await WebviewWindow.getByLabel('main')
      if (window) {
        await window.show()
        await window.setFocus()
        await window.unminimize()
      }
    } catch (e) {
      console.error('Failed to open main window:', e)
    }
  }

  async function init() {
    await loadPosition()

    if (settingsStore.floatingBallClickThrough) {
      await setClickThrough(true)
    }

    windowVisible.value = true
  }

  return {
    level,
    position,
    isDragging,
    isEdgeAttached,
    edgePosition,
    isHidden,
    clickThrough,
    ctrlPressed,
    windowVisible,
    opacity,
    displayContent,
    topHoldings,
    setLevel,
    expandToLv3,
    collapseToLv1,
    showTooltip,
    hideTooltip,
    updateWindowSize,
    updateWindowPosition,
    checkEdgeAttachment,
    hideAtEdge,
    showFromEdge,
    setClickThrough,
    setCtrlPressed,
    showFloatingBall,
    hideFloatingBall,
    openMainWindow,
    init
  }
})