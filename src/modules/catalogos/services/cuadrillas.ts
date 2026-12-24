import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface Cuadrilla {
  idCuadrilla: number
  codigoIngenio: number
  descripcion: string
  idConsecutivoInicial: number
}

export interface ZonaMuestreo {
  idZona: number
  zona: string | null
}

export async function getCuadrillas(): Promise<Cuadrilla[]> {
  const { data } = await api.get<RespuestaAPI<Cuadrilla[]>>('/cuadrillas')
  return data.result
}

export async function insertCuadrilla(
  cuadrilla: Omit<Cuadrilla, 'idCuadrilla'>,
): Promise<Cuadrilla> {
  const { data } = await api.post<RespuestaAPI<Cuadrilla>>('/cuadrillas', cuadrilla)
  return data.result
}

export async function updateCuadrilla(idCuadrilla: number, cuadrilla: Cuadrilla): Promise<void> {
  await api.put(`/cuadrillas/${idCuadrilla}`, cuadrilla)
}

/** Elimina también la relación con sus zonas. */
export async function deleteCuadrilla(idCuadrilla: number): Promise<void> {
  await api.delete(`/cuadrillas/${idCuadrilla}`)
}

export async function getZonas(idCuadrilla: number): Promise<ZonaMuestreo[]> {
  const { data } = await api.get<RespuestaAPI<ZonaMuestreo[]>>(`/cuadrillas/${idCuadrilla}/zonas`)
  return data.result
}

/** Zonas que todavía no pertenecen a ninguna cuadrilla. */
export async function getZonasDisponibles(): Promise<ZonaMuestreo[]> {
  const { data } = await api.get<RespuestaAPI<ZonaMuestreo[]>>('/cuadrillas/zonas-disponibles')
  return data.result
}

export async function insertZona(
  idCuadrilla: number,
  zona: Pick<ZonaMuestreo, 'idZona'>,
): Promise<ZonaMuestreo> {
  const { data } = await api.post<RespuestaAPI<ZonaMuestreo>>(
    `/cuadrillas/${idCuadrilla}/zonas`,
    zona,
  )
  return data.result
}

export async function deleteZona(idCuadrilla: number, idZona: number): Promise<void> {
  await api.delete(`/cuadrillas/${idCuadrilla}/zonas/${idZona}`)
}

export async function asignarCuadrillasPorZona(): Promise<void> {
  await api.post('/cuadrillas/asignar-por-zona')
}
