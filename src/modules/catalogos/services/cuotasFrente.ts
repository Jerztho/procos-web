import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface CuotaFrente {
  idCuota: number
  idZafra: number
  semana: number
  idFrente: number
  tonsCuota: number
}

/** Solo trae la zafra actual. */
export async function getCuotas(): Promise<CuotaFrente[]> {
  const { data } = await api.get<RespuestaAPI<CuotaFrente[]>>('/cuotas-frente')
  return data.result
}

/** La API asigna el id y la zafra y devuelve la cuota completa. */
export async function insertCuota(
  cuota: Omit<CuotaFrente, 'idCuota' | 'idZafra'>,
): Promise<CuotaFrente> {
  const { data } = await api.post<RespuestaAPI<CuotaFrente>>('/cuotas-frente', cuota)
  return data.result
}

export async function updateCuota(idCuota: number, cuota: CuotaFrente): Promise<void> {
  await api.put(`/cuotas-frente/${idCuota}`, cuota)
}

export async function deleteCuota(idCuota: number): Promise<void> {
  await api.delete(`/cuotas-frente/${idCuota}`)
}
