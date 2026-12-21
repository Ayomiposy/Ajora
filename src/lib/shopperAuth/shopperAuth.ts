import { api } from '#/shared/api/axios'
import type {
  shopperUserType,
  loginShopperType,
  ApiResponse,
} from '#/shared/Types/types'

export const registerShopper = async ({
  payload,
}: {
  payload: shopperUserType
}) => {
  const response = await api.post('/auth/register', payload)
  return response.data?.data
}

type LoginData = { accessTokenExpiresAt: string; refreshTokenExpiresAt: string }
export const loginShopper = async ({
  payload,
}: {
  payload: loginShopperType
}) => {
  const response = await api.post('/auth/login', payload)
  return response.data
}
