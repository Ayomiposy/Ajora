import { getApi } from '../api/axios'
import { isApiError } from '../api/errors'
import type { ApiResponse, CurrentUserType } from '../Types/types'
import { queryOptions } from '@tanstack/react-query'

export const getCurrentUserSession =
  async (): Promise<CurrentUserType | null> => {
    try {
      const response =
        await getApi().get<ApiResponse<CurrentUserType>>('/api/me')
      return response.data.data
    } catch (error) {
      if (isApiError(error) && error.status === 401) return null

      throw error
    }
  }

// Using react Query to cache current user

export const getShopperSessionQuery = () =>
  queryOptions({
    queryKey: ['currentUser'],
    queryFn: () => getCurrentUserSession(),
  })
