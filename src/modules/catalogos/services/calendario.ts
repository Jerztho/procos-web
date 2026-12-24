import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface CalendarioKey {
  idZafra: number
  consecutivo: number
}

export interface Calendario extends CalendarioKey {
  /** Solo la fecha: la API pone las 00:00:00 a la inicial y las 23:59:59.998 a la final. */
  fechaInicial: string
  fechaFinal: string
  toneladasProgramadas: number
}

/** Solo trae la zafra actual. */
export async function getCalendario(): Promise<Calendario[]> {
  const { data } = await api.get<RespuestaAPI<Calendario[]>>('/calendario')
  return data.result
}

/** La API asigna la zafra y el consecutivo y devuelve el registro completo. */
export async function insertCalendario(
  calendario: Omit<Calendario, keyof CalendarioKey>,
): Promise<Calendario> {
  const { data } = await api.post<RespuestaAPI<Calendario>>('/calendario', calendario)
  return data.result
}

export async function updateCalendario(
  { idZafra, consecutivo }: CalendarioKey,
  calendario: Calendario,
): Promise<void> {
  await api.put(`/calendario/${idZafra}/${consecutivo}`, calendario)
}

export async function deleteCalendario({ idZafra, consecutivo }: CalendarioKey): Promise<void> {
  await api.delete(`/calendario/${idZafra}/${consecutivo}`)
}
