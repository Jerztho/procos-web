<script setup lang="ts">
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
  DxCustomRule,
  DxDataGrid,
  DxEditing,
  DxFilterRow,
  DxForm,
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
import { getErrorMessage } from '@/api/errors'
import { showToast } from '@/utils/notify'
import {
  deleteVariedad,
  getVariedades,
  insertVariedad,
  updateVariedad,
  type Variedad,
} from '../services/variedades'

/** El grid muestra el `message` del error dentro del modal o sobre los renglones. */
async function run<T>(request: Promise<T>, successMessage?: string): Promise<T> {
  try {
    const result = await request
    if (successMessage) showToast(successMessage)
    return result
  } catch (error) {
    throw new Error(getErrorMessage(error), { cause: error })
  }
}

const store = new CustomStore<Variedad, number>({
  key: 'idVariedad',
  loadMode: 'raw',
  cacheRawData: false,
  load: () => run(getVariedades()),
  insert: async (values) => {
    const variedad = await run(insertVariedad(values))
    showToast(`Variedad agregada con el Id ${variedad.idVariedad}`)
    return variedad
  },
  update: (id, values) => run(updateVariedad(id, values as Variedad), 'Variedad actualizada'),
  remove: (id) => run(deleteVariedad(id), 'Variedad eliminada'),
})

// El grid solo manda los campos modificados y la API espera el registro completo.
function onRowUpdating(e: RowUpdatingEvent<Variedad, number>): void {
  e.newData = { ...e.oldData, ...e.newData }
}

function onEditorPreparing(e: EditorPreparingEvent<Variedad, number>): void {
  if (e.parentType === 'dataRow' && e.dataField === 'idVariedad') {
    e.editorOptions.disabled = true
    if (e.row?.isNewRow) e.editorOptions.placeholder = 'Se asigna al guardar'
  }
}

function isPositive({ value }: { value?: unknown }): boolean {
  return Number(value) > 0
}

function escapeHtml(text: string): string {
  const element = document.createElement('span')
  element.textContent = text
  return element.innerHTML
}

async function cancelDelete({ key, data }: RowRemovingEvent<Variedad, number>): Promise<boolean> {
  const nombre = escapeHtml(data.variedadNombre ?? 'sin nombre')
  const accepted = await confirm(
    `¿Eliminar la variedad <b>${key} - ${nombre}</b>?<br>Esta acción no se puede deshacer.`,
    'Eliminar variedad',
  )
  return !accepted
}

function onRowRemoving(e: RowRemovingEvent<Variedad, number>): void {
  e.cancel = cancelDelete(e)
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
        <DxPopup title="Variedad" :show-title="true" :width="480" max-width="95vw" height="auto" />
        <DxForm :col-count="1" />
      </DxEditing>

      <DxColumn data-field="idVariedad" caption="Id Variedad" data-type="number" />
      <DxColumn data-field="variedadNombre" caption="Variedad Nombre">
        <DxRequiredRule message="El nombre es obligatorio" />
        <DxStringLengthRule :max="50" message="El nombre admite hasta 50 caracteres" />
      </DxColumn>
      <DxColumn data-field="ps" caption="PS" data-type="number">
        <DxRequiredRule message="El PS es obligatorio" />
        <DxCustomRule :validation-callback="isPositive" message="El PS debe ser mayor que 0" />
      </DxColumn>
      <DxColumn data-field="fibra" caption="Fibra" data-type="number" />
      <DxColumn type="buttons" caption="Acciones" :width="110">
        <DxButton name="edit" hint="Editar" />
        <DxButton name="delete" hint="Eliminar" />
      </DxColumn>

      <DxSummary>
        <DxTotalItem column="idVariedad" summary-type="count" display-format="Registros: {0}" />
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
