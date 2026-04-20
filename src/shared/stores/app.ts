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