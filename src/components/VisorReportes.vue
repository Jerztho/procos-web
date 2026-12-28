<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { fetchSetup } from '@devexpress/analytics-core/analytics-utils'
import { DxReportViewer } from 'devexpress-reporting/dx-webdocumentviewer'
import '@devexpress/analytics-core/dist/css/dx-analytics.common.css'
import '@devexpress/analytics-core/dist/css/dx-analytics.material.teal.light.css'
import 'devexpress-reporting/dist/css/dx-webdocumentviewer.css'
import { getAccessToken } from '@/api/http'
import { TEXTOS_VISOR } from './visorTextos'

/** `reporte` es el nombre del reporte en la API y sus filtros. Para cambiarlo, móntalo de nuevo con otra `key`. */
const props = defineProps<{ reporte: string }>()

const contenedor = useTemplateRef<HTMLDivElement>('contenedor')
let visor: DxReportViewer | undefined

// El visor no usa axios: aquí se le agrega el token a cada petición, incluidas exportar e imprimir.
fetchSetup.fetchSettings = {
  beforeSend: async (peticion: RequestInit) => {
    const token = await getAccessToken()
    peticion.headers = { ...(peticion.headers as object), Authorization: `Bearer ${token}` }
  },
}

onMounted(() => {
  visor = new DxReportViewer(contenedor.value!, {
    reportUrl: props.reporte,
    requestOptions: {
      host: `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/`,
      invokeAction: 'reportes/visor',
      getLocalizationAction: 'reportes/visor/textos',
    },
    callbacks: {
      CustomizeLocalization: (_, args) => args?.LoadMessages(TEXTOS_VISOR),
    },
  })
  visor.render()
})

onBeforeUnmount(() => visor?.dispose())
</script>

<template>
  <div ref="contenedor" class="visor"></div>
</template>

<style scoped>
.visor {
  position: relative;
  width: 100%;
  height: 100%;
}
</style>
