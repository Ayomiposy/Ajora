import { getApi } from '../api/axios'
import { isApiError } from '../api/errors'
import type { ApiResponse, CurrentUserType } from '../Types/types'

export const getShopperSession = async (): Promise<CurrentUserType | null> => {
  try {
    const response = await getApi().get<ApiResponse<CurrentUserType>>('/api/me')
    return response.data.data
  } catch (error) {
    if (isApiError(error) && error.status === 401) return null

    throw error
  }
}
