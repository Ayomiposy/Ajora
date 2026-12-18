import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../shared/api/axios'
import { isAxiosError } from 'axios'

type AuthContextType = {
  isAuthenticated: boolean
  setIsAuthenticated: (isAuthenticated: boolean) => void
  user: any | undefined
  setUser: (user: any | undefined) => void
}
const AuthContext = createContext<AuthContextType | undefined>(undefined)

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<any | undefined>(undefined)

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const response = await api.post('auth/refresh')
        return response
      } catch (error: any) {
        throw new Error(error.message)
      }
    }
    loadAuth()
  }, [])

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, setIsAuthenticated, user, setUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw Error('use context must be used within a provider')
  return context
}
