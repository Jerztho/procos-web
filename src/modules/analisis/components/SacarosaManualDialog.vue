<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { DxButton } from 'devextreme-vue/button'
import { DxNumberBox } from 'devextreme-vue/number-box'
import { DxPopup } from 'devextreme-vue/popup'

const visible = ref(false)
const valor = ref<number | null>(null)
const editor = useTemplateRef<InstanceType<typeof DxNumberBox>>('editor')
let resolver: ((valor: number | null) => void) | null = null

/** Devuelve el valor capturado, o `null` si se cancela. */
function open(): Promise<number | null> {
  valor.value = null
  visible.value = true
  return new Promise((resolve) => {
    resolver = resolve
  })
}

function close(resultado: number | null): void {
  resolver?.(resultado)
  resolver = null
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <DxPopup
    v-model:visible="visible"
    title="Pol y brix fuera de tabla"
    :width="420"
    max-width="95vw"
    height="auto"
    @shown="editor?.instance?.focus()"
    @hiding="close(null)"
  >
    <form @submit.prevent="valor !== null && close(valor)">
      <p class="mensaje">
        Estos valores de pol y brix no pueden existir. Para continuar, ingresa el valor correcto.
      </p>
      <!-- El tipo de `value` no admite null, pero es el valor de un campo vacío. -->
      <DxNumberBox
        ref="editor"
        :value="valor as number"
        value-change-event="input"
        label="Valor de sacarosa"
        label-mode="outside"
        :min="0"
        :step="0"
        @update:value="valor = $event ?? null"
      />
      <div class="acciones">
        <DxButton text="Cancelar" styling-mode="text" @click="close(null)" />
        <DxButton
          text="Continuar"
          type="default"
          styling-mode="contained"
          :use-submit-behavior="true"
          :disabled="valor === null"
        />
      </div>
    </form>
  </DxPopup>
</template>

<style scoped>
.mensaje {
  margin: 0 0 1rem;
}

.acciones {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
</style>
