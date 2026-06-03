// main.js - Application entry point
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './assets/styles/main.scss'

// Initialize Vue app with Pinia store
const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.mount('#app')
