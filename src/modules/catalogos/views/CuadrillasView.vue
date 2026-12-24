<script setup lang="ts">
import { ref } from 'vue'
import { CustomStore } from 'devextreme/common/data'
import { confirm } from 'devextreme/ui/dialog'
import type {
  EditorPreparingEvent,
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
  DxHeaderFilter,
  DxItem,
  DxMasterDetail,
  DxPaging,
  DxPopup,
  DxRangeRule,
  DxRequiredRule,
  DxStringLengthRule,
  DxSummary,
  DxToolbar,
  DxTotalItem,
} from 'devextreme-vue/data-grid'
import { DxLoadPanel } from 'devextreme-vue/load-panel'
import { getErrorMessage } from '@/api/errors'
import { showToast } from '@/utils/notify'
import ZonasCuadrilla from '../components/ZonasCuadrilla.vue'
import {
  asignarCuadrillasPorZona,
  deleteCuadrilla,
  getCuadrillas,
  insertCuadrilla,
  updateCuadrilla,
  type Cuadrilla,
} from '../services/cuadrillas'
import { cancelDelete, run } from '../utils'

// Solo en el modal: en la fila de filtros, este formato deja un 0 al borrar.
const integerEditorOptions = { format: '#0' }

const asignando = ref(false)

const store = new CustomStore<Cuadrilla, number>({
  key: 'idCuadrilla',
  loadMode: 'raw',
  cacheRawData: false,
  load: () => run(getCuadrillas()),
  insert: (values) => run(insertCuadrilla(values), 'Cuadrilla agregada'),
  update: (idCuadrilla, values) =>
    run(updateCuadrilla(idCuadrilla, values as Cuadrilla), 'Cuadrilla actualizada'),
  remove: (idCuadrilla) => run(deleteCuadrilla(idCuadrilla), 'Cuadrilla eliminada'),
})

// El grid solo manda los campos modificados y la API espera el registro completo.
function onRowUpdating(e: RowUpdatingEvent<Cuadrilla, number>): void {
  e.newData = { ...e.oldData, ...e.newData }
}

function onEditorPreparing(e: EditorPreparingEvent<Cuadrilla, number>): void {
  if (e.parentType !== 'dataRow' || e.dataField !== 'idCuadrilla') return

  e.editorOptions.disabled = true
  if (e.row?.isNewRow) e.editorOptions.placeholder = 'Se asigna al guardar'
}

function onRowRemoving(e: RowRemovingEvent<Cuadrilla, number>): void {
  e.cancel = cancelDelete(
    'Eliminar cuadrilla',
    '¿Eliminar, junto con sus zonas relacionadas, la cuadrilla',
    `${e.key} - ${e.data.descripcion}`,
  )
}

async function asignarPorZona(): Promise<void> {
  const accepted = await confirm(
    'Se asignarán las cuadrillas por zona de acuerdo con este catálogo.<br>' +
      '<b>Los cambios de cuadrilla hechos a mano se perderán.</b><br>¿Continuar?',
    'Asignar cuadrillas por zona',
  )
  if (!accepted) return

  asignando.value = true
  try {
    await asignarCuadrillasPorZona()
    showToast('Cuadrillas asignadas por zona')
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  } finally {
    asignando.value = false
  }
}

const asignarButtonOptions = {
  text: 'Asignar cuadrillas por zona',
  icon: 'refresh',
  stylingMode: 'outlined',
  type: 'default',
  onClick: () => void asignarPorZona(),
}
</script>

<template>
  <section class="catalogo">
    <DxDataGrid
      :data-source="store"
      :column-auto-width="true"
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
      <DxMasterDetail :enabled="true" template="zonas" />

      <DxEditing
        mode="popup"
        :allow-adding="true"
        :allow-updating="true"
        :allow-deleting="true"
        :confirm-delete="false"
        :use-icons="true"
      >
        <DxPopup title="Cuadrilla" :show-title="true" :width="480" max-width="95vw" height="auto" />
        <DxForm :col-count="1" />
      </DxEditing>

      <DxColumn data-field="idCuadrilla" caption="Id Cuadrilla" data-type="number" />
      <DxColumn data-field="codigoIngenio" caption="Código Ingenio" data-type="number">
        <DxFormItem :editor-options="integerEditorOptions" />
        <DxRequiredRule message="El código de ingenio es obligatorio" />
        <DxRangeRule :min="0" message="El código de ingenio no puede ser negativo" />
      </DxColumn>
      <DxColumn data-field="descripcion" caption="Descripción" data-type="string">
        <DxRequiredRule message="La descripción es obligatoria" />
        <DxStringLengthRule :max="50" message="La descripción admite hasta 50 caracteres" />
      </DxColumn>
      <DxColumn data-field="idConsecutivoInicial" caption="Consecutivo Inicial" data-type="number">
        <DxFormItem :editor-options="integerEditorOptions" />
        <DxRequiredRule message="El consecutivo inicial es obligatorio" />
        <DxRangeRule
          :min="0"
          :max="32767"
          message="El consecutivo inicial debe estar entre 0 y 32767"
        />
      </DxColumn>
      <DxColumn type="buttons" caption="Acciones" :width="110">
        <DxButton name="edit" hint="Editar" />
        <DxButton name="delete" hint="Eliminar" />
      </DxColumn>

      <DxSummary>
        <DxTotalItem column="idCuadrilla" summary-type="count" display-format="Registros: {0}" />
      </DxSummary>

      <DxToolbar>
        <DxItem location="before" widget="dxButton" :options="asignarButtonOptions" />
        <DxItem name="addRowButton" show-text="always" :options="{ text: 'Nuevo' }" />
      </DxToolbar>

      <template #zonas="{ data }">
        <ZonasCuadrilla :cuadrilla="data.data" />
      </template>
    </DxDataGrid>

    <DxLoadPanel
      :visible="asignando"
      :shading="true"
      message="Asignando cuadrillas, espera por favor..."
      :width="320"
    />
  </section>
</template>

<style scoped src="../catalogo.css"></style>
