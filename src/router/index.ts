import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/modules/login/composables/useAuth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'login' } },
    { path: '', redirect: { name: 'login' } },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/modules/login/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/inicio',
      name: 'inicio',
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '/inicio/control',
          name: 'control',
          component: () => import('@/modules/control/views/ControlView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'inicio' },
    },
  ],
})

//guard
router.beforeEach((to) => {
  const { isAuthenticated } = useAuth()
  if (!to.meta.public && !isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && isAuthenticated.value) {
    return { path: '/inicio' }
  }
})

export default router
