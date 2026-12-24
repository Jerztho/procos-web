<script setup lang="ts">
import { CustomStore } from 'devextreme/common/data'
import type { EditorPreparingEvent, RowRemovingEvent } from 'devextreme/ui/data_grid'
import {
  DxButton,
  DxColumn,
  DxDataGrid,
  DxEditing,
  DxForm,
  DxItem,
  DxPaging,
  DxPopup,
  DxRequiredRule,
  DxToolbar,
} from 'devextreme-vue/data-grid'
import {
  deleteZona,
  getZonas,
  getZonasDisponibles,
  insertZona,
  type Cuadrilla,
  type ZonaMuestreo,
} from '../services/cuadrillas'
import { cancelDelete, run } from '../utils'

const props = defineProps<{ cuadrilla: Cuadrilla }>()

const store = new CustomStore<ZonaMuestreo, number>({
  key: 'idZona',
  loadMode: 'raw',
  cacheRawData: false,
  load: () => run(getZonas(props.cuadrilla.idCuadrilla)),
  insert: (values) => run(insertZona(props.cuadrilla.idCuadrilla, values), 'Zona agregada'),
  remove: (idZona) => run(deleteZona(props.cuadrilla.idCuadrilla, idZona), 'Zona eliminada'),
})

function zonaText(zona: ZonaMuestreo | null): string {
  return zona ? `${zona.idZona} - ${zona.zona ?? 'sin nombre'}` : ''
}

function onEditorPreparing(e: EditorPreparingEvent<ZonaMuestreo, number>): void {
  if (e.parentType !== 'dataRow' || e.dataField !== 'idZona') return

  e.editorName = 'dxSelectBox'
  Object.assign(e.editorOptions, {
    dataSource: new CustomStore<ZonaMuestreo, number>({
      key: 'idZona',
      loadMode: 'raw',
      load: () => run(getZonasDisponibles()),
    }),
    valueExpr: 'idZona',
    displayExpr: zonaText,
    searchEnabled: true,
    searchExpr: ['idZona', 'zona'],
    placeholder: 'Selecciona la zona',
    noDataText: 'No hay zonas sin cuadrilla',
  })
}

function onRowRemoving(e: RowRemovingEvent<ZonaMuestreo, number>): void {
  e.cancel = cancelDelete(
    'Eliminar zona',
    `¿Eliminar de la cuadrilla ${props.cuadrilla.idCuadrilla} la zona`,
    String(e.key),
  )
}
</script>

<template>
  <section class="zonas">
    <h3 class="titulo">Zonas de Muestreo</h3>
    <DxDataGrid
      :data-source="store"
      :hover-state-enabled="true"
      :show-borders="true"
      :show-column-lines="true"
      :show-row-lines="true"
      no-data-text="Sin zonas relacionadas"
      @editor-preparing="onEditorPreparing"
      @row-removing="onRowRemoving"
    >
      <DxPaging :enabled="false" />

      <DxEditing
        mode="popup"
        :allow-adding="true"
        :allow-deleting="true"
        :confirm-delete="false"
        :use-icons="true"
      >
        <DxPopup
          :title="`Agregar zona a ${cuadrilla.descripcion}`"
          :show-title="true"
          :width="480"
          max-width="95vw"
          height="auto"
        />
        <DxForm :col-count="1" />
      </DxEditing>

      <DxColumn data-field="idZona" caption="Zona" data-type="number" alignment="center">
        <DxRequiredRule message="La zona es obligatoria" />
      </DxColumn>
      <DxColumn type="buttons" caption="Acciones" :width="110">
        <DxButton name="delete" hint="Eliminar" />
      </DxColumn>

      <DxToolbar>
        <DxItem name="addRowButton" show-text="always" :options="{ text: 'Agregar zona' }" />
      </DxToolbar>
    </DxDataGrid>
  </section>
</template>

<style scoped>
.titulo {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--dx-color-primary);
}
</style>
