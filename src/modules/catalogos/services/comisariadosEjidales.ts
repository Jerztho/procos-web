import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface Ejido {
  idEjido: number
  ejidoNombre: string | null
}

export interface ComisariadoEjidal extends Ejido {
  nombreComisariado: string | null
}

export async function getComisariados(): Promise<ComisariadoEjidal[]> {
  const { data } = await api.get<RespuestaAPI<ComisariadoEjidal[]>>('/comisariados-ejidales')
  return data.result
}

/** Ejidos que todavía no tienen comisariado. */
export async function getEjidosDisponibles(): Promise<Ejido[]> {
  const { data } = await api.get<RespuestaAPI<Ejido[]>>('/comisariados-ejidales/ejidos-disponibles')
  return data.result
}

export async function insertComisariado(
  comisariado: Omit<ComisariadoEjidal, 'ejidoNombre'>,
): Promise<ComisariadoEjidal> {
  const { data } = await api.post<RespuestaAPI<ComisariadoEjidal>>(
    '/comisariados-ejidales',
    comisariado,
  )
  return data.result
}

export async function updateComisariado(
  idEjido: number,
  comisariado: ComisariadoEjidal,
): Promise<void> {
  await api.put(`/comisariados-ejidales/${idEjido}`, comisariado)
}

export async function deleteComisariado(idEjido: number): Promise<void> {
  await api.delete(`/comisariados-ejidales/${idEjido}`)
}
