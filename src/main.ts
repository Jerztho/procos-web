import { licenseKey } from './devextreme-license'
import config from 'devextreme/core/config'

config({
  licenseKey,
})

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { locale, loadMessages } from 'devextreme/localization'
import esMessages from 'devextreme/localization/messages/es.json'

loadMessages(esMessages)
locale('es-MX')

import App from './App.vue'
import router from './router'
import '@fontsource-variable/inter'
import './styles/themes/dx.material.procos.css'
import './styles/procos-tokens.css'
import './styles/procos-icons.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.mount('#app')
