import React, { createContext, useContext, useState, ReactNode } from 'react'

interface User {
  token: string
  role: string
  fullName: string
  email: string
}

interface AuthContextType {
  user: User | null
  login: (token: string, role: string, fullName: string, email: string) => void
  logout: () => void
  updateName: (fullName: string) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    const fullName = localStorage.getItem('fullName')
    const email = localStorage.getItem('email')
    return token && role && fullName && email ? { token, role, fullName, email } : null
  })

  const login = (token: string, role: string, fullName: string, email: string) => {
    localStorage.setItem('token', token)
    localStorage.setItem('role', role)
    localStorage.setItem('fullName', fullName)
    localStorage.setItem('email', email)
    setUser({ token, role, fullName, email })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('fullName')
    localStorage.removeItem('email')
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
