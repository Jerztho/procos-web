import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

/** Devuelve cuántas parcelas se agregaron, o `null` si el store no lo informa. */
export async function agregarParcelasNuevas(): Promise<number | null> {
  const { data } = await api.post<RespuestaAPI<{ cantidad: number | null }>>(
    '/herramientas/agregar-parcelas',
  )
  return data.result.cantidad
}
