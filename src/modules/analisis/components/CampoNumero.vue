<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import type { ValidationRule } from 'devextreme/common'
import { DxNumberBox } from 'devextreme-vue/number-box'
import { DxValidator } from 'devextreme-vue/validator'

const props = defineProps<{
  label: string
  disabled?: boolean
  max?: number
  format?: string
  /** Regla adicional: mensaje de error, o `null` si el valor es válido. */
  validar?: () => string | null
}>()
const valor = defineModel<number | null>({ required: true })

const editor = useTemplateRef<InstanceType<typeof DxNumberBox>>('editor')

const reglas = computed<ValidationRule[]>(() => [
  { type: 'required', message: 'Campo obligatorio' },
  props.max === undefined
    ? { type: 'range', min: 0, message: 'No puede ser negativo' }
    : { type: 'range', min: 0, max: props.max, message: `Debe estar entre 0 y ${props.max}` },
  {
    type: 'custom',
    validationCallback: ({ rule }) => {
      const mensaje = props.validar?.() ?? null
      if (mensaje && rule) rule.message = mensaje
      return mensaje === null
    },
  },
])

defineExpose({ focus: () => editor.value?.instance?.focus() })
</script>

<template>
  <!-- El tipo de `value` no admite null, pero es el valor de un campo vacío. -->
  <DxNumberBox
    ref="editor"
    :value="valor as number"
    :label="label"
    label-mode="outside"
    :format="format"
    :step="0"
    :disabled="disabled"
    @update:value="valor = $event ?? null"
  >
    <DxValidator :validation-rules="reglas" />
  </DxNumberBox>
</template>
