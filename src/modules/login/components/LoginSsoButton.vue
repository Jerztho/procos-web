<script setup lang="ts">
import { computed } from 'vue'
import { DxButton } from 'devextreme-vue/button'
import IconMicrosoft from './icons/IconMicrosoft.vue'
import IconSpinner from './/icons/IconSpinner.vue'

const props = withDefaults(
  defineProps<{
    loading?: boolean
    text?: string
    loadingText?: string
  }>(),
  {
    loading: false,
    text: 'Iniciar sesión con tu cuenta empresarial',
    loadingText: 'Conectando con Microsoft Entra ID...',
  },
)

const emit = defineEmits<{ click: [] }>()

const buttonText = computed(() => (props.loading ? props.loadingText : props.text))
const elementAttr = computed(() => ({
  class: props.loading ? 'sso-button sso-button--loading' : 'sso-button',
  'aria-busy': String(props.loading),
}))

function onClick(): void {
  if (!props.loading) emit('click')
}
</script>

<template>
  <DxButton
    :text="buttonText"
    :disabled="loading"
    :element-attr="elementAttr"
    type="default"
    styling-mode="contained"
    width="100%"
    template="ssoContent"
    @click="onClick"
  >
    <template #ssoContent="{ data }">
      <span class="sso-button__content">
        <IconSpinner v-if="loading" class="sso-button__spinner" />
        <span v-else class="sso-button__logo"><IconMicrosoft /></span>
        <span class="sso-button__text">{{ data.text }}</span>
      </span>
    </template>
  </DxButton>
</template>

<style scoped>
.sso-button.dx-button {
  height: auto;
  border-radius: var(--procos-radius-md);
  background-color: var(--procos-cana-800);
  box-shadow:
    0 4px 6px -1px rgb(26 63 40 / 0.2),
    0 2px 4px -2px rgb(26 63 40 / 0.2);
  transition:
    background-color 0.2s ease,
    transform 0.15s ease,
    box-shadow 0.2s ease;
}

.sso-button.dx-button.dx-state-hover:not(.dx-state-disabled),
.sso-button.dx-button.dx-state-focused:not(.dx-state-disabled) {
  background-color: var(--procos-cana-900);
  transform: translateY(-1px);
}

.sso-button.dx-button.dx-state-active:not(.dx-state-disabled) {
  transform: scale(0.99);
}

.sso-button.dx-button.dx-state-disabled {
  background-color: var(--procos-cana-800);
  opacity: 0.85;
  cursor: wait;
}

.sso-button :deep(.dx-button-content) {
  padding: 0.875rem 1.25rem;
}

.sso-button :deep(.sso-button__content) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  font-family: var(--procos-font);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.25rem;
  text-transform: none;
  letter-spacing: normal;
  color: #fff;
  white-space: normal;
}

.sso-button :deep(.sso-button__logo) {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  padding: 0.375rem;
  border-radius: var(--procos-radius-sm);
  background: #fff;
  font-size: 1rem;
}

.sso-button :deep(.sso-button__spinner) {
  flex-shrink: 0;
  font-size: 1.25rem;
}
</style>
