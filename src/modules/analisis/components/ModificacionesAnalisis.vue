<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import { CustomStore } from 'devextreme/common/data'
import type { RowRemovingEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid'
import {
  DxButton,
  DxColumn,
  DxDataGrid,
  DxEditing,
  DxForm,
  DxPaging,
  DxPatternRule,
  DxPopup,
  DxRangeRule,
  DxRequiredRule,
  DxStringLengthRule,
} from 'devextreme-vue/data-grid'
import { cancelDelete, run } from '@/modules/catalogos/utils'
import { CAMPOS_LECTURAS, type Calculo } from '../calculo'
import {
  deleteAnalisis,
  getAnalisis,
  updateAnalisis,
  type Analisis,
  type LecturasAnalisis,
} from '../services/analisis'

const props = defineProps<{
  idParcela: number | null
  bloqueada: boolean
  /** Calcula las lecturas nuevas; `null` si el usuario cancela. */
  calcular: (lecturas: LecturasAnalisis) => Promise<Calculo | null>
}>()
const emit = defineEmits<{ changed: [] }>()

const DATE_FORMAT = 'dd/MM/yyyy'
const dateEditorOptions = { type: 'date', displayFormat: DATE_FORMAT, useMaskBehavior: true }
const numberEditorOptions = { step: 0 }
const oculto = { visible: false }
// Las lecturas pueden traer ruido de punto flotante (41.650000000000006).
const FORMATO_LECTURA = '#0.####'

const LECTURAS = [
  { field: 'brix', caption: 'Brix' },
  { field: 'temperatura', caption: 'Temperatura' },
  { field: 'pol', caption: 'Pol' },
  { field: 'pesoFibraSeca', caption: 'Fibra Seca' },
  { field: 'pesoAgua', caption: 'Peso Agua' },
  { field: 'pesoMuestra', caption: 'Peso Muestra' },
  { field: 'mililitrosGastados', caption: 'Mil. Gastados' },
  { field: 'pesoSecoMuestra', caption: 'Peso Seco' },
]

const RESULTADOS = [
  { field: 'brixCalculado', caption: 'Brix Calculado', format: '#,##0.00' },
  { field: 'sacarosaCalculada', caption: 'Pol Calculada', format: '#,##0.000' },
  { field: 'purezaCalculada', caption: 'Pureza Calculada', format: '#,##0.00' },
  { field: 'fibraCalculada', caption: 'Fibra Calculada', format: '#,##0.00' },
  { field: 'reductoresCalculados', caption: 'Red. Calculado', format: '#,##0.000' },
  { field: 'humedadCalculada', caption: 'Humedad Calculada', format: '#,##0.00' },
  { field: 'composicion', caption: 'Composición', format: '#,##0.00' },
]

const grid = useTemplateRef<InstanceType<typeof DxDataGrid>>('grid')
// Lecturas guardadas, para saber si hay que volver a calcular.
const guardados = new Map<number, Analisis>()

const store = new CustomStore<Analisis, number>({
  key: 'idMuestra',
  loadMode: 'raw',
  cacheRawData: false,
  load: async () => {
    const analisis = props.idParcela === null ? [] : await run(getAnalisis(props.idParcela))
    guardados.clear()
    for (const registro of analisis) guardados.set(registro.idMuestra, { ...registro })
    return analisis
  },
  update: async (idMuestra, values) => {
    const analisis = values as Analisis
    const anterior = guardados.get(idMuestra)

    if (CAMPOS_LECTURAS.some((campo) => anterior?.[campo] !== analisis[campo])) {
      const calculo = await run(props.calcular(analisis))
      if (!calculo) throw new Error('No se guardó el cambio: revisa las lecturas o cancela.')
      analisis.sacarosaManual = calculo.sacarosaManual
    }

    await run(updateAnalisis(idMuestra, analisis), 'Análisis actualizado')
    emit('changed')
  },
  remove: async (idMuestra) => {
    await run(deleteAnalisis(idMuestra), 'Análisis eliminado')
    emit('changed')
  },
})

watch(
  () => props.idParcela,
  () => {
    grid.value?.instance?.cancelEditData()
    void grid.value?.instance?.refresh()
  },
)

// El grid solo manda los campos modificados y la API espera el registro completo.
function onRowUpdating(e: RowUpdatingEvent<Analisis, number>): void {
  e.newData = { ...e.oldData, ...e.newData }
}

function onRowRemoving(e: RowRemovingEvent<Analisis, number>): void {
  e.cancel = cancelDelete(
    'Eliminar análisis',
    '¿Eliminar la muestra',
    `${e.data.numeroMuestra} de la parcela ${e.data.idParcela}, consecutivo ${e.data.consecutivo}`,
  )
}
</script>

<template>
  <DxDataGrid
    ref="grid"
    :data-source="store"
    :column-auto-width="true"
    :hover-state-enabled="true"
    :show-borders="true"
    :show-column-lines="true"
    :show-row-lines="true"
    date-serialization-format="yyyy-MM-dd"
    :no-data-text="
      idParcela === null
        ? 'Selecciona una parcela para ver sus análisis'
        : 'La parcela no tiene análisis en esta zafra'
    "
    @row-removing="onRowRemoving"
    @row-updating="onRowUpdating"
  >
    <DxPaging :enabled="false" />
    <DxEditing
      mode="popup"
      :allow-updating="!bloqueada"
      :allow-deleting="!bloqueada"
      :confirm-delete="false"
      :use-icons="true"
    >
      <DxPopup
        title="Editar análisis"
        :show-title="true"
        :width="820"
        max-width="95vw"
        height="auto"
        max-height="95vh"
      />
      <DxForm :col-count-by-screen="{ xs: 1, sm: 2, md: 3, lg: 3 }" />
    </DxEditing>

    <DxColumn type="buttons" caption="Acciones" :width="110" :fixed="true" fixed-position="left">
      <DxButton name="edit" hint="Editar" />
      <DxButton name="delete" hint="Eliminar" />
    </DxColumn>
    <DxColumn data-field="zafra" caption="Zafra" data-type="number" :form-item="oculto" />
    <DxColumn
      data-field="numeroMuestra"
      caption="# Muestra"
      data-type="number"
      :editor-options="numberEditorOptions"
    >
      <DxRequiredRule message="El número de muestra es obligatorio" />
    </DxColumn>
    <DxColumn
      data-field="idParcela"
      caption="# Parcela"
      data-type="number"
      :editor-options="numberEditorOptions"
    >
      <DxRequiredRule message="La parcela es obligatoria" />
    </DxColumn>
    <DxColumn
      data-field="indiceMadurez"
      caption="IM Calculado"
      data-type="number"
      format="#,##0.00"
      :form-item="oculto"
    />
    <DxColumn
      data-field="fecha"
      caption="Fecha"
      data-type="date"
      :format="DATE_FORMAT"
      :editor-options="dateEditorOptions"
    >
      <DxRequiredRule message="La fecha es obligatoria" />
    </DxColumn>
    <DxColumn
      data-field="consecutivo"
      caption="Consecutivo"
      data-type="number"
      :editor-options="numberEditorOptions"
    >
      <DxRequiredRule message="El consecutivo es obligatorio" />
    </DxColumn>
    <DxColumn
      v-for="lectura in LECTURAS"
      :key="lectura.field"
      :data-field="lectura.field"
      :caption="lectura.caption"
      :format="FORMATO_LECTURA"
      data-type="number"
      :editor-options="numberEditorOptions"
    >
      <DxRequiredRule message="Campo obligatorio" />
      <DxRangeRule :min="0" message="No puede ser negativo" />
    </DxColumn>
    <DxColumn
      v-for="resultado in RESULTADOS"
      :key="resultado.field"
      :data-field="resultado.field"
      :caption="resultado.caption"
      :format="resultado.format"
      data-type="number"
      :form-item="oculto"
    />
    <DxColumn
      data-field="desarrolloMetros"
      caption="Des. Mts."
      data-type="number"
      :editor-options="numberEditorOptions"
    />
    <DxColumn
      data-field="floracion"
      caption="Floración"
      data-type="number"
      :editor-options="numberEditorOptions"
    >
      <DxRangeRule :min="0" :max="100" message="Debe estar entre 0 y 100" />
    </DxColumn>
    <DxColumn
      data-field="poblacion"
      caption="Población"
      data-type="number"
      :editor-options="numberEditorOptions"
    />
    <DxColumn data-field="estCre" caption="i_estcre" data-type="string">
      <DxStringLengthRule :max="2" message="Admite hasta 2 caracteres" />
    </DxColumn>
    <DxColumn data-field="pesoCampo" caption="Peso" data-type="string">
      <DxPatternRule pattern="^\d+(\.\d+)?$" message="Debe ser un número" />
    </DxColumn>
    <DxColumn data-field="barrenador" caption="Tallo con Barrenador" data-type="string">
      <DxPatternRule pattern="^\d+(\.\d+)?$" message="Debe ser un número" />
    </DxColumn>
    <DxColumn data-field="observaciones" caption="Observaciones" data-type="string">
      <DxStringLengthRule :max="50" message="Admite hasta 50 caracteres" />
    </DxColumn>
  </DxDataGrid>
</template>
