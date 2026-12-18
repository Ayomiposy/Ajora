import axios from 'axios'
import type { AxiosError } from 'axios'
import { ApiError } from './errors'
import { getRequestHeader } from '@tanstack/react-start/server'
import { createIsomorphicFn } from '@tanstack/react-start'

// Define ApiError and Error handling

type ErrorEnvelope = {
  statusCode: number
  message: string
  errorCode: string
  data: unknown
  traceId?: string
}

type ApiClientOptions = {
  baseURL?: string
  cookie?: string
}

const isEnvelope = (body: unknown): body is ErrorEnvelope => {
  return typeof body === 'object' && body !== null && 'errorCode' in body
}

function toApiError(error: AxiosError): ApiError {
  // if no response at all: network down, tieout, blocked request
  if (!error.response) {
    return new ApiError({
      status: 0,
      errorCode: 'NETWORK_ERROR',
      message: 'Network error. Check your connection',
    })
  }

  const { status, data: body } = error.response

  //   if backend answer in its envelope: use its fields

  if (isEnvelope(body)) {
    return new ApiError({
      status: status,
      errorCode: body.errorCode,
      message: body.message || 'Something went wrong',
      fieldErrors:
        body.errorCode === 'VALIDATION_FAILED'
          ? (body.data as Record<string, string>)
          : undefined,
      traceId: body.traceId,
    })
  }

  //   backend answeed but not in its envelope
  return new ApiError({
    status,
    errorCode: 'UNKNOWN_ERROR',
    message: 'Something went wrong, Please try again',
  })
}

export const createApiClient = ({
  baseURL = '',
  cookie,
}: ApiClientOptions = {}) => {
  const instance = axios.create({
    baseURL,
    withCredentials: true,
    headers: cookie ? { cookie } : undefined,
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (!axios.isAxiosError(error)) throw error
      const apiError = toApiError(error)

      throw apiError
    },
  )
  return instance
}

export const getApi = createIsomorphicFn()
  .server(() => {
    return createApiClient({
      baseURL: process.env.BACKEND_URL,
      cookie: getRequestHeader('cookie'),
    })
  })
  .client(() => api)

export const api = createApiClient()
