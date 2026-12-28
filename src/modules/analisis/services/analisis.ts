import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface ConfiguracionAnalisis {
  razonSocial: string | null
  idZafra: number
  pesoAgua: number
  pesoMuestra: number
}

export interface ParcelaAnalisis {
  idParcela: number
  /** El que le toca al siguiente análisis de la parcela. */
  consecutivo: number
  idEntidad: number | null
  productor: string | null
  idPotrero: number | null
  lote: string | null
  idVariedad: number | null
  variedad: string | null
  idZona: number | null
  zona: string | null
  factorFibra: number
  /** Ya está en programa y/o entregando caña: no admite más análisis ni cambios. */
  bloqueada: boolean
}

/** Lecturas con las que la base calcula los resultados. */
export interface LecturasAnalisis {
  brix: number | null
  temperatura: number | null
  pol: number | null
  mililitrosGastados: number | null
  pesoFibraSeca: number | null
  pesoSecoMuestra: number | null
  pesoAgua: number | null
  pesoMuestra: number | null
}

export interface ResultadoAnalisis {
  brix: number | null
  sacarosa: number | null
  pureza: number | null
  reductores: number | null
  fibra: number | null
  humedad: number | null
  indiceMadurez: number | null
  composicion: number | null
  /** La pol y el brix no existen en las tablas. Sin resultados, falta mandar `sacarosaManual`. */
  polFueraDeTabla: boolean
}

export interface AnalisisCaptura extends LecturasAnalisis {
  sacarosaManual?: number | null
  idParcela: number | null
  numeroMuestra: number | null
  /** Solo la fecha: `yyyy-MM-dd`. */
  fecha: string | null
  desarrolloMetros: number | null
  pesoCampo: string | null
  barrenador: string | null
  floracion: number | null
  observaciones: string | null
}

export interface Analisis extends AnalisisCaptura {
  idMuestra: number
  zafra: number
  consecutivo: number | null
  poblacion: number | null
  estCre: string | null
  brixCalculado: number | null
  sacarosaCalculada: number | null
  purezaCalculada: number | null
  fibraCalculada: number | null
  reductoresCalculados: number | null
  humedadCalculada: number | null
  indiceMadurez: number | null
  composicion: number | null
}

/** La consulta del detalle no trae la composición. */
export type AnalisisDetalle = Omit<Analisis, 'composicion' | 'sacarosaManual'>

export async function getConfiguracion(): Promise<ConfiguracionAnalisis> {
  const { data } = await api.get<RespuestaAPI<ConfiguracionAnalisis>>('/analisis/configuracion')
  return data.result
}

/** Números de parcela de la zafra actual. */
export async function getParcelas(): Promise<number[]> {
  const { data } = await api.get<RespuestaAPI<number[]>>('/analisis/parcelas')
  return data.result
}

export async function getParcela(idParcela: number): Promise<ParcelaAnalisis> {
  const { data } = await api.get<RespuestaAPI<ParcelaAnalisis>>(`/analisis/parcelas/${idParcela}`)
  return data.result
}

/** Análisis de la parcela en la zafra actual. */
export async function getAnalisis(idParcela: number): Promise<Analisis[]> {
  const { data } = await api.get<RespuestaAPI<Analisis[]>>('/analisis', { params: { idParcela } })
  return data.result
}

/** Calcula sin guardar. */
export async function calcularAnalisis(
  lecturas: LecturasAnalisis & { sacarosaManual?: number | null },
): Promise<ResultadoAnalisis> {
  const { data } = await api.post<RespuestaAPI<ResultadoAnalisis>>('/analisis/calcular', lecturas)
  return data.result
}

/** La API asigna el consecutivo y vuelve a calcular los resultados. */
export async function insertAnalisis(analisis: AnalisisCaptura): Promise<Analisis> {
  const { data } = await api.post<RespuestaAPI<Analisis>>('/analisis', analisis)
  return data.result
}

/** Si cambió alguna lectura, la API vuelve a calcular los resultados. */
export async function updateAnalisis(idMuestra: number, analisis: Analisis): Promise<void> {
  await api.put(`/analisis/${idMuestra}`, analisis)
}

export async function deleteAnalisis(idMuestra: number): Promise<void> {
  await api.delete(`/analisis/${idMuestra}`)
}

/** Zafras que tienen análisis. */
export async function getZafras(): Promise<number[]> {
  const { data } = await api.get<RespuestaAPI<number[]>>('/analisis/zafras')
  return data.result
}

/** Análisis de la zafra, o de todas si es `null`. */
export async function getDetalleAnalisis(zafra: number | null): Promise<AnalisisDetalle[]> {
  const { data } = await api.get<RespuestaAPI<AnalisisDetalle[]>>('/analisis/detalle', {
    params: { zafra },
  })
  return data.result
}
