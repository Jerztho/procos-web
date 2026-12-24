<script setup lang="ts">
import { CustomStore } from 'devextreme/common/data'
import type {
  EditorPreparingEvent,
  RowRemovingEvent,
  RowUpdatingEvent,
} from 'devextreme/ui/data_grid'
import {
  DxButton,
  DxColumn,
  DxCustomRule,
  DxDataGrid,
  DxEditing,
  DxFilterRow,
  DxForm,
  DxHeaderFilter,
  DxItem,
  DxPaging,
  DxPopup,
  DxRangeRule,
  DxRequiredRule,
  DxScrolling,
  DxSummary,
  DxToolbar,
  DxTotalItem,
} from 'devextreme-vue/data-grid'
import { showToast } from '@/utils/notify'
import {
  deleteCalendario,
  getCalendario,
  insertCalendario,
  updateCalendario,
  type Calendario,
  type CalendarioKey,
} from '../services/calendario'
import { cancelDelete, run } from '../utils'

const DATE_FORMAT = 'dd/MM/yyyy'
const DATE_VALUE_FORMAT = 'yyyy-MM-dd'
const dateEditorOptions = {
  type: 'date',
  displayFormat: DATE_FORMAT,
  useMaskBehavior: true,
  openOnFieldClick: true,
  min: '2000-01-01',
  max: '2099-12-31',
}

const store = new CustomStore<Calendario, CalendarioKey>({
  key: ['idZafra', 'consecutivo'],
  loadMode: 'raw',
  cacheRawData: false,
  load: () => run(getCalendario()),
  insert: async (values) => {
    const calendario = await run(insertCalendario(values))
    showToast(`Registro agregado con el consecutivo ${calendario.consecutivo}`)
    return calendario
  },
  update: (key, values) =>
    run(updateCalendario(key, values as Calendario), 'Calendario actualizado'),
  remove: (key) => run(deleteCalendario(key), 'Registro eliminado'),
})

// El grid solo manda los campos modificados y la API espera el registro completo.
function onRowUpdating(e: RowUpdatingEvent<Calendario, CalendarioKey>): void {
  e.newData = { ...e.oldData, ...e.newData }
}

function onEditorPreparing(e: EditorPreparingEvent<Calendario, CalendarioKey>): void {
  if (e.parentType !== 'dataRow') return
  if (e.dataField !== 'idZafra' && e.dataField !== 'consecutivo') return

  e.editorOptions.disabled = true
  if (e.row?.isNewRow) {
    e.editorOptions.placeholder =
      e.dataField === 'idZafra' ? 'Zafra actual' : 'Se asigna al guardar'
  }
}

// Las fechas llegan como Date o como texto ISO, según si ya se editaron.
function isValidRange({ data }: { data?: Partial<Calendario> }): boolean {
  if (!data?.fechaInicial || !data.fechaFinal) return true
  return toDay(data.fechaFinal) >= toDay(data.fechaInicial)
}

function toDay(value: string | Date): number {
  const date = typeof value === 'string' ? new Date(`${value.slice(0, 10)}T00:00:00`) : value
  return new Date(date).setHours(0, 0, 0, 0)
}

function onRowRemoving(e: RowRemovingEvent<Calendario, CalendarioKey>): void {
  e.cancel = cancelDelete(
    'Eliminar registro del calendario',
    '¿Eliminar del calendario el consecutivo',
    `${e.data.consecutivo} de la zafra ${e.data.idZafra}`,
  )
}
</script>

<template>
  <section class="catalogo">
    <DxDataGrid
      :data-source="store"
      :column-auto-width="true"
      :date-serialization-format="DATE_VALUE_FORMAT"
      :focused-row-enabled="true"
      :hover-state-enabled="true"
      :show-borders="true"
      :show-column-lines="true"
      :show-row-lines="true"
      height="100%"
      @editor-preparing="onEditorPreparing"
      @row-removing="onRowRemoving"
      @row-updating="onRowUpdating"
    >
      <DxFilterRow :visible="true" />
      <DxHeaderFilter :visible="true" />
      <DxPaging :enabled="false" />
      <DxScrolling mode="virtual" />

      <DxEditing
        mode="popup"
        :allow-adding="true"
        :allow-updating="true"
        :allow-deleting="true"
        :confirm-delete="false"
        :use-icons="true"
      >
        <DxPopup
          title="Calendario"
          :show-title="true"
          :width="480"
          max-width="95vw"
          height="auto"
        />
        <DxForm :col-count="1" />
      </DxEditing>

      <DxColumn data-field="idZafra" caption="Id Zafra" data-type="number" />
      <DxColumn data-field="consecutivo" caption="Consecutivo" data-type="number" />
      <DxColumn
        data-field="fechaInicial"
        caption="Fecha Inicial"
        data-type="date"
        :format="DATE_FORMAT"
        :editor-options="dateEditorOptions"
      >
        <DxRequiredRule message="La fecha inicial es obligatoria" />
      </DxColumn>
      <DxColumn
        data-field="fechaFinal"
        caption="Fecha Final"
        data-type="date"
        :format="DATE_FORMAT"
        :editor-options="dateEditorOptions"
      >
        <DxRequiredRule message="La fecha final es obligatoria" />
        <DxCustomRule
          :reevaluate="true"
          :validation-callback="isValidRange"
          message="La fecha final no puede ser anterior a la inicial"
        />
      </DxColumn>
      <DxColumn
        data-field="toneladasProgramadas"
        caption="Toneladas Programadas"
        data-type="number"
        format="#,##0.###"
      >
        <DxRequiredRule message="Las toneladas programadas son obligatorias" />
        <DxRangeRule :min="0" message="Las toneladas programadas no pueden ser negativas" />
      </DxColumn>
      <DxColumn type="buttons" caption="Acciones" :width="110">
        <DxButton name="edit" hint="Editar" />
        <DxButton name="delete" hint="Eliminar" />
      </DxColumn>

      <DxSummary>
        <DxTotalItem column="idZafra" summary-type="count" display-format="Registros: {0}" />
      </DxSummary>

      <DxToolbar>
        <DxItem name="addRowButton" show-text="always" :options="{ text: 'Nuevo' }" />
      </DxToolbar>
    </DxDataGrid>
  </section>
</template>

<style scoped src="../catalogo.css"></style>
