<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { DxButton } from 'devextreme-vue/button'
import {
  DxForm,
  DxGroupItem,
  DxRangeRule,
  DxRequiredRule,
  DxSimpleItem,
  DxStringLengthRule,
} from 'devextreme-vue/form'
import { DxLoadIndicator } from 'devextreme-vue/load-indicator'
import { getErrorMessage } from '@/api/errors'
import { showToast } from '@/utils/notify'
import { getDatosControl, updateDatosControl, type DatosControl } from '../services/datosControl'

const VALIDATION_GROUP = 'datos-control'
const COLUMNS = { xs: 1, sm: 1, md: 2, lg: 3 }

// El formulario modifica `formData`; `saved` conserva lo último guardado.
const saved = shallowRef<DatosControl | null>(null)
const formData = shallowRef<DatosControl | null>(null)
const loadError = ref('')
const saving = ref(false)
const hasChanges = ref(false)

function setData(datos: DatosControl): void {
  saved.value = datos
  formData.value = { ...datos }
  hasChanges.value = false
}

async function load(): Promise<void> {
  loadError.value = ''
  try {
    setData(await getDatosControl())
  } catch (error) {
    loadError.value = getErrorMessage(error)
  }
}

function onFieldDataChanged(): void {
  const original = saved.value
  const current = formData.value
  if (!original || !current) return

  const fields = Object.keys(original) as (keyof DatosControl)[]
  hasChanges.value = fields.some((field) => (original[field] ?? '') !== (current[field] ?? ''))
}

function undo(): void {
  if (saved.value) setData(saved.value)
}

// El botón Guardar valida el formulario antes de enviarlo.
async function onSubmit(): Promise<void> {
  if (!formData.value || saving.value || !hasChanges.value) return

  saving.value = true
  try {
    const datos = { ...formData.value }
    await updateDatosControl(datos)
    setData(datos)
    showToast('Datos de control actualizados')
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="datos-control">
    <div v-if="loadError" class="datos-control__status" role="alert">
      <p>{{ loadError }}</p>
      <DxButton text="Reintentar" icon="refresh" styling-mode="outlined" @click="load" />
    </div>

    <form v-else-if="formData" class="datos-control__form" @submit.prevent="onSubmit">
      <DxForm
        :form-data="formData"
        :disabled="saving"
        :validation-group="VALIDATION_GROUP"
        label-mode="outside"
        label-location="top"
        @field-data-changed="onFieldDataChanged"
      >
        <DxGroupItem caption="Generales" :col-count-by-screen="COLUMNS">
          <DxSimpleItem
            data-field="idControl"
            editor-type="dxNumberBox"
            :label="{ text: 'Id' }"
            :editor-options="{ disabled: true }"
          />
          <DxSimpleItem
            data-field="idZafra"
            editor-type="dxNumberBox"
            :label="{ text: 'Zafra' }"
            :editor-options="{ format: '#0' }"
            help-text="Es la zafra activa en todo el sistema"
          >
            <DxRequiredRule message="La zafra es obligatoria" />
            <DxRangeRule :min="2000" :max="2100" message="La zafra debe ser un año válido" />
          </DxSimpleItem>
          <DxSimpleItem
            data-field="claveIngenio"
            editor-type="dxNumberBox"
            :label="{ text: 'Clave del ingenio' }"
            :editor-options="{ format: '#0' }"
            help-text="Define los cálculos y opciones propios de cada ingenio"
          >
            <DxRequiredRule message="La clave del ingenio es obligatoria" />
            <DxRangeRule :min="1" :max="32767" message="La clave del ingenio debe ser mayor a 0" />
          </DxSimpleItem>
          <DxSimpleItem data-field="ingenio" editor-type="dxTextBox" :label="{ text: 'Ingenio' }">
            <DxRequiredRule message="El ingenio es obligatorio" />
            <DxStringLengthRule :max="50" message="El ingenio admite hasta 50 caracteres" />
          </DxSimpleItem>
          <DxSimpleItem
            data-field="razonSocial"
            editor-type="dxTextBox"
            :label="{ text: 'Razón social' }"
          >
            <DxStringLengthRule :max="50" message="La razón social admite hasta 50 caracteres" />
          </DxSimpleItem>
          <DxSimpleItem
            data-field="mililitrosMuestra"
            editor-type="dxNumberBox"
            :label="{ text: 'Mililitros de la muestra' }"
            :editor-options="{ format: '#,##0' }"
            help-text="Valor inicial en la captura de análisis"
          >
            <DxRangeRule :min="0" message="Los mililitros no pueden ser negativos" />
          </DxSimpleItem>
        </DxGroupItem>

        <DxGroupItem caption="Códigos de documentos" :col-count-by-screen="COLUMNS">
          <DxSimpleItem
            data-field="codigoReporteCuadrillas"
            editor-type="dxTextBox"
            :label="{ text: 'Reporte de cuadrillas' }"
          >
            <DxStringLengthRule :max="50" message="El código admite hasta 50 caracteres" />
          </DxSimpleItem>
          <DxSimpleItem
            data-field="codigoProgramaCosechaDefinitivo"
            editor-type="dxTextBox"
            :label="{ text: 'Reporte definitivo' }"
          >
            <DxStringLengthRule :max="50" message="El código admite hasta 50 caracteres" />
          </DxSimpleItem>
        </DxGroupItem>

        <DxGroupItem caption="Rótulos de puestos" :col-count-by-screen="COLUMNS">
          <DxSimpleItem
            v-for="puesto in [1, 2, 3]"
            :key="puesto"
            :data-field="`rotuloPuesto${puesto}`"
            editor-type="dxTextBox"
            :label="{ text: `Rótulo puesto ${puesto}` }"
          >
            <DxStringLengthRule :max="150" message="El rótulo admite hasta 150 caracteres" />
          </DxSimpleItem>
        </DxGroupItem>
      </DxForm>

      <div class="datos-control__actions">
        <DxButton
          text="Deshacer cambios"
          styling-mode="text"
          :disabled="!hasChanges || saving"
          @click="undo"
        />
        <DxButton
          text="Guardar"
          type="default"
          styling-mode="contained"
          :use-submit-behavior="true"
          :validation-group="VALIDATION_GROUP"
          :disabled="!hasChanges || saving"
        />
      </div>
    </form>

    <div v-else class="datos-control__status">
      <DxLoadIndicator />
    </div>
  </section>
</template>

<style scoped>
.datos-control {
  min-height: 100%;
  padding: 1.5rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
}

.datos-control__form {
  max-width: 80rem;
}

.datos-control__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.datos-control__status {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.75rem;
  min-height: 16rem;
  color: var(--procos-slate-600);
}
</style>
