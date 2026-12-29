<script setup lang="ts">
import { ref } from 'vue'
import { DxButton } from 'devextreme-vue/button'
import { DxLoadIndicator } from 'devextreme-vue/load-indicator'
import { getErrorMessage } from '@/api/errors'
import { agregarParcelasNuevas } from '../services/herramientas'

const running = ref(false)
const result = ref('')
const error = ref('')

function resultMessage(cantidad: number | null): string {
  if (cantidad === null) return 'El proceso terminó correctamente.'
  if (cantidad === 0) return 'No había parcelas nuevas por agregar.'
  if (cantidad === 1) return 'Se agregó 1 parcela.'
  return `Se agregaron ${cantidad.toLocaleString('es-MX')} parcelas.`
}

async function run(): Promise<void> {
  if (running.value) return

  running.value = true
  result.value = ''
  error.value = ''
  try {
    result.value = resultMessage(await agregarParcelasNuevas())
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    running.value = false
  }
}
</script>

<template>
  <section class="parcelas">
    <span class="parcelas__icon" aria-hidden="true"><i class="dx-icon-add" /></span>
    <p class="parcelas__text">
      Busca las parcelas nuevas y las agrega al programa de cosecha del ingenio.
    </p>

    <DxButton
      class="parcelas__button"
      :text="running ? 'Agregando parcelas...' : 'Agregar parcelas nuevas'"
      type="default"
      styling-mode="contained"
      :disabled="running"
      @click="run"
    />

    <div class="parcelas__status" aria-live="polite">
      <DxLoadIndicator v-if="running" />
      <p v-else-if="result" class="parcelas__result">
        <i class="dx-icon-check" aria-hidden="true" /> {{ result }}
      </p>
      <p v-else-if="error" class="parcelas__error">{{ error }}</p>
    </div>
  </section>
</template>

<style scoped>
.parcelas {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 1.25rem;
  min-height: 100%;
  padding: 1.5rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
  text-align: center;
}

.parcelas__icon {
  display: grid;
  place-items: center;
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 9999px;
  background: var(--procos-cana-100);
  color: var(--dx-color-primary);
}

.parcelas__icon i {
  font-size: 2.25rem;
}

.parcelas__text {
  max-width: 28rem;
  margin: 0;
  color: var(--procos-slate-600);
}

.parcelas__button {
  border-radius: 9999px;
}

/* Alto fijo para que el botón no se mueva al mostrar el resultado */
.parcelas__status {
  display: grid;
  place-items: center;
  min-height: 3rem;
}

.parcelas__status p {
  margin: 0;
}

.parcelas__result {
  color: var(--dx-color-primary);
  font-weight: 600;
}

.parcelas__error {
  color: var(--dx-color-danger);
}
</style>
