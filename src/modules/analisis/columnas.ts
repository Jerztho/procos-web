/** Las lecturas pueden traer ruido de punto flotante (41.650000000000006). */
export const FORMATO_LECTURA = '#0.####'

export const LECTURAS = [
  { field: 'brix', caption: 'Brix' },
  { field: 'temperatura', caption: 'Temperatura' },
  { field: 'pol', caption: 'Pol' },
  { field: 'pesoFibraSeca', caption: 'Fibra Seca' },
  { field: 'pesoAgua', caption: 'Peso Agua' },
  { field: 'pesoMuestra', caption: 'Peso Muestra' },
  { field: 'mililitrosGastados', caption: 'Mil. Gastados' },
  { field: 'pesoSecoMuestra', caption: 'Peso Seco' },
]

export const RESULTADOS = [
  { field: 'brixCalculado', caption: 'Brix Calculado', format: '#,##0.00' },
  { field: 'sacarosaCalculada', caption: 'Pol Calculada', format: '#,##0.000' },
  { field: 'purezaCalculada', caption: 'Pureza Calculada', format: '#,##0.00' },
  { field: 'fibraCalculada', caption: 'Fibra Calculada', format: '#,##0.00' },
  { field: 'reductoresCalculados', caption: 'Red. Calculado', format: '#,##0.000' },
  { field: 'humedadCalculada', caption: 'Humedad Calculada', format: '#,##0.00' },
]
