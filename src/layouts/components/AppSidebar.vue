<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { DxPopover } from 'devextreme-vue/popover'
import IconProcosLogo from '@/modules/login/components/icons/IconProcosLogo.vue'
import IconLogout from './icons/IconLogout.vue'
import SidebarSubmenu from './SidebarSubmenu.vue'
import { APP_INFO } from '@/config/app'
import { useMenu } from '@/composables/useMenu'
import type { Menu } from '@/config/menu'
import { useLayoutStore } from '@/stores/layout'

defineProps<{ loggingOut?: boolean }>()
const emit = defineEmits<{ logout: [] }>()

const route = useRoute()
const layout = useLayoutStore()
const menus = useMenu()
const { compact, mobileOpen } = storeToRefs(layout)

const activeMenuId = computed(
  () => menus.value.find((menu) => menu.opciones.some((opcion) => opcion.name === route.name))?.id,
)

/** Submenú desplegado cuando el menú está completo. */
const openMenuId = ref<string>()
/** Submenú flotante cuando el menú está colapsado. */
const flyoutMenu = ref<Menu>()
const flyoutVisible = ref(false)

watch(
  () => route.name,
  () => {
    openMenuId.value = activeMenuId.value
    flyoutVisible.value = false
    layout.closeMobileMenu()
  },
  { immediate: true },
)
watch(compact, () => (flyoutVisible.value = false))

function isExpanded(menu: Menu): boolean {
  return compact.value
    ? flyoutVisible.value && flyoutMenu.value?.id === menu.id
    : openMenuId.value === menu.id
}

function onMenuClick(menu: Menu): void {
  if (!compact.value) {
    openMenuId.value = openMenuId.value === menu.id ? undefined : menu.id
    return
  }
  const alreadyOpen = isExpanded(menu)
  flyoutMenu.value = menu
  flyoutVisible.value = !alreadyOpen
}
</script>

<template>
  <aside
    id="app-sidebar"
    class="sidebar"
    :class="{ 'sidebar--compact': compact, 'sidebar--open': mobileOpen }"
  >
    <RouterLink :to="{ name: 'inicio' }" class="sidebar__brand" :aria-label="APP_INFO.name">
      <span class="sidebar__logo"><IconProcosLogo /></span>
      <span class="sidebar__label sidebar__brand-text">
        <strong>{{ APP_INFO.name }}</strong>
        <small>{{ APP_INFO.fullName }}</small>
      </span>
    </RouterLink>

    <nav class="sidebar__nav" aria-label="Menú principal">
      <p class="sidebar__caption">Menú</p>

      <RouterLink
        :to="{ name: 'inicio' }"
        class="sidebar__item"
        :class="{ 'sidebar__item--active': route.name === 'inicio' }"
        :title="compact ? 'Inicio' : undefined"
      >
        <span class="sidebar__icon"><i class="dx-icon dx-icon-home" aria-hidden="true" /></span>
        <span class="sidebar__label">Inicio</span>
      </RouterLink>

      <div v-for="menu in menus" :key="menu.id">
        <button
          :id="`menu-${menu.id}`"
          type="button"
          class="sidebar__item"
          :class="{ 'sidebar__item--active': activeMenuId === menu.id }"
          :title="compact ? menu.titulo : undefined"
          :aria-expanded="isExpanded(menu)"
          @click="onMenuClick(menu)"
        >
          <span class="sidebar__icon">
            <i class="dx-icon" :class="`dx-icon-${menu.icono}`" aria-hidden="true" />
          </span>
          <span class="sidebar__label">{{ menu.titulo }}</span>
          <i
            class="dx-icon dx-icon-chevronright sidebar__chevron"
            :class="{ 'sidebar__chevron--open': isExpanded(menu) }"
            aria-hidden="true"
          />
        </button>
        <SidebarSubmenu
          v-if="!compact && openMenuId === menu.id"
          class="sidebar__submenu"
          :opciones="menu.opciones"
          @navigate="layout.closeMobileMenu"
        />
      </div>
    </nav>

    <button
      type="button"
      class="sidebar__item sidebar__logout"
      :title="compact ? 'Cerrar sesión' : undefined"
      :disabled="loggingOut"
      @click="emit('logout')"
    >
      <span class="sidebar__icon"><IconLogout /></span>
      <span class="sidebar__label">Cerrar sesión</span>
    </button>

    <DxPopover
      v-model:visible="flyoutVisible"
      :target="flyoutMenu ? `#menu-${flyoutMenu.id}` : undefined"
      position="right"
      :width="260"
      :show-title="false"
      :hide-on-outside-click="true"
    >
      <template #content>
        <div v-if="flyoutMenu">
          <p class="flyout__title">{{ flyoutMenu.titulo }}</p>
          <SidebarSubmenu :opciones="flyoutMenu.opciones" @navigate="flyoutVisible = false" />
        </div>
      </template>
    </DxPopover>
  </aside>
</template>

<style scoped>
.sidebar {
  --item-size: 2.75rem;

  display: flex;
  flex-direction: column;
  width: 17rem;
  padding: 0.75rem;
  overflow: hidden;
  border-radius: var(--procos-radius-xl);
  background: #fff;
  transition: width 0.2s ease;
}

.sidebar__brand {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.75rem;
  border-radius: 9999px;
  color: var(--procos-cana-950);
  text-decoration: none;
}

.sidebar__logo,
.sidebar__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: var(--item-size);
  height: var(--item-size);
  border-radius: 9999px;
}

.sidebar__logo {
  background: var(--procos-cana-950);
  color: #fff;
  font-size: 1.625rem;
}

.sidebar__icon,
.sidebar__icon .dx-icon {
  font-size: 1.25rem;
}

.sidebar__label {
  white-space: nowrap;
}

.sidebar__brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.sidebar__brand-text small {
  color: var(--procos-slate-500);
  font-size: 0.6875rem;
}

.sidebar__nav {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.25rem;
  min-height: 0;
  margin: 1.25rem 0 0.75rem;
  overflow: hidden auto;
  scrollbar-width: none;
}

.sidebar__caption {
  margin: 0 0 0.25rem;
  padding-left: 0.75rem;
  color: var(--procos-slate-500);
  font-size: 0.75rem;
  font-weight: 500;
}

.sidebar__item {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: none;
  color: var(--procos-cana-950);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.sidebar__item:hover {
  background: var(--procos-cana-100);
}

.sidebar__item:focus-visible,
.sidebar__brand:focus-visible {
  outline: 2px solid var(--dx-color-primary);
  outline-offset: -2px;
}

.sidebar__item--active,
.sidebar__item--active:hover {
  background: var(--dx-color-primary);
  color: #fff;
}

.sidebar__item--active:focus-visible {
  outline-color: #fff;
  outline-offset: -4px;
}

.sidebar__chevron {
  margin: 0 1rem 0 auto;
  font-size: 1rem;
  transition: transform 0.2s;
}

.sidebar__chevron--open {
  transform: rotate(90deg);
}

.sidebar__submenu {
  margin: 0.25rem 0 0.5rem 1.375rem;
  padding-left: 0.75rem;
  border-left: 1px solid var(--procos-cana-200);
}

.sidebar__logout .sidebar__icon {
  background: var(--dx-color-danger);
  color: #fff;
}

.sidebar__logout .sidebar__label {
  margin-left: 0.5rem;
}

.sidebar__logout:disabled {
  opacity: 0.6;
  cursor: default;
}

.flyout__title {
  margin: 0 0 0.5rem;
  padding-inline: 0.75rem;
  color: var(--procos-cana-950);
  font-family: var(--procos-font);
  font-size: 0.9375rem;
  font-weight: 600;
}

/* ---------- Colapsado ---------- */
.sidebar--compact {
  width: calc(var(--item-size) + 1.5rem);
}

.sidebar--compact .sidebar__label,
.sidebar--compact .sidebar__chevron {
  display: none;
}

.sidebar--compact .sidebar__caption {
  padding: 0;
  text-align: center;
}

/* ---------- Móvil: panel sobre el contenido ---------- */
@media (max-width: 1023.98px) {
  .sidebar {
    position: fixed;
    inset: 0.75rem auto 0.75rem 0.75rem;
    z-index: 20;
    max-width: calc(100vw - 1.5rem);
    visibility: hidden;
    transform: translateX(-110%);
    transition:
      transform 0.2s ease,
      visibility 0.2s;
  }

  .sidebar--open {
    visibility: visible;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar,
  .sidebar__chevron {
    transition: none;
  }
}
</style>
