import { isAxiosError } from 'axios'

/** Mensaje para el usuario: la API lo manda en `title` (ProblemDetails). */
export function getErrorMessage(error: unknown): string {
  if (isAxiosError<{ title?: string }>(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor. Intenta de nuevo.'
    if (error.response.data?.title) return error.response.data.title
  }
  return 'Ocurrió un error al procesar la petición.'
}
