import notify from 'devextreme/ui/notify'

export type ToastType = 'success' | 'info' | 'warning' | 'error'

/** Toast de DevExtreme apilado en la esquina inferior derecha (reemplaza los toasts manuales). */
export function showToast(message: string, type: ToastType = 'success', displayTime = 4000): void {
  notify(
    { message, type, displayTime, width: 'auto', maxWidth: 380 },
    { position: 'bottom right', direction: 'up-push' },
  )
}
