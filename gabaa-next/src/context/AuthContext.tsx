'use client'

import {
  createContext, useContext, useState, useEffect, ReactNode,
} from 'react'
import { authAPI } from '@/utils/api'
import type { User } from '@/types'

interface AuthCtx {
  user: User | null
  loading: boolean
  isLoggedIn: boolean
  isSeller: boolean
  isAdmin: boolean
  login: (loginField: string, password: string) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token     = localStorage.getItem('gabaa_token')
    const savedUser = localStorage.getItem('gabaa_user')
    if (token && savedUser) {
      try { setUser(JSON.parse(savedUser)) } catch { localStorage.removeItem('gabaa_user') }
    }
    setLoading(false)
  }, [])

  const login = async (loginField: string, password: string): Promise<User> => {
    const res = await authAPI.login({ login: loginField, password })
    const { access_token, user: userData } = res.data
    localStorage.setItem('gabaa_token', access_token)
    localStorage.setItem('gabaa_user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  const logout = () => {
    localStorage.removeItem('gabaa_token')
    localStorage.removeItem('gabaa_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isLoggedIn: !!user,
      isSeller:   user?.role === 'seller',
      isAdmin:    user?.role === 'admin',
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
