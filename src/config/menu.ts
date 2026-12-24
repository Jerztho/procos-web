import type { RouteComponent } from 'vue-router'

export interface OpcionMenu {
  /** Nombre de la ruta. */
  name: string
  titulo: string
  path: string
  /** Subtítulo dentro del submenú (los grupos de la cinta del sistema anterior). */
  grupo?: string
  /** Vista de la opción. Sin ella se muestra la pantalla "en construcción". */
  component?: () => Promise<RouteComponent>
}

export interface Menu {
  id: string
  titulo: string
  /** Icono de DevExtreme (`dx-icon-*`). */
  icono: string
  /** `IdRol` que pueden ver el menú y entrar a sus opciones. Sin él, cualquiera con sesión. */
  roles?: number[]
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
    opciones: [
      {
        name: 'captura-analisis',
        titulo: 'Captura de Análisis',
        path: '/inicio/analisis/captura',
        grupo: 'Muestreos',
      },
      {
        name: 'detalle-analisis',
        titulo: 'Detalle Análisis',
        path: '/inicio/analisis/detalle',
        grupo: 'Muestreos',
      },
      {
        name: 'resultados-analiticos',
        titulo: 'Resultados Analíticos',
        path: '/inicio/analisis/resultados-analiticos',
        grupo: 'Reportes',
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

export function tieneAcceso(
  roles: number[] | undefined,
  idRol: number | null | undefined,
): boolean {
  return !roles || (idRol != null && roles.includes(idRol))
}
