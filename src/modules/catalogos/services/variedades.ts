import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface Variedad {
  idVariedad: number
  variedadNombre: string | null
  ps: number | null
  fibra: number | null
}

export async function getVariedades(): Promise<Variedad[]> {
  const { data } = await api.get<RespuestaAPI<Variedad[]>>('/variedades')
  return data.result
}

/** La API asigna el Id y devuelve el registro completo. */
export async function insertVariedad(variedad: Omit<Variedad, 'idVariedad'>): Promise<Variedad> {
  const { data } = await api.post<RespuestaAPI<Variedad>>('/variedades', variedad)
  return data.result
}

export async function updateVariedad(idVariedad: number, variedad: Variedad): Promise<void> {
  await api.put(`/variedades/${idVariedad}`, variedad)
}

export async function deleteVariedad(idVariedad: number): Promise<void> {
  await api.delete(`/variedades/${idVariedad}`)
}
