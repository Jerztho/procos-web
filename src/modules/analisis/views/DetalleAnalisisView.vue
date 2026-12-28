<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import { CustomStore } from 'devextreme/common/data'
import { DxButton } from 'devextreme-vue/button'
import {
  DxColumn,
  DxDataGrid,
  DxFilterRow,
  DxHeaderFilter,
  DxItem,
  DxPager,
  DxPaging,
  DxToolbar,
} from 'devextreme-vue/data-grid'
import { DxLoadIndicator } from 'devextreme-vue/load-indicator'
import { DxSelectBox } from 'devextreme-vue/select-box'
import { getErrorMessage } from '@/api/errors'
import { run } from '@/modules/catalogos/utils'
import { descargarExcel } from '@/utils/excel'
import { showToast } from '@/utils/notify'
import { FORMATO_LECTURA, LECTURAS, RESULTADOS } from '../columnas'
import {
  getConfiguracion,
  getDetalleAnalisis,
  getZafras,
  type AnalisisDetalle,
} from '../services/analisis'

const TODAS = -1
const TERRENO = [
  { field: 'desarrolloMetros', caption: 'Des. Mts.' },
  { field: 'floracion', caption: 'Floración' },
  { field: 'poblacion', caption: 'Población' },
]

const grid = useTemplateRef<InstanceType<typeof DxDataGrid>>('grid')
const zafras = shallowRef<{ id: number; texto: string }[]>([])
const zafra = ref<number | null>(null)
const registros = ref(0)
const exportando = ref(false)
const loadError = ref('')

const store = computed(() => {
  const elegida = zafra.value
  if (elegida === null) return undefined

  return new CustomStore<AnalisisDetalle, number>({
    key: 'idMuestra',
    loadMode: 'raw',
    load: () => run(getDetalleAnalisis(elegida === TODAS ? null : elegida)),
  })
})

async function load(): Promise<void> {
  loadError.value = ''
  try {
    const [{ idZafra }, conAnalisis] = await Promise.all([getConfiguracion(), getZafras()])
    // La zafra actual se puede elegir aunque todavía no tenga análisis.
    const opciones = [...new Set([idZafra, ...conAnalisis])].sort((a, b) => b - a)
    zafras.value = [
      { id: TODAS, texto: 'Todas' },
      ...opciones.map((id) => ({ id, texto: String(id) })),
    ]
    zafra.value = idZafra
  } catch (error) {
    loadError.value = getErrorMessage(error)
  }
}

function onContentReady(): void {
  registros.value = grid.value?.instance?.totalCount() ?? 0
}

async function onExportar(): Promise<void> {
  const instance = grid.value?.instance
  if (!instance || exportando.value) return

  exportando.value = true
  try {
    const sufijo = zafra.value === TODAS ? 'todas' : `zafra ${zafra.value}`
    await descargarExcel(instance, `Detalle análisis ${sufijo}`)
  } catch {
    showToast('No se pudo generar el archivo de Excel', 'error')
  } finally {
    exportando.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="detalle">
    <div v-if="loadError" class="detalle__estado" role="alert">
      <p>{{ loadError }}</p>
      <DxButton text="Reintentar" icon="refresh" styling-mode="outlined" @click="load" />
    </div>

    <div v-else-if="zafra === null" class="detalle__estado">
      <DxLoadIndicator />
    </div>

    <DxDataGrid
      v-else
      ref="grid"
      :data-source="store"
      :column-auto-width="true"
      :allow-column-resizing="true"
      column-resizing-mode="widget"
      :focused-row-enabled="true"
      :hover-state-enabled="true"
      :show-borders="true"
      :show-column-lines="true"
      :show-row-lines="true"
      height="100%"
      no-data-text="No hay análisis en esta zafra"
      @content-ready="onContentReady"
    >
      <DxFilterRow :visible="true" />
      <DxHeaderFilter :visible="true" />
      <DxPaging :page-size="50" />
      <DxPager
        :visible="true"
        :show-info="true"
        :show-navigation-buttons="true"
        :show-page-size-selector="true"
        :allowed-page-sizes="[50, 100, 200]"
      />

      <DxColumn data-field="idMuestra" caption="Id Muestra" data-type="number" />
      <DxColumn data-field="numeroMuestra" caption="# Muestra" data-type="number" />
      <DxColumn data-field="idParcela" caption="# Parcela" data-type="number" />
      <DxColumn data-field="fecha" caption="Fecha" data-type="date" format="dd/MM/yyyy" />
      <DxColumn data-field="consecutivo" caption="Consecutivo" data-type="number" />
      <DxColumn
        v-for="lectura in LECTURAS"
        :key="lectura.field"
        :data-field="lectura.field"
        :caption="lectura.caption"
        :format="FORMATO_LECTURA"
        data-type="number"
      />
      <DxColumn
        v-for="resultado in RESULTADOS"
        :key="resultado.field"
        :data-field="resultado.field"
        :caption="resultado.caption"
        :format="resultado.format"
        data-type="number"
      />
      <DxColumn
        data-field="indiceMadurez"
        caption="IM Calculado"
        data-type="number"
        format="#,##0.00"
      />
      <DxColumn
        v-for="dato in TERRENO"
        :key="dato.field"
        :data-field="dato.field"
        :caption="dato.caption"
        data-type="number"
      />
      <DxColumn data-field="barrenador" caption="Tallo con Barrenador" data-type="string" />
      <DxColumn data-field="estCre" caption="i_estcre" data-type="string" />
      <DxColumn data-field="pesoCampo" caption="Peso" data-type="string" />
      <DxColumn data-field="zafra" caption="Zafra" data-type="number" />
      <DxColumn data-field="observaciones" caption="Observaciones" data-type="string" />

      <DxToolbar>
        <DxItem location="before" template="zafra" />
        <DxItem location="after" template="exportar" />
      </DxToolbar>

      <template #zafra>
        <div class="detalle__zafra">
          <span>Zafra</span>
          <DxSelectBox
            v-model:value="zafra"
            :items="zafras"
            value-expr="id"
            display-expr="texto"
            :input-attr="{ 'aria-label': 'Zafra' }"
            :width="130"
            :disabled="exportando"
          />
        </div>
      </template>
      <template #exportar>
        <DxButton
          class="detalle__exportar"
          :text="exportando ? 'Exportando…' : 'Exportar'"
          icon="exportxlsx"
          :disabled="exportando || registros === 0"
          @click="onExportar"
        />
      </template>
    </DxDataGrid>
  </section>
</template>

<style scoped>
.detalle {
  height: 100%;
  padding: 1rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
}

.detalle__estado {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.75rem;
  min-height: 16rem;
  color: var(--procos-slate-600);
}

.detalle__zafra {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

/* Mismo verde que el botón "Nuevo" de los catálogos */
.detalle :deep(.detalle__exportar.dx-button) {
  border-radius: 9999px;
  background-color: var(--procos-cana-100);
  color: var(--dx-color-primary);
}

.detalle :deep(.detalle__exportar.dx-button .dx-icon) {
  color: inherit;
}

.detalle :deep(.detalle__exportar.dx-button:is(.dx-state-hover, .dx-state-focused)) {
  background-color: var(--procos-cana-200);
}
</style>
