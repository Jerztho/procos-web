<script setup lang="ts">
import IconProcosLogo from '@/modules/login/components/icons/IconProcosLogo.vue'
import ShapeLeaf from '@/modules/login/components/icons/ShapeLeaf.vue'
import ShapeWave from '@/modules/login/components/icons/ShapeWave.vue'
import { APP_INFO } from '@/config/app'
</script>

<template>
  <header class="mobile-header">
    <ShapeLeaf class="mobile-header__leaf" />

    <div class="mobile-header__inner">
      <div class="mobile-header__brand">
        <div class="mobile-header__mark">
          <IconProcosLogo class="mobile-header__icon" />
        </div>
        <div>
          <h1 class="mobile-header__title">{{ APP_INFO.name }}</h1>
          <p class="mobile-header__subtitle">{{ APP_INFO.fullName }}</p>
        </div>
      </div>
      <span class="mobile-header__badge">ZAFRA {{ APP_INFO.zafra.short }}</span>
    </div>

    <ShapeWave class="mobile-header__wave" />
  </header>
</template>

<style scoped>
.mobile-header {
  position: relative;
  overflow: hidden;
  padding: 2rem 1.5rem 4rem;
  color: #fff;
  background: linear-gradient(
    135deg,
    var(--procos-cana-900),
    var(--procos-cana-800),
    var(--procos-cana-700)
  );
}

.mobile-header__leaf {
  position: absolute;
  top: -1rem;
  right: -1.5rem;
  width: 10rem;
  height: 10rem;
  color: rgb(63 150 92 / 0.2); /* cana-500 / 20% */
  pointer-events: none;
}

.mobile-header__inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 28rem;
  margin: 0 auto 1rem;
}

.mobile-header__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.mobile-header__mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid rgb(255 255 255 / 0.2);
  border-radius: var(--procos-radius-md);
  background: rgb(255 255 255 / 0.15);
  backdrop-filter: blur(4px);
}

.mobile-header__icon {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--procos-cana-200);
}

.mobile-header__title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.025em;
}

.mobile-header__subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.75rem;
  color: var(--procos-cana-200);
}

.mobile-header__badge {
  padding: 0.25rem 0.625rem;
  border: 1px solid rgb(100 178 125 / 0.3);
  border-radius: 9999px;
  background: rgb(13 35 22 / 0.5);
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.025em;
  color: var(--procos-emerald-300);
}

.mobile-header__wave {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2rem;
  color: var(--procos-zafra-cream);
}
</style>
