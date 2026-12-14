<script setup lang="ts">
import IconShieldCheck from './icons/IconShieldCheck.vue'
</script>

<template>
  <div class="security-notice">
    <IconShieldCheck class="security-notice__icon" />
    <p class="security-notice__text">Acceso protegido con <strong>SSO y MFA</strong>.</p>
  </div>
</template>

<style scoped>
.security-notice {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.875rem;
  border: 1px solid rgb(196 228 205 / 0.8); /* cana-200 / 80% */
  border-radius: var(--procos-radius-md);
  background: rgb(242 249 244 / 0.8); /* cana-50 / 80% */
}

.security-notice__icon {
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  margin-top: 0.125rem;
  color: var(--procos-cana-700);
}

.security-notice__text {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.625;
  color: var(--procos-slate-600);
}

.security-notice__text strong {
  font-weight: 600;
  color: var(--procos-cana-900);
}
</style>
