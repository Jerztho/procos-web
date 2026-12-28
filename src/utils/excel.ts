import { exportDataGrid } from 'devextreme/common/export/excel'
import type dxDataGrid from 'devextreme/ui/data_grid'

const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/**
 * Descarga el grid como .xlsx, con los filtros y el orden que tenga aplicados.
 * Los números van completos, sin el redondeo que se ve en pantalla.
 */
export async function descargarExcel(grid: dxDataGrid, nombre: string): Promise<void> {
  // Solo se carga al exportar: es una librería pesada.
  const { Workbook } = await import('devextreme-exceljs-fork')
  const libro = new Workbook()

  await exportDataGrid({
    component: grid,
    worksheet: libro.addWorksheet(nombre.slice(0, 31)), // máximo que admite Excel
    autoFilterEnabled: true,
  })

  const contenido = await libro.xlsx.writeBuffer()
  const url = URL.createObjectURL(new Blob([contenido as BlobPart], { type: TIPO_XLSX }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = `${nombre}.xlsx`
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
