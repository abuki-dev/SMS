import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('sms_token')
      const savedUser = localStorage.getItem('sms_user')

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser))
          const res = await authAPI.me()
          if (res.data.success) {
            setUser(res.data.user)
            localStorage.setItem('sms_user', JSON.stringify(res.data.user))
          }
        } catch (err) {
          console.error('Auth initialization failed:', err)
          localStorage.removeItem('sms_token')
          localStorage.removeItem('sms_user')
          setUser(null)
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async ({ email, password }) => {
    try {
      setError(null)
      const res = await authAPI.login(email, password)
      if (!res.data.success) throw new Error(res.data.message || 'Login failed')

      localStorage.setItem('sms_token', res.data.token)
      localStorage.setItem('sms_user', JSON.stringify(res.data.user))
      setUser(res.data.user)

      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Login failed'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const register = async (formData) => {
    try {
      setError(null)
      const res = await authAPI.register(formData)
      if (!res.data.success) throw new Error(res.data.message || 'Registration failed')

      localStorage.setItem('sms_token', res.data.token)
      localStorage.setItem('sms_user', JSON.stringify(res.data.user))
      setUser(res.data.user)

      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  const forgotPassword = async (email) => {
    try {
      setError(null)
      await authAPI.forgotPassword(email)
      return { success: true }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Request failed'
      return { success: false, error: errorMessage }
    }
  }

  const logout = () => {
    localStorage.removeItem('sms_token')
    localStorage.removeItem('sms_user')
    setUser(null)
  }

  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData }
    setUser(updatedUser)
    localStorage.setItem('sms_user', JSON.stringify(updatedUser))
  }

  const hasRole = (role) => user?.role === role
  const hasAnyRole = (roles) => roles.includes(user?.role)

  const value = {
    user,
    loading,
    error,
    login,
    register,
    forgotPassword,
    logout,
    updateUser,
    hasRole,
    hasAnyRole,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
