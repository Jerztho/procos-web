/** Respuesta exitosa de api-procos (`RespuestaAPI<T>`). */
export interface RespuestaAPI<T> {
  statusCode: number
  isSuccess: boolean
  message: string
  errorMessages: string[]
  result: T
}
