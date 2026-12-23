<script setup lang="ts">
import type { OpcionMenu } from '@/config/menu'

const props = defineProps<{ opciones: OpcionMenu[] }>()
const emit = defineEmits<{ navigate: [] }>()

/** El subtítulo se muestra solo en la primera opción de cada grupo. */
function iniciaGrupo(index: number): boolean {
  const grupo = props.opciones[index]?.grupo
  return !!grupo && grupo !== props.opciones[index - 1]?.grupo
}
</script>

<template>
  <ul class="submenu">
    <template v-for="(opcion, index) in opciones" :key="opcion.name">
      <li v-if="iniciaGrupo(index)" class="submenu__group">{{ opcion.grupo }}</li>
      <li>
        <RouterLink :to="{ name: opcion.name }" class="submenu__link" @click="emit('navigate')">
          {{ opcion.titulo }}
        </RouterLink>
      </li>
    </template>
  </ul>
</template>

<style scoped>
.submenu {
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--procos-font);
}

.submenu__group {
  padding: 0.5rem 0.75rem 0.25rem;
  color: var(--procos-slate-500);
  font-size: 0.6875rem;
  font-weight: 600;
}

.submenu__link {
  display: block;
  padding: 0.5rem 0.75rem;
  border-radius: var(--procos-radius-md);
  color: var(--procos-slate-600);
  font-size: 0.8125rem;
  line-height: 1.3;
  text-decoration: none;
  transition: background-color 0.15s;
}

.submenu__link:hover {
  background: var(--procos-cana-50);
  color: var(--procos-cana-900);
}

.submenu__link:focus-visible {
  outline: 2px solid var(--dx-color-primary);
  outline-offset: -2px;
}

.submenu__link.router-link-active {
  background: var(--procos-cana-100);
  color: var(--dx-color-primary);
  font-weight: 600;
}
</style>
