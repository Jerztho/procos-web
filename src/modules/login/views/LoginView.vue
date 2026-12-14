<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import LoginBrand from '@/modules/login/components/LoginBrand.vue'
import LoginCard from '@/modules/login/components/LoginCard.vue'
import LoginFooter from '@/modules/login/components/LoginFooter.vue'
import LoginHeroPanel from '@/modules/login/components/LoginHeroPanel.vue'
import LoginMobileHeader from '@/modules/login/components/LoginMobileHeader.vue'
import LoginSeal from '@/modules/login/components/LoginSeal.vue'
import { useAuth } from '@/modules/login/composables/useAuth'
import { APP_INFO } from '@/config/app'
import { showToast } from '@/utils/notify'
// Foto opcional del panel derecho (ver README):
import heroPhoto from '@/assets/images/cane.jpeg'
// const heroPhoto: string | undefined = undefined

const route = useRoute()
const { isAuthenticating, login, consumeError } = useAuth()

// Si el regreso de Azure o el canje en la API fallaron, el guard nos deja aquí con el motivo.
onMounted(() => {
  const message = consumeError()
  if (message) showToast(message, 'error', 6000)
})

async function handleLogin(): Promise<void> {
  try {
    // Redirige a Microsoft; al volver, el guard canjea el token y lleva a `?redirect=` o a /inicio.
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : undefined
    await login(redirect)
  } catch (error) {
    console.error(error)
    showToast('No se pudo iniciar sesión con Microsoft Entra ID. Intenta de nuevo.', 'error')
  }
}

function showSupport(): void {
  showToast(APP_INFO.supportMessage, 'info')
}
</script>

<template>
  <div class="login-page">
    <main class="login-shell">
      <div class="login-shell__glow" aria-hidden="true" />

      <div class="login-frame">
        <LoginSeal class="login-frame__seal" />
        <LoginMobileHeader class="login-frame__mobile-header" />

        <section class="login-panel">
          <LoginBrand class="login-panel__brand" />
          <LoginCard :loading="isAuthenticating" @login="handleLogin" />
          <LoginFooter @support="showSupport" />
        </section>

        <LoginHeroPanel class="login-frame__hero" :background-image="heroPhoto" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: hidden;
  background: var(--procos-zafra-cream);
  font-family: var(--procos-font);
  color: var(--procos-slate-800);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.login-page,
.login-page :deep(*),
.login-page :deep(*::before),
.login-page :deep(*::after) {
  box-sizing: border-box;
}

.login-page ::selection {
  background: var(--procos-cana-600);
  color: #fff;
}

.login-shell {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  max-width: 64rem;
  margin: 0 auto;
}

.login-shell__glow,
.login-frame__seal,
.login-frame__hero,
.login-panel__brand {
  display: none;
}

.login-frame {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
}

.login-panel {
  position: relative;
  z-index: 2;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  margin-top: -1.75rem;
  padding: 0 1.25rem 2rem;
}

@media (min-width: 640px) {
  .login-panel {
    padding-inline: 2rem;
  }
}

/* ---------- Escritorio ---------- */
@media (min-width: 1024px) {
  .login-page {
    justify-content: center;
    padding: 2.5rem 1.5rem;
    background: var(--procos-zafra-sand);
  }

  .login-shell {
    flex: initial;
  }

  .login-shell__glow {
    position: absolute;
    bottom: -1.5rem;
    left: 50%;
    display: block;
    width: 75%;
    height: 3rem;
    border-radius: 9999px;
    background: rgb(245 158 11 / 0.2);
    filter: blur(40px);
    transform: translateX(-50%);
    pointer-events: none;
  }

  .login-frame {
    display: grid;
    flex: initial;
    grid-template-columns: 1fr 1fr;
    min-height: 600px;
    overflow: hidden;
    border: 4px solid var(--procos-cana-950);
    border-radius: var(--procos-radius-xl);
    background: #fff;
    box-shadow: 0 25px 50px -12px rgb(13 35 22 / 0.15);
  }

  .login-frame__mobile-header {
    display: none;
  }

  .login-frame__seal {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 3;
    display: flex;
    transform: translate(-50%, -50%);
  }

  .login-frame__hero {
    display: flex;
  }

  .login-panel {
    margin-top: 0;
    padding: 3.5rem;
    background: #fff;
  }

  .login-panel__brand {
    display: flex;
  }
}
</style>
