"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { getErrorFromResponse } from "@/lib/error-handler"

interface User {
  id: string
  nome: string
  email: string
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  login: (email: string, senha: string) => Promise<void>
  register: (nome: string, email: string, senha: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
  refreshAccessToken: () => Promise<boolean>
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<Response>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [refreshToken, setRefreshToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

  // Carregar tokens do localStorage ao inicializar
  useEffect(() => {
    const storedAccessToken = localStorage.getItem("accessToken")
    const storedRefreshToken = localStorage.getItem("refreshToken")
    const storedUser = localStorage.getItem("user")

    if (storedAccessToken && storedUser) {
      setAccessToken(storedAccessToken)
      setRefreshToken(storedRefreshToken)
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, senha: string) => {
    try {
      console.log("🔐 Tentando fazer login...", { email, API_URL })
      
      const response = await fetch(`${API_URL}/api/v1/conta/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      })

      console.log("📡 Response status:", response.status, response.statusText)

      // Tentar ler a resposta como texto primeiro para debug
      const responseText = await response.text()
      console.log("📄 Response body:", responseText)

      let data
      try {
        data = JSON.parse(responseText)
      } catch (e) {
        console.error("❌ Erro ao parsear JSON:", e)
        throw new Error("Resposta inválida do servidor")
      }

      if (!response.ok) {
        console.error("❌ Erro na resposta:", data)
        throw new Error(data.detail || data.message || "Erro ao fazer login")
      }

      console.log("✅ Login bem-sucedido:", data)

      // A API retorna os dados dentro de um objeto "data"
      const tokens = data.data || data
      console.log("🔑 Tokens extraídos:", tokens)

      // Verificar se os tokens existem na resposta
      if (!tokens.access_token) {
        console.error("❌ access_token não encontrado na resposta:", data)
        throw new Error("Token de acesso não retornado pela API")
      }

      // Salvar tokens
      setAccessToken(tokens.access_token)
      setRefreshToken(tokens.refresh_token)
      localStorage.setItem("accessToken", tokens.access_token)
      if (tokens.refresh_token) {
        localStorage.setItem("refreshToken", tokens.refresh_token)
      }

      console.log("🔍 Buscando perfil do usuário...")
      
      // Buscar dados do usuário
      const profileResponse = await fetch(`${API_URL}/api/v1/conta/perfil`, {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      })

      console.log("📡 Profile response status:", profileResponse.status)

      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        console.log("👤 Dados do perfil (raw):", profileData)
        
        // A API pode retornar os dados dentro de um objeto "data"
        const userData = profileData.data || profileData
        console.log("👤 Dados do usuário (processado):", userData)
        
        setUser(userData)
        localStorage.setItem("user", JSON.stringify(userData))
      } else {
        console.warn("⚠️ Não foi possível buscar o perfil do usuário")
      }

      toast.success("Login realizado com sucesso!")
      console.log("🚀 Redirecionando para /")
      router.push("/")
    } catch (error) {
      console.error("❌ Erro no login:", error)
      toast.error(error instanceof Error ? error.message : "Erro ao fazer login")
      throw error
    }
  }

  const register = async (nome: string, email: string, senha: string) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conta/registro`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome, email, senha }),
      })

      if (!response.ok) {
        const errorMessage = await getErrorFromResponse(response, "Erro ao criar conta")
        throw new Error(errorMessage || "Erro ao criar conta")
      }

      await response.json()
      
      toast.success("Conta criada com sucesso! Faça login para continuar.")
      
      // Redirecionar para login após registro
      router.push("/login")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao criar conta")
      throw error
    }
  }

  const logout = () => {
    setUser(null)
    setAccessToken(null)
    setRefreshToken(null)
    localStorage.removeItem("user")
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    toast.info("Você saiu da sua conta")
    router.push("/login")
  }

  const refreshAccessToken = async (): Promise<boolean> => {
    try {
      const storedRefreshToken = refreshToken || localStorage.getItem("refreshToken")
      
      if (!storedRefreshToken) {
        console.log("❌ Nenhum refresh token disponível")
        return false
      }

      console.log("🔄 Tentando renovar token de acesso...")

      const response = await fetch(`${API_URL}/api/v1/conta/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: storedRefreshToken }),
      })

      const responseText = await response.text()
      let data

      try {
        data = JSON.parse(responseText)
      } catch (e) {
        console.error("❌ Erro ao parsear resposta do refresh:", e)
        return false
      }

      if (!response.ok) {
        return false
      }

      console.log("✅ Token renovado com sucesso")

      // A API pode retornar os dados dentro de um objeto "data"
      const tokens = data.data || data

      if (tokens.access_token) {
        setAccessToken(tokens.access_token)
        localStorage.setItem("accessToken", tokens.access_token)
        
        if (tokens.refresh_token) {
          setRefreshToken(tokens.refresh_token)
          localStorage.setItem("refreshToken", tokens.refresh_token)
        }
        
        return true
      }

      return false
    } catch (error) {
      return false
    }
  }

  const fetchWithAuth = async (url: string, options: RequestInit = {}): Promise<Response> => {
    const currentToken = accessToken || localStorage.getItem("accessToken")
    
    if (!currentToken) {
      throw new Error("Usuário não autenticado")
    }

    // Adicionar Authorization header
    const headers = {
      ...options.headers,
      Authorization: `Bearer ${currentToken}`,
    }

    // Primeira tentativa
    let response = await fetch(url, { ...options, headers })

    // Se receber 401 (token expirado), tentar renovar
    if (response.status === 401) {
      console.log("⚠️ Token expirado, tentando renovar...")
      
      const refreshed = await refreshAccessToken()
      
      if (refreshed) {
        // Tentar novamente com o novo token
        const newToken = localStorage.getItem("accessToken")
        const newHeaders = {
          ...options.headers,
          Authorization: `Bearer ${newToken}`,
        }
        
        console.log("🔄 Repetindo requisição com novo token...")
        response = await fetch(url, { ...options, headers: newHeaders })
      } else {
        // Não conseguiu renovar, fazer logout
        console.log("❌ Não foi possível renovar o token, fazendo logout...")
        toast.error("Sessão expirada. Faça login novamente.")
        logout()
        throw new Error("Sessão expirada")
      }
    }

    return response
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        login,
        register,
        logout,
        isAuthenticated: !!user && !!accessToken,
        isLoading,
        refreshAccessToken,
        fetchWithAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

