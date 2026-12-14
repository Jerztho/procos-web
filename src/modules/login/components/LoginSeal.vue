<script setup lang="ts">
import IconHarvestChart from '@/modules/login/components/icons/IconHarvestChart.vue'
</script>

<template>
  <div class="login-seal" title="Programación de la Cosecha">
    <IconHarvestChart class="login-seal__icon" />
  </div>
</template>

<style scoped>
.login-seal {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border: 4px solid #fff;
  border-radius: 9999px;
  background: var(--procos-zafra-amber);
  color: var(--procos-cana-950);
  box-shadow: 0 10px 15px -3px rgb(120 53 15 / 0.25);
}

.login-seal__icon {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
