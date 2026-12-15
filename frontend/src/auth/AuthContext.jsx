import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './context.js'

const TOKEN_KEY = 'podcast-studio-token'

function readTokenUser(token) {
  try {
    const encodedPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(encodedPayload), (character) => character.charCodeAt(0))
    const payload = JSON.parse(new TextDecoder().decode(bytes))
    if (payload.exp && payload.exp * 1000 <= Date.now()) return null
    return { id: payload.sub, email: payload.email, role: payload.role || 'user' }
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    const tokenUser = token && readTokenUser(token)
    if (!tokenUser) localStorage.removeItem(TOKEN_KEY)
    return tokenUser
  })

  useEffect(() => {
    function handleExpired() {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
    }
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  const value = useMemo(() => ({
    user,
    signIn(token, account) {
      localStorage.setItem(TOKEN_KEY, token)
      setUser({ ...account, ...readTokenUser(token) })
    },
    signOut() {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

