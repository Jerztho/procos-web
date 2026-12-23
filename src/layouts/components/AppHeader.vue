<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { DxButton } from 'devextreme-vue/button'
import MenuSearch from './MenuSearch.vue'
import { useLayoutStore } from '@/stores/layout'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const layout = useLayoutStore()
const { menuVisible } = storeToRefs(layout)
const { user } = storeToRefs(useSessionStore())

const toggleHint = computed(() => (menuVisible.value ? 'Contraer menú' : 'Expandir menú'))
const toggleAttr = computed(() => ({
  class: 'header__toggle',
  'aria-label': toggleHint.value,
  'aria-expanded': String(menuVisible.value),
  'aria-controls': 'app-sidebar',
}))

const userName = computed(() => user.value?.name ?? '')
const initials = computed(() =>
  userName.value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join(''),
)
</script>

<template>
  <header class="header">
    <DxButton
      icon="menu"
      styling-mode="text"
      :hint="toggleHint"
      :element-attr="toggleAttr"
      @click="layout.toggleMenu"
    />

    <div class="header__heading">
      <span v-if="route.meta.menu" class="header__menu">{{ route.meta.menu }}</span>
      <h1 class="header__title">{{ route.meta.title }}</h1>
    </div>

    <MenuSearch class="header__search" />

    <div v-if="userName" class="header__user" :title="userName">
      <span class="header__user-name">{{ userName }}</span>
      <span class="header__avatar" aria-hidden="true">{{ initials }}</span>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.header__toggle.dx-button {
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 9999px;
  background: #fff;
}

.header__toggle.dx-button.dx-state-hover {
  background: var(--procos-cana-100);
}

.header__heading {
  flex: 1;
  min-width: 0;
}

.header__menu {
  display: block;
  color: var(--procos-slate-600);
  font-size: 0.75rem;
}

.header__title {
  margin: 0;
  color: var(--procos-cana-950);
  font-size: 1.25rem;
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.header__search {
  order: 1;
  flex-basis: 100%;
}

.header__user {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.header__user-name {
  display: none;
  max-width: 14rem;
  overflow: hidden;
  color: var(--procos-cana-950);
  font-size: 0.8125rem;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header__avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 9999px;
  background: var(--procos-cana-950);
  color: #fff;
  font-size: 0.875rem;
  font-weight: 600;
}

@media (min-width: 1024px) {
  .header__title {
    font-size: 1.625rem;
  }

  .header__search {
    order: 0;
    flex: 0 0 18rem;
  }

  .header__user-name {
    display: block;
  }
}
</style>
