import { createApp } from 'vue'
import { createPinia } from 'pinia'
import naive from 'naive-ui'
import App from './App.vue'
import router from './router'
import { initDatabase } from './shared/api/database'
import './styles/global.css'

async function bootstrap() {
  await initDatabase()

  const app = createApp(App)

  app.use(createPinia())
  app.use(router)
  app.use(naive)

  app.mount('#app')
}

bootstrap().catch((e) => {
  console.error('Failed to initialize app:', e)
})