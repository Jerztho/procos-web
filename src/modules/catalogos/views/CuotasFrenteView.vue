<script setup lang="ts">
import { CustomStore } from 'devextreme/common/data'
import type {
  EditorPreparingEvent,
  RowInsertedEvent,
  RowRemovingEvent,
  RowUpdatingEvent,
} from 'devextreme/ui/data_grid'
import {
  DxButton,
  DxColumn,
  DxDataGrid,
  DxEditing,
  DxFilterRow,
  DxForm,
  DxFormItem,
  DxGrouping,
  DxGroupItem,
  DxGroupPanel,
  DxHeaderFilter,
  DxItem,
  DxPager,
  DxPaging,
  DxPopup,
  DxRangeRule,
  DxRequiredRule,
  DxSummary,
  DxToolbar,
  DxTotalItem,
} from 'devextreme-vue/data-grid'
import {
  deleteCuota,
  getCuotas,
  insertCuota,
  updateCuota,
  type CuotaFrente,
} from '../services/cuotasFrente'
import { cancelDelete, run } from '../utils'

const TONS_FORMAT = '#,##0.00'
// Solo en el modal: en la fila de filtros, este formato deja un 0 al borrar.
const integerEditorOptions = { format: '#0' }

const store = new CustomStore<CuotaFrente, number>({
  key: 'idCuota',
  loadMode: 'raw',
  cacheRawData: false,
  load: () => run(getCuotas()),
  insert: (values) => run(insertCuota(values), 'Cuota agregada'),
  update: (idCuota, values) =>
    run(updateCuota(idCuota, values as CuotaFrente), 'Cuota actualizada'),
  remove: (idCuota) => run(deleteCuota(idCuota), 'Cuota eliminada'),
})

// El grid solo manda los campos modificados y la API espera el registro completo.
function onRowUpdating(e: RowUpdatingEvent<CuotaFrente, number>): void {
  e.newData = { ...e.oldData, ...e.newData }
}

// Lleva a la página donde quedó la cuota nueva.
function onRowInserted(e: RowInsertedEvent<CuotaFrente, number>): void {
  e.component.option('focusedRowKey', e.key)
}

function onEditorPreparing(e: EditorPreparingEvent<CuotaFrente, number>): void {
  if (e.parentType !== 'dataRow' || e.dataField !== 'idZafra') return

  e.editorOptions.disabled = true
  if (e.row?.isNewRow) e.editorOptions.placeholder = 'Zafra actual'
}

function onRowRemoving(e: RowRemovingEvent<CuotaFrente, number>): void {
  e.cancel = cancelDelete(
    'Eliminar cuota',
    '¿Eliminar la cuota del',
    `frente ${e.data.idFrente} en la semana ${e.data.semana}`,
  )
}
</script>

<template>
  <section class="catalogo">
    <DxDataGrid
      :data-source="store"
      :column-auto-width="true"
      :focused-row-enabled="true"
      :hover-state-enabled="true"
      :show-borders="true"
      :show-column-lines="true"
      :show-row-lines="true"
      height="100%"
      @editor-preparing="onEditorPreparing"
      @row-inserted="onRowInserted"
      @row-removing="onRowRemoving"
      @row-updating="onRowUpdating"
    >
      <DxFilterRow :visible="true" />
      <DxHeaderFilter :visible="true" />
      <DxGroupPanel :visible="true" />
      <DxGrouping :auto-expand-all="false" />
      <DxPaging :page-size="50" />
      <DxPager
        :visible="true"
        :show-info="true"
        :show-navigation-buttons="true"
        :show-page-size-selector="true"
        :allowed-page-sizes="[50, 100, 200]"
      />

      <DxEditing
        mode="popup"
        :allow-adding="true"
        :allow-updating="true"
        :allow-deleting="true"
        :confirm-delete="false"
        :use-icons="true"
      >
        <DxPopup
          title="Cuota por frente"
          :show-title="true"
          :width="480"
          max-width="95vw"
          height="auto"
        />
        <DxForm :col-count="1" />
      </DxEditing>

      <DxColumn data-field="idZafra" caption="Id Zafra" data-type="number" />
      <DxColumn data-field="semana" caption="Semana" data-type="number">
        <DxFormItem :editor-options="integerEditorOptions" />
        <DxRequiredRule message="La semana es obligatoria" />
        <DxRangeRule :min="1" message="La semana debe ser mayor que 0" />
      </DxColumn>
      <DxColumn data-field="idFrente" caption="Id Frente" data-type="number">
        <DxFormItem :editor-options="integerEditorOptions" />
        <DxRequiredRule message="El frente es obligatorio" />
        <DxRangeRule :min="1" message="El frente debe ser mayor que 0" />
      </DxColumn>
      <DxColumn
        data-field="tonsCuota"
        caption="Tons Cuota"
        data-type="number"
        :format="TONS_FORMAT"
      >
        <DxRequiredRule message="Las toneladas de la cuota son obligatorias" />
        <DxRangeRule :min="0" message="Las toneladas de la cuota no pueden ser negativas" />
      </DxColumn>
      <DxColumn type="buttons" caption="Acciones" :width="110">
        <DxButton name="edit" hint="Editar" />
        <DxButton name="delete" hint="Eliminar" />
      </DxColumn>

      <DxSummary>
        <DxTotalItem column="idZafra" summary-type="count" display-format="Registros: {0}" />
        <DxTotalItem
          column="tonsCuota"
          summary-type="sum"
          :value-format="TONS_FORMAT"
          display-format="Total: {0}"
        />
        <DxGroupItem
          column="tonsCuota"
          summary-type="sum"
          :value-format="TONS_FORMAT"
          display-format="{0}"
          :align-by-column="true"
        />
      </DxSummary>

      <DxToolbar>
        <DxItem name="groupPanel" />
        <DxItem name="addRowButton" show-text="always" :options="{ text: 'Nuevo' }" />
      </DxToolbar>
    </DxDataGrid>
  </section>
</template>

<style scoped src="../catalogo.css"></style>
