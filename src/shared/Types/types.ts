export type ApiResponse<T> = {
  statusCode: number
  message: string
  errorCode: string | null
  data: T | null
  traceId: string
  timestamp: string
}

export type CurrentUserType = {
  id: string
  email: string
  emailVerified: boolean
  name: string
  firstName: string
  lastName: string
  phoneNumber: string
  whatsappNumber: string
  whatsappNumberMasked: string
  phoneVerified: boolean
  avatarUrl: string
  onboardingStep: string
  role: string
  active: boolean
}

export type ShopperResponse = ApiResponse<CurrentUserType>
