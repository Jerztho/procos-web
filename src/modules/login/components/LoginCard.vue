<script setup lang="ts">
import LoginSsoButton from './LoginSsoButton.vue'
import LoginSecurityNotice from './LoginSecurityNotice.vue'

defineProps<{ loading?: boolean }>()
const emit = defineEmits<{ login: [] }>()
</script>

<template>
  <div class="login-card">
    <div class="login-card__eyebrow">
      <span class="login-card__dot" />
      <span>Autenticación corporativa SSO</span>
    </div>

    <h2 class="login-card__title">¡Bienvenido de nuevo!</h2>
    <p class="login-card__subtitle">
      Inicia sesión con tu cuenta institucional para gestionar tu programa de cosecha.
    </p>

    <div class="login-card__actions">
      <LoginSsoButton :loading="loading" @click="emit('login')" />
      <LoginSecurityNotice />
    </div>
  </div>
</template>

<style scoped>
.login-card {
  width: 100%;
  max-width: 28rem;
  margin: auto;
  padding: 1.5rem;
  border: 1px solid rgb(226 232 240 / 0.9);
  border-radius: var(--procos-radius-lg);
  background: #fff;
  box-shadow:
    0 10px 15px -3px rgb(15 23 42 / 0.05),
    0 4px 6px -4px rgb(15 23 42 / 0.05);
}

.login-card__eyebrow {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--procos-slate-100);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--procos-cana-800);
}

.login-card__dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: var(--procos-cana-600);
}

.login-card__title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.025em;
  color: var(--procos-cana-950);
}

.login-card__subtitle {
  margin: 0.5rem 0 0;
  font-size: 0.75rem;
  line-height: 1.625;
  color: var(--procos-slate-500);
}

.login-card__actions {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin-top: 1.75rem;
}

@media (min-width: 640px) {
  .login-card {
    padding: 2rem;
  }

  .login-card__title {
    font-size: 1.875rem;
  }

  .login-card__subtitle {
    font-size: 0.875rem;
  }
}

@media (min-width: 1024px) {
  .login-card {
    max-width: 24rem;
    margin: auto 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .login-card__eyebrow {
    display: none;
  }

  .login-card__title {
    font-size: 2.125rem;
  }

  .login-card__actions {
    margin-top: 2rem;
  }
}
</style>
