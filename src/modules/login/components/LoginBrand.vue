<script setup lang="ts">
import IconProcosLogo from './icons/IconProcosLogo.vue'
</script>

<template>
  <div class="login-brand">
    <div class="login-brand__mark">
      <IconProcosLogo class="login-brand__icon" />
    </div>
    <span class="login-brand__name">
      Programación de la <span class="login-brand__accent">Cosecha</span>
    </span>
  </div>
</template>

<style scoped>
.login-brand {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.login-brand__mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--procos-radius-md);
  background: var(--procos-cana-900);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
}

.login-brand__icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--procos-cana-300);
}

.login-brand__name {
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--procos-cana-950);
}

.login-brand__accent {
  color: var(--procos-cana-600);
}
</style>
