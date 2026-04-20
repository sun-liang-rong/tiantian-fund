import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './views/index.vue'
import { initDatabase } from '@/shared/api/database'

async function bootstrap() {
  await initDatabase()

  const app = createApp(App)

  app.use(createPinia())

  app.mount('#app')
}

bootstrap().catch((e) => {
  console.error('Failed to initialize floating ball:', e)
})