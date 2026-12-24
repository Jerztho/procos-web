import { confirm } from 'devextreme/ui/dialog'
import {
  calcularAnalisis,
  type LecturasAnalisis,
  type ResultadoAnalisis,
} from './services/analisis'

export interface Calculo {
  resultado: ResultadoAnalisis
  /** Valor que capturó el usuario porque la pol y el brix no existen en las tablas. */
  sacarosaManual: number | null
}

export const CAMPOS_LECTURAS = [
  'brix',
  'temperatura',
  'pol',
  'mililitrosGastados',
  'pesoFibraSeca',
  'pesoSecoMuestra',
  'pesoAgua',
  'pesoMuestra',
] as const satisfies readonly (keyof LecturasAnalisis)[]

export function soloLecturas(datos: LecturasAnalisis): LecturasAnalisis {
  return Object.fromEntries(
    CAMPOS_LECTURAS.map((campo) => [campo, datos[campo]]),
  ) as unknown as LecturasAnalisis
}

/** Calcula y, si la pol y el brix no existen en las tablas, pregunta qué hacer. `null` = canceló. */
export async function calcular(
  datos: LecturasAnalisis,
  pedirSacarosa: () => Promise<number | null>,
): Promise<Calculo | null> {
  const lecturas = soloLecturas(datos)
  const resultado = await calcularAnalisis(lecturas)
  if (!resultado.polFueraDeTabla) return { resultado, sacarosaManual: null }

  // Los ingenios con factor de pureza no usan el valor de la tabla: basta con confirmar.
  if (resultado.sacarosa !== null) {
    const accepted = await confirm(
      'Estos valores de pol y brix no pueden existir. ¿Deseas continuar?',
      'Cálculo',
    )
    return accepted ? { resultado, sacarosaManual: null } : null
  }

  const sacarosaManual = await pedirSacarosa()
  if (sacarosaManual === null) return null
  return { resultado: await calcularAnalisis({ ...lecturas, sacarosaManual }), sacarosaManual }
}
