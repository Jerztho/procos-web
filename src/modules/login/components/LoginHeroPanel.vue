<script setup lang="ts">
import { ref } from 'vue'
import caneEmblemUrl from '@/assets/illustrations/cane-emblem.svg'
import { APP_INFO } from '@/config/app'

defineProps<{ backgroundImage?: string }>()

const imageFailed = ref(false)
</script>

<template>
  <section class="hero" aria-label="Identidad visual PROCOS">
    <img
      v-if="backgroundImage && !imageFailed"
      :src="backgroundImage"
      class="hero__photo"
      alt=""
      @error="imageFailed = true"
    />
    <div class="hero__vignette" />

    <img
      :src="caneEmblemUrl"
      class="hero__emblem"
      alt="Ilustración de tallos de caña de azúcar al amanecer"
      draggable="false"
    />

    <div class="hero__status">
      <span class="hero__pulse">
        <span class="hero__pulse-ring" />
        <span class="hero__pulse-dot" />
      </span>
      <span class="hero__status-text">Zafra {{ APP_INFO.zafra.long }}</span>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 2rem;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    var(--procos-cana-900),
    var(--procos-cana-800),
    var(--procos-cana-950)
  );
}

.hero__photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
  mix-blend-mode: luminosity;
  transform: scale(1.05);
  pointer-events: none;
  user-select: none;
}

.hero__vignette {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgb(13 35 22 / 0.8),
    rgb(26 63 40 / 0.4),
    rgb(13 35 22 / 0.55)
  );
  pointer-events: none;
}

.hero__emblem {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 360px;
  height: auto;
  filter: drop-shadow(0 25px 25px rgb(0 0 0 / 0.15));
  user-select: none;
}

.hero__status {
  position: absolute;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.875rem;
  border: 1px solid rgb(255 255 255 / 0.4);
  border-radius: var(--procos-radius-md);
  background: rgb(255 255 255 / 0.95);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}

.hero__status-text {
  font-size: 0.6875rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--procos-cana-950);
}

.hero__pulse {
  position: relative;
  display: flex;
  width: 0.625rem;
  height: 0.625rem;
}

.hero__pulse-ring,
.hero__pulse-dot {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
}

.hero__pulse-ring {
  background: var(--procos-emerald-500);
  opacity: 0.75;
  animation: hero-ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
}

.hero__pulse-dot {
  background: var(--procos-emerald-600);
}

@keyframes hero-ping {
  75%,
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__pulse-ring {
    animation: none;
  }
}
</style>
