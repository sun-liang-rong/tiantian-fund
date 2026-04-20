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