import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { setSessionExpiredHandler } from '@/api/http'
import { MENU } from '@/config/menu'
import { useAuth } from '@/modules/login/composables/useAuth'

declare module 'vue-router' {
  interface RouteMeta {
    /** Ruta accesible sin sesión. */
    public?: boolean
    requiresAuth?: boolean
    /** Título que muestra el encabezado. */
    title?: string
    /** Menú al que pertenece la opción. */
    menu?: string
  }
}

const menuRoutes: RouteRecordRaw[] = MENU.flatMap((menu) =>
  menu.opciones.map((opcion) => ({
    path: opcion.path,
    name: opcion.name,
    component: opcion.component ?? (() => import('@/modules/inicio/views/EnConstruccionView.vue')),
    meta: { title: opcion.titulo, menu: menu.titulo },
  })),
)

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
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'inicio',
          component: () => import('@/modules/inicio/views/InicioView.vue'),
          meta: { title: 'Inicio' },
        },
        ...menuRoutes,
        {
          path: '/inicio/control',
          name: 'control',
          component: () => import('@/modules/control/views/ControlView.vue'),
          meta: { title: 'Control' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'inicio' },
    },
  ],
})

// Guard: espera a que se resuelva la sesión (redirect de Azure o cookie de refresh) y luego decide.
router.beforeEach(async (to) => {
  const auth = useAuth()
  await auth.init()

  if (!to.meta.public && !auth.isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isAuthenticated.value) {
    return auth.consumeReturnTo() ?? { path: '/inicio' }
  }
})

// Si la sesión muere a mitad de uso (refresh rechazado), vuelve al login conservando la ruta actual.
setSessionExpiredHandler(() => {
  const current = router.currentRoute.value
  if (current.name !== 'login') {
    void router.push({ name: 'login', query: { redirect: current.fullPath } })
  }
})

export default router
