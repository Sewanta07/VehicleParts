import React, { createContext, useContext, useState, ReactNode } from 'react'

interface User {
  token: string
  role: string
  fullName: string
}

interface AuthContextType {
  user: User | null
  login: (token: string, role: string, fullName: string) => void
  logout: () => void
  updateName: (fullName: string) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    const fullName = localStorage.getItem('fullName')
    return token && role && fullName ? { token, role, fullName } : null
  })

  const login = (token: string, role: string, fullName: string) => {
    localStorage.setItem('token', token)
    localStorage.setItem('role', role)
    localStorage.setItem('fullName', fullName)
    setUser({ token, role, fullName })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('fullName')
    setUser(null)
  }

  const updateName = (fullName: string) => {
    if (!user) return
    localStorage.setItem('fullName', fullName)
    setUser({ ...user, fullName })
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateName }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
