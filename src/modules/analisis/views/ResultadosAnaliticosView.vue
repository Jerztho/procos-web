<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { DxButton } from 'devextreme-vue/button'
import { DxDateBox } from 'devextreme-vue/date-box'
import { DxRadioGroup } from 'devextreme-vue/radio-group'

const VisorReportes = defineAsyncComponent(() => import('@/components/VisorReportes.vue'))

const TIPOS = [
  { id: 1, texto: 'Resumen y Detalle' },
  { id: 2, texto: 'Detalle' },
  { id: 3, texto: 'Resumen' },
]

function hoy(): string {
  const fecha = new Date()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${String(fecha.getDate()).padStart(2, '0')}`
}

const del = ref<string | null>(hoy())
const al = ref<string | null>(hoy())
const tipo = ref(1)
const reporte = ref('')
const generados = ref(0)

const rangoInvertido = computed(() => !!del.value && !!al.value && del.value > al.value)
const puedeGenerar = computed(() => !!del.value && !!al.value && !rangoInvertido.value)

function generar(): void {
  if (!puedeGenerar.value) return
  reporte.value = `resultados-analiticos?tipo=${tipo.value}&del=${del.value}&al=${al.value}`
  generados.value++ // vuelve a consultar aunque no cambien los filtros
}
</script>

<template>
  <section class="reporte">
    <form class="reporte__filtros" @submit.prevent="generar">
      <DxDateBox
        v-model:value="del"
        type="date"
        display-format="dd/MM/yyyy"
        date-serialization-format="yyyy-MM-dd"
        :use-mask-behavior="true"
        label="Del"
        label-mode="outside"
        :width="160"
      />
      <DxDateBox
        v-model:value="al"
        type="date"
        display-format="dd/MM/yyyy"
        date-serialization-format="yyyy-MM-dd"
        :use-mask-behavior="true"
        label="Al"
        label-mode="outside"
        :width="160"
        :is-valid="!rangoInvertido"
        :validation-error="{ message: 'Debe ser igual o posterior a la fecha inicial' }"
      />
      <DxRadioGroup
        v-model:value="tipo"
        :items="TIPOS"
        value-expr="id"
        display-expr="texto"
        layout="horizontal"
        :element-attr="{ 'aria-label': 'Tipo de reporte' }"
      />
      <DxButton
        class="reporte__generar"
        text="Generar"
        icon="doc"
        :use-submit-behavior="true"
        :disabled="!puedeGenerar"
      />
    </form>

    <div class="reporte__visor">
      <VisorReportes v-if="reporte" :key="generados" :reporte="reporte" />
      <p v-else class="reporte__vacio">
        Elige las fechas y el tipo de reporte, y presiona Generar.
      </p>
    </div>
  </section>
</template>

<style scoped>
.reporte {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  padding: 1rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
}

.reporte__filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem 1.5rem;
}

.reporte__visor {
  flex: 1;
  min-height: 30rem;
  border: 1px solid var(--dx-color-border);
}

.reporte__vacio {
  display: grid;
  place-items: center;
  height: 100%;
  margin: 0;
  color: var(--procos-slate-600);
}

/* Mismo verde que el botón "Nuevo" de los catálogos */
.reporte :deep(.reporte__generar.dx-button) {
  border-radius: 9999px;
  background-color: var(--procos-cana-100);
  color: var(--dx-color-primary);
}

.reporte :deep(.reporte__generar.dx-button .dx-icon) {
  color: inherit;
}

.reporte :deep(.reporte__generar.dx-button:is(.dx-state-hover, .dx-state-focused)) {
  background-color: var(--procos-cana-200);
}
</style>
