import type { RouteComponent } from 'vue-router'
import type { AuthUser } from '@/stores/session'

/** Quién puede ver un menú y entrar a sus opciones. Lo que no se indica no restringe. */
export interface ReglaAcceso {
  /** `IdRol` permitidos. */
  roles?: number[]
  /** `IdIngenio` permitidos. */
  ingenios?: number[]
}

/** La opción puede llevar su propia regla de acceso, además de la de su menú. */
export interface OpcionMenu extends ReglaAcceso {
  /** Nombre de la ruta. */
  name: string
  titulo: string
  path: string
  /** Subtítulo dentro del submenú (los grupos de la cinta del sistema anterior). */
  grupo?: string
  /** Vista de la opción. Sin ella se muestra la pantalla "en construcción". */
  component?: () => Promise<RouteComponent>
}

export interface Menu extends ReglaAcceso {
  id: string
  titulo: string
  /** Icono de DevExtreme (`dx-icon-*`) o propio de `styles/procos-icons.css`. */
  icono: string
  opciones: OpcionMenu[]
}

/** Menú de PROCOS. Al agregar una opción aquí se crean también su ruta y su entrada en el buscador. */
export const MENU: Menu[] = [
  {
    id: 'catalogos',
    titulo: 'Catálogos',
    icono: 'folder',
    roles: [1, 2], // Administrador y Jefe de laboratorio; la API valida los mismos
    opciones: [
      {
        name: 'datos-control',
        titulo: 'Datos de control',
        path: '/inicio/catalogos/datos-control',
        component: () => import('@/modules/catalogos/views/DatosControlView.vue'),
      },
      {
        name: 'variedades',
        titulo: 'Variedades',
        path: '/inicio/catalogos/variedades',
        component: () => import('@/modules/catalogos/views/VariedadesView.vue'),
      },
      {
        name: 'comisariados-ejidales',
        titulo: 'Comisariados Ejidales',
        path: '/inicio/catalogos/comisariados-ejidales',
        component: () => import('@/modules/catalogos/views/ComisariadosEjidalesView.vue'),
      },
      {
        name: 'calendario',
        titulo: 'Calendario',
        path: '/inicio/catalogos/calendario',
        component: () => import('@/modules/catalogos/views/CalendarioView.vue'),
      },
      {
        name: 'cuotas-por-frente',
        titulo: 'Cuotas por Frente',
        path: '/inicio/catalogos/cuotas-por-frente',
        component: () => import('@/modules/catalogos/views/CuotasFrenteView.vue'),
      },
      {
        name: 'cuadrillas-muestreo',
        titulo: 'Cuadrillas (Brigadas) de muestreo',
        path: '/inicio/catalogos/cuadrillas-muestreo',
        component: () => import('@/modules/catalogos/views/CuadrillasView.vue'),
      },
    ],
  },
  {
    id: 'cosecha',
    titulo: 'Cosecha',
    icono: 'event',
    opciones: [
      {
        name: 'muestreos',
        titulo: 'Muestreos',
        path: '/inicio/cosecha/muestreos',
        grupo: 'Programación de Cosecha',
      },
      {
        name: 'programa-optimo',
        titulo: 'Óptimo',
        path: '/inicio/cosecha/optimo',
        grupo: 'Programación de Cosecha',
      },
      {
        name: 'programa-temporal',
        titulo: 'Temporal',
        path: '/inicio/cosecha/temporal',
        grupo: 'Programación de Cosecha',
      },
      {
        name: 'programa-definitivo',
        titulo: 'Definitivo',
        path: '/inicio/cosecha/definitivo',
        grupo: 'Programación de Cosecha',
      },
    ],
  },
  {
    id: 'analisis',
    titulo: 'Análisis',
    icono: 'chart',
    roles: [1, 2, 4], // Administrador, Jefe y Auxiliar de laboratorio; la API valida los mismos
    opciones: [
      {
        name: 'captura-analisis',
        titulo: 'Captura de Análisis',
        path: '/inicio/analisis/captura',
        grupo: 'Muestreos',
        ingenios: [15, 16, 17, 40, 50, 70, 80, 90], // Los demás se agregan al validar sus cálculos
        component: () => import('@/modules/analisis/views/CapturaAnalisisView.vue'),
      },
      {
        name: 'detalle-analisis',
        titulo: 'Detalle Análisis',
        path: '/inicio/analisis/detalle',
        grupo: 'Muestreos',
        component: () => import('@/modules/analisis/views/DetalleAnalisisView.vue'),
      },
      {
        name: 'resultados-analiticos',
        titulo: 'Resultados Analíticos',
        path: '/inicio/analisis/resultados-analiticos',
        grupo: 'Reportes',
        component: () => import('@/modules/analisis/views/ResultadosAnaliticosView.vue'),
      },
    ],
  },
  {
    id: 'riegos',
    titulo: 'Riegos',
    icono: 'gota',
    ingenios: [70, 80],
    opciones: [
      {
        name: 'suspension-riegos',
        titulo: 'Suspensión de Riegos',
        path: '/inicio/riegos/suspension',
      },
      {
        name: 'administracion-suspension-riegos',
        titulo: 'Administración Suspensión de Riegos',
        path: '/inicio/riegos/administracion-suspension',
      },
    ],
  },
  {
    id: 'herramientas',
    titulo: 'Herramientas',
    icono: 'preferences',
    opciones: [
      {
        name: 'agregar-parcelas',
        titulo: 'Agregar Parcelas Nuevas',
        path: '/inicio/herramientas/agregar-parcelas',
        grupo: 'Opciones',
        roles: [1, 2], // Administrador y Jefe de laboratorio; la API valida los mismos
        component: () => import('@/modules/herramientas/views/AgregarParcelasView.vue'),
      },
      {
        name: 'publicacion-indicadores',
        titulo: 'Publicación Indicadores',
        path: '/inicio/herramientas/publicacion-indicadores',
        grupo: 'Opciones',
      },
      {
        name: 'inicializar-zafra',
        titulo: 'Inicializar Zafra',
        path: '/inicio/herramientas/inicializar-zafra',
        grupo: 'Opciones',
      },
    ],
  },
]

function permite(permitidos: number[] | undefined, id: number | null | undefined): boolean {
  return !permitidos || (id != null && permitidos.includes(id))
}

export function tieneAcceso(regla: ReglaAcceso, user: AuthUser | null): boolean {
  return permite(regla.roles, user?.idRol) && permite(regla.ingenios, user?.idIngenio)
}

/** Menús con las opciones que puede usar el usuario; sin opciones, el menú no se muestra. */
export function menusPermitidos(user: AuthUser | null): Menu[] {
  return MENU.filter((menu) => tieneAcceso(menu, user))
    .map((menu) => ({
      ...menu,
      opciones: menu.opciones.filter((opcion) => tieneAcceso(opcion, user)),
    }))
    .filter((menu) => menu.opciones.length > 0)
}
