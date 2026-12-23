<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { DxSelectBox } from 'devextreme-vue/select-box'
import { useMenu } from '@/composables/useMenu'

const router = useRouter()
const menus = useMenu()
const selected = ref<string | null>(null)

/** Permite encontrar "Análisis" escribiendo "analisis". */
function sinAcentos(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

const opciones = computed(() =>
  menus.value.flatMap((menu) =>
    menu.opciones.map((opcion) => ({
      name: opcion.name,
      titulo: opcion.titulo,
      menu: menu.titulo,
      busqueda: sinAcentos(`${menu.titulo} ${opcion.titulo}`),
    })),
  ),
)

async function onValueChanged({ value }: { value?: string | null }): Promise<void> {
  if (!value) return
  await router.push({ name: value })
  selected.value = null
}
</script>

<template>
  <div class="menu-search">
    <i class="dx-icon dx-icon-search menu-search__icon" aria-hidden="true" />
    <DxSelectBox
      v-model:value="selected"
      class="menu-search__box"
      :data-source="opciones"
      value-expr="name"
      display-expr="titulo"
      :search-enabled="true"
      :search-expr="['titulo', 'menu', 'busqueda']"
      :show-drop-down-button="false"
      :input-attr="{ 'aria-label': 'Buscar en el menú' }"
      placeholder="Buscar en el menú"
      styling-mode="outlined"
      label-mode="hidden"
      item-template="opcion"
      @value-changed="onValueChanged"
    >
      <template #opcion="{ data }">
        <div class="menu-search__option">
          {{ data.titulo }}
          <small>{{ data.menu }}</small>
        </div>
      </template>
    </DxSelectBox>
  </div>
</template>

<style scoped>
.menu-search {
  display: flex;
  align-items: center;
  height: 2.75rem;
  padding: 0 0.5rem 0 1rem;
  border-radius: 9999px;
  background: #fff;
}

.menu-search:focus-within {
  box-shadow: inset 0 0 0 2px var(--dx-color-primary);
}

.menu-search__icon {
  color: var(--procos-cana-950);
  font-size: 1.125rem;
}

.menu-search__box {
  flex: 1;
  min-width: 0;
}

/* La cápsula blanca ya hace de borde del editor. */
.menu-search__box.dx-texteditor,
.menu-search__box.dx-texteditor::before,
.menu-search__box.dx-texteditor::after {
  border: 0;
  background: none;
  box-shadow: none;
}

.menu-search__option {
  display: flex;
  flex-direction: column;
  white-space: normal;
}

.menu-search__option small {
  color: var(--procos-slate-500);
}
</style>
