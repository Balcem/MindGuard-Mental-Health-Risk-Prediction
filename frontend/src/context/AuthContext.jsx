import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('mindguard_auth')
    if (stored) {
      try {
        const data = JSON.parse(stored)
        setUser(data.user)
        setToken(data.token)
      } catch {}
    }
    setLoading(false)
  }, [])

  const login = (data) => {
    const authData = { user: { email: data.email, role: data.role, firstName: data.firstName, lastName: data.lastName, userId: data.userId }, token: data.token }
    setUser(authData.user)
    setToken(data.token)
    localStorage.setItem('mindguard_auth', JSON.stringify(authData))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('mindguard_auth')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
