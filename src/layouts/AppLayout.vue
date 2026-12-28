<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import AppHeader from './components/AppHeader.vue'
import AppSidebar from './components/AppSidebar.vue'
import { useAuth } from '@/modules/login/composables/useAuth'
import { useLayoutStore } from '@/stores/layout'
import { showToast } from '@/utils/notify'

const router = useRouter()
const { logout } = useAuth()
const layout = useLayoutStore()
const { mobileOpen } = storeToRefs(layout)
const loggingOut = ref(false)

async function onLogout(): Promise<void> {
  loggingOut.value = true
  try {
    await logout()
    await router.push({ name: 'login' })
  } catch (error) {
    console.error(error)
    showToast('No se pudo cerrar la sesión. Intenta de nuevo.', 'error')
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <div class="layout" @keydown.esc="layout.closeMobileMenu">
    <AppSidebar :logging-out="loggingOut" @logout="onLogout" />
    <div v-if="mobileOpen" class="layout__backdrop" @click="layout.closeMobileMenu" />

    <div class="layout__main">
      <AppHeader />
      <main class="layout__content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.layout {
  position: fixed;
  inset: 0;
  display: flex;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--procos-cana-100);
  color: var(--procos-slate-800);
  font-family: var(--procos-font);
  -webkit-font-smoothing: antialiased;
}

.layout,
.layout :deep(*),
.layout :deep(*::before),
.layout :deep(*::after) {
  box-sizing: border-box;
}

.layout__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
}

.layout__content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border-radius: var(--procos-radius-lg);
}

.layout__backdrop {
  position: fixed;
  inset: 0;
  z-index: 10;
  background: rgb(13 35 22 / 0.45);
}
</style>
