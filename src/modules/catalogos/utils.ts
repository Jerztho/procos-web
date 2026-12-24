import { confirm } from 'devextreme/ui/dialog'
import { getErrorMessage } from '@/api/errors'
import { showToast } from '@/utils/notify'

/** El grid muestra el `message` del error dentro del modal o sobre los renglones. */
export async function run<T>(request: Promise<T>, successMessage?: string): Promise<T> {
  try {
    const result = await request
    if (successMessage) showToast(successMessage)
    return result
  } catch (error) {
    throw new Error(getErrorMessage(error), { cause: error })
  }
}

function escapeHtml(text: string): string {
  const element = document.createElement('span')
  element.textContent = text
  return element.innerHTML
}

/** Ventana de confirmación. Devuelve `true` si hay que cancelar (para `e.cancel` de `rowRemoving`). */
export async function cancelDelete(
  title: string,
  question: string,
  record: string,
): Promise<boolean> {
  const accepted = await confirm(
    `${question} <b>${escapeHtml(record)}</b>?<br>Esta acción no se puede deshacer.`,
    title,
  )
  return !accepted
}
