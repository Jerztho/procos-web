<template>
  <section class="pending">
    <i class="dx-icon dx-icon-toolbox pending__icon" aria-hidden="true" />
    <h2 class="pending__title">Pantalla en construcción</h2>
    <p class="pending__text">Esta opción todavía no se ha migrado del sistema anterior.</p>
  </section>
</template>

<style scoped>
.pending {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 16rem;
  padding: 1.5rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
  text-align: center;
}

.pending__icon {
  color: var(--dx-color-primary);
  font-size: 2.5rem;
}

.pending__title {
  margin: 1rem 0 0.25rem;
  color: var(--procos-cana-950);
  font-size: 1.125rem;
  font-weight: 600;
}

.pending__text {
  margin: 0;
  color: var(--procos-slate-600);
  font-size: 0.875rem;
}
</style>
