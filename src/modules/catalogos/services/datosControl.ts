import { api } from '@/api/http'
import type { RespuestaAPI } from '@/types/api'

export interface DatosControl {
  idControl: number
  idZafra: number | null
  claveIngenio: number | null
  ingenio: string | null
  razonSocial: string | null
  codigoReporteCuadrillas: string | null
  codigoProgramaCosechaDefinitivo: string | null
  rotuloPuesto1: string | null
  rotuloPuesto2: string | null
  rotuloPuesto3: string | null
  mililitrosMuestra: number | null
}

export async function getDatosControl(): Promise<DatosControl> {
  const { data } = await api.get<RespuestaAPI<DatosControl>>('/datos-control')
  return data.result
}

export async function updateDatosControl(datos: DatosControl): Promise<void> {
  await api.put(`/datos-control/${datos.idControl}`, datos)
}
