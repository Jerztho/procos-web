<script setup lang="ts">
import { useMenu } from '@/composables/useMenu'

const menus = useMenu()
</script>

<template>
  <div class="inicio">
    <section v-for="menu in menus" :key="menu.id" class="inicio__card">
      <h2 class="inicio__title">
        <span class="inicio__icon">
          <i class="dx-icon" :class="`dx-icon-${menu.icono}`" aria-hidden="true" />
        </span>
        {{ menu.titulo }}
      </h2>
      <RouterLink
        v-for="opcion in menu.opciones"
        :key="opcion.name"
        :to="{ name: opcion.name }"
        class="inicio__link"
      >
        {{ opcion.titulo }}
        <i class="dx-icon dx-icon-chevronright" aria-hidden="true" />
      </RouterLink>
    </section>
  </div>
</template>

<style scoped>
.inicio {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 0.75rem;
}

.inicio__card {
  padding: 1.25rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
}

.inicio__title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 0 0.75rem;
  color: var(--procos-cana-950);
  font-size: 1rem;
  font-weight: 600;
}

.inicio__icon {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 9999px;
  background: var(--procos-cana-100);
  color: var(--dx-color-primary);
}

.inicio__icon .dx-icon {
  font-size: 1.25rem;
}

.inicio__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.625rem 0.5rem;
  border-bottom: 1px dashed var(--procos-slate-200);
  color: var(--procos-slate-600);
  font-size: 0.875rem;
  text-decoration: none;
}

.inicio__link:last-child {
  border-bottom: 0;
}

.inicio__link:hover {
  color: var(--dx-color-primary);
}

.inicio__link:focus-visible {
  outline: 2px solid var(--dx-color-primary);
  outline-offset: -2px;
}
</style>
