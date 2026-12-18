type ApiErrorInit = {
  status: number
  errorCode: string
  message: string
  fieldErrors?: Record<string, string>
  traceId?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode: string
  readonly fieldErrors?: Record<string, string>
  readonly traceId?: string

  constructor(init: ApiErrorInit) {
    super(init.message)
    this.status = init.status
    this.errorCode = init.errorCode
    this.fieldErrors = init.fieldErrors
    this.traceId = init.traceId
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError
