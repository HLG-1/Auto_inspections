"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User } from "./types"

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<void>
  signup: (username: string, email: string, password: string, role: "client" | "technician") => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    console.log('🔍 [AUTH] Vérification de la session utilisateur...')
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      // Normaliser le rôle : "inspector" -> "technician" pour la compatibilité frontend
      if (parsedUser.role === "inspector") {
        parsedUser.role = "technician"
      }
      console.log('🔍 [AUTH] Utilisateur trouvé dans le localStorage:', parsedUser)
      setUser(parsedUser)
    } else {
      console.log('🔍 [AUTH] Aucun utilisateur trouvé dans le localStorage')
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    console.log('🔍 [AUTH] Tentative de connexion pour:', username)
    setIsLoading(true)
    try {
      const response = await fetch(`/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      if (!response.ok) {
        let message = "Login failed"
        try {
          const data = await response.json()
          message = (data?.detail as string) || message
          console.error('❌ [AUTH] Erreur de connexion:', message)
        } catch {
          try {
            const text = await response.text()
            message = text || message
            console.error('❌ [AUTH] Erreur de connexion (texte brut):', text)
          } catch (e) {
            console.error('❌ [AUTH] Erreur inconnue lors de la connexion:', e)
          }
        }
        throw new Error(message)
      }
      
      const data = await response.json()
      console.log('✅ [AUTH] Réponse de connexion réussie:', data)
      
      // Vérifier que nous avons un token d'accès
      if (!data?.access_token) {
        console.error('❌ [AUTH] Token d\'accès manquant dans la réponse:', data)
        throw new Error('Réponse de connexion invalide: token manquant')
      }
      
      // Stocker le token
      localStorage.setItem("token", data.access_token)
      
      try {
        // Extraire les informations de l'utilisateur depuis le token JWT
        const base64 = data.access_token.split(".")[1]
        const json = JSON.parse(atob(base64)) as { sub: string; role: string; id?: number }
        
        // Normaliser le rôle : "inspector" -> "technician" pour la compatibilité frontend
        const normalizedRole = json.role === "inspector" ? "technician" : json.role
        
        // Créer l'objet utilisateur
        const userData: User = { 
          id: json.id || 0, 
          username: json.sub, 
          role: normalizedRole as any 
        }
        
        console.log('🔍 [AUTH] Utilisateur extrait du token:', userData)
        
        // Vérifier que l'utilisateur a bien un ID
        if (!userData.id) {
          console.error('❌ [AUTH] ID utilisateur manquant dans le token')
          throw new Error('Réponse de connexion invalide: ID manquant')
        }
        
        // Mettre à jour l'utilisateur dans le state et le localStorage
        setUser(userData)
        localStorage.setItem("user", JSON.stringify(userData))
        console.log('✅ [AUTH] Utilisateur connecté avec succès')
      } catch (e) {
        console.warn("Failed to decode JWT payload", e)
      }
    } catch (error) {
      console.error("Login error:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (username: string, email: string, password: string, role: "client" | "technician") => {
    setIsLoading(true)
    try {
      const mappedRole = role === "technician" ? "inspector" : role
      const response = await fetch(`/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, role: mappedRole }),
      })

      if (!response.ok) {
        let message = "Signup failed"
        try {
          const data = await response.json()
          message = (data?.detail as string) || message
        } catch {
          try {
            message = await response.text()
          } catch {}
        }
        throw new Error(message)
      }

      const data: { id: number; username: string; email: string; role: string } = await response.json()
      // Normaliser le rôle : "inspector" -> "technician" pour la compatibilité frontend
      const normalizedRole = data.role === "inspector" ? "technician" : data.role
      const u: User = { 
        id: data.id, 
        username: data.username, 
        email: data.email,
        role: normalizedRole as any 
      }
      setUser(u)
      localStorage.setItem("user", JSON.stringify(u))
    } catch (error) {
      console.error("Signup error:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    localStorage.removeItem("token")
  }

  return <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
