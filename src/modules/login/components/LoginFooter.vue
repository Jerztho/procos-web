<script setup lang="ts">
import { APP_INFO } from '@/config/app'

const emit = defineEmits<{ support: [] }>()
</script>

<template>
  <footer class="login-footer">
    <div class="login-footer__zafra">
      <span class="login-footer__dot" />
      <span>Zafra {{ APP_INFO.zafra.long }}</span>
    </div>
    <button type="button" class="login-footer__link" @click="emit('support')">
      © Copyright {{ APP_INFO.company }}
    </button>
    <span>v{{ APP_INFO.version }} • {{ APP_INFO.name }}</span>
  </footer>
</template>

<style scoped>
.login-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  width: 100%;
  max-width: 28rem;
  margin: 1.5rem auto 0;
  padding-top: 1rem;
  font-size: 0.6875rem;
  color: var(--procos-slate-500);
}

.login-footer__zafra {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  margin-bottom: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  background: rgb(254 243 199 / 0.8);
  font-weight: 600;
  color: var(--procos-amber-900);
}

.login-footer__dot {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 9999px;
  background: var(--procos-amber-600);
}

.login-footer__link {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
  transition: color 0.15s ease;
}

.login-footer__link:hover,
.login-footer__link:focus-visible {
  color: var(--procos-cana-700);
}

@media (min-width: 640px) {
  .login-footer {
    flex-direction: row;
  }
}

@media (min-width: 1024px) {
  .login-footer {
    max-width: none;
    margin: 0;
    border-top: 1px solid var(--procos-slate-100);
    color: var(--procos-slate-400);
  }

  .login-footer__zafra {
    display: none;
  }
}
</style>
