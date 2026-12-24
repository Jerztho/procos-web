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
  DxDataGrid,
  DxEditing,
  DxFilterRow,
  DxForm,
  DxFormItem,
  DxHeaderFilter,
  DxItem,
  DxPaging,
  DxPopup,
  DxRequiredRule,
  DxScrolling,
  DxStringLengthRule,
  DxSummary,
  DxToolbar,
  DxTotalItem,
} from 'devextreme-vue/data-grid'
import {
  deleteComisariado,
  getComisariados,
  getEjidosDisponibles,
  insertComisariado,
  updateComisariado,
  type ComisariadoEjidal,
  type Ejido,
} from '../services/comisariadosEjidales'
import { cancelDelete, run } from '../utils'

const store = new CustomStore<ComisariadoEjidal, number>({
  key: 'idEjido',
  loadMode: 'raw',
  cacheRawData: false,
  load: () => run(getComisariados()),
  insert: (values) => run(insertComisariado(values), 'Comisariado agregado'),
  update: (id, values) =>
    run(updateComisariado(id, values as ComisariadoEjidal), 'Comisariado actualizado'),
  remove: (id) => run(deleteComisariado(id), 'Comisariado eliminado'),
})

function ejidoText(ejido: Ejido | null): string {
  return ejido ? `${ejido.idEjido} - ${ejido.ejidoNombre ?? 'sin nombre'}` : ''
}

// El grid solo manda los campos modificados y la API espera el registro completo.
function onRowUpdating(e: RowUpdatingEvent<ComisariadoEjidal, number>): void {
  e.newData = { ...e.oldData, ...e.newData }
}

// En el alta se elige un ejido sin comisariado; al editar, el ejido es la llave y no cambia.
function onEditorPreparing(e: EditorPreparingEvent<ComisariadoEjidal, number>): void {
  if (e.parentType !== 'dataRow' || e.dataField !== 'idEjido') return

  const isNew = e.row?.isNewRow
  e.editorName = 'dxSelectBox'
  Object.assign(e.editorOptions, {
    dataSource: isNew
      ? new CustomStore<Ejido, number>({
          key: 'idEjido',
          loadMode: 'raw',
          load: () => run(getEjidosDisponibles()),
        })
      : [e.row?.data],
    valueExpr: 'idEjido',
    displayExpr: ejidoText,
    searchEnabled: true,
    searchExpr: ['idEjido', 'ejidoNombre'],
    placeholder: 'Selecciona el ejido',
    noDataText: 'No hay ejidos sin comisariado',
    disabled: !isNew,
  })
}

function onRowRemoving(e: RowRemovingEvent<ComisariadoEjidal, number>): void {
  e.cancel = cancelDelete(
    'Eliminar comisariado',
    '¿Eliminar el comisariado',
    `${e.key} - ${e.data.nombreComisariado ?? 'sin nombre'}`,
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
          title="Comisariado ejidal"
          :show-title="true"
          :width="480"
          max-width="95vw"
          height="auto"
        />
        <DxForm :col-count="1" />
      </DxEditing>

      <DxColumn data-field="idEjido" caption="idEjido" data-type="number" :width="140">
        <DxFormItem :label="{ text: 'Ejido' }" />
        <DxRequiredRule message="El ejido es obligatorio" />
      </DxColumn>
      <DxColumn data-field="nombreComisariado" caption="Nombre Comisariado Ejidal">
        <DxRequiredRule message="El nombre es obligatorio" />
        <DxStringLengthRule :max="150" message="El nombre admite hasta 150 caracteres" />
      </DxColumn>
      <DxColumn type="buttons" caption="Acciones" :width="110">
        <DxButton name="edit" hint="Editar" />
        <DxButton name="delete" hint="Eliminar" />
      </DxColumn>

      <DxSummary>
        <DxTotalItem column="idEjido" summary-type="count" display-format="Registros: {0}" />
      </DxSummary>

      <DxToolbar>
        <DxItem name="addRowButton" show-text="always" :options="{ text: 'Nuevo' }" />
      </DxToolbar>
    </DxDataGrid>
  </section>
</template>

<style scoped>
.catalogo {
  height: 100%;
  padding: 1rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
}
</style>
