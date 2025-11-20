"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"
import { getErrorFromResponse } from "@/lib/error-handler"

// Configurações de polling
const POLLING_INTERVAL = 10000 // 10 segundos (reduzido de 30s)
const CACHE_TIME = 3000 // 3 segundos de cache para evitar requisições duplicadas

// Função utilitária para detectar links em processamento
export const isLinkProcessing = (link: WebLink): boolean => {
  return link.title === null || link.title === ""
}

export interface WebLink {
  id: string
  title: string | null
  weblink: string | null
  resumo: string | null
  usuario_id: string
  created_at: string
  updated_at: string
  flg_ativo: boolean
  flg_excluido: boolean
}


export function useWebLinks() {
  const [weblinks, setWeblinks] = useState<WebLink[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("") // Termo efetivo usado na busca
  const [searchInput, setSearchInput] = useState("") // Termo no input
  const lastFetchRef = useRef<number>(0)
  const { fetchWithAuth, isAuthenticated } = useAuth()
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
  const PAGE_SIZE = 20
  
  // Refs para controle de polling
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const isVisibleRef = useRef(true)

  const fetchWebLinks = useCallback(async (silent = false, forceRefresh = false) => {
    if (!isAuthenticated) return

    // Cache: evitar requisições duplicadas em curto período
    const now = Date.now()
    if (now - lastFetchRef.current < CACHE_TIME && !silent && !forceRefresh) {
      return
    }

    if (!silent) {
      setIsLoading(true)
    }

    try {
      const skip = (page - 1) * PAGE_SIZE
      const params = new URLSearchParams({
        skip: skip.toString(),
        limit: PAGE_SIZE.toString(),
        sort_by: "created_at",
        sort_dir: "desc",
      })

      if (searchTerm) {
        params.append("search", searchTerm)
      }

      const response = await fetchWithAuth(
        `${API_URL}/api/v1/web_links/?${params}`
      )

      if (!response.ok) {
        throw new Error("Erro ao buscar links")
      }

      const responseData = await response.json()
      
      // Adaptar resposta para formato esperado
      if (responseData.data && Array.isArray(responseData.data)) {
        // Estrutura: { data: [...], page: 1, limit: 20 }
        setWeblinks(responseData.data)
        setTotal(responseData.total || responseData.data.length)
      } else if (Array.isArray(responseData)) {
        // Estrutura: [...]
        setWeblinks(responseData)
        setTotal(responseData.length)
      } else if (responseData.items && Array.isArray(responseData.items)) {
        // Estrutura: { items: [...], total: X }
        setWeblinks(responseData.items)
        setTotal(responseData.total || responseData.items.length)
      } else {
        setWeblinks([])
        setTotal(0)
      }

      lastFetchRef.current = now
    } catch (error) {
      console.error("Erro ao buscar weblinks:", error)
      if (!silent) {
        const errorMessage = await getErrorFromResponse(error as Response, "Erro ao carregar seus links")
        toast.error(errorMessage || "Erro ao carregar seus links")
      }
      setWeblinks([])
      setTotal(0)
    } finally {
      if (!silent) {
        setIsLoading(false)
      }
    }
  }, [isAuthenticated, page, searchTerm, API_URL, fetchWithAuth])

  // Fetch inicial
  useEffect(() => {
    fetchWebLinks()
  }, [fetchWebLinks])

  // Polling inteligente
  useEffect(() => {
    if (!isAuthenticated) return

    // Limpar intervalo anterior
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
    }

    // Iniciar polling apenas se página está visível
    if (isVisibleRef.current) {
      pollingIntervalRef.current = setInterval(() => {
        if (isVisibleRef.current) {
          fetchWebLinks(true) // silent = true para não mostrar loading
        }
      }, POLLING_INTERVAL)
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [isAuthenticated, fetchWebLinks])

  // Visibility API - pausar polling quando usuário não está na aba
  useEffect(() => {
    const handleVisibilityChange = () => {
      isVisibleRef.current = document.visibilityState === "visible"
      
      if (isVisibleRef.current) {
        // Buscar imediatamente quando voltar para a aba
        fetchWebLinks(true)
        
        // Reiniciar polling
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
        }
        pollingIntervalRef.current = setInterval(() => {
          if (isVisibleRef.current) {
            fetchWebLinks(true)
          }
        }, POLLING_INTERVAL)
      } else {
        // Pausar polling quando aba não está visível
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
          pollingIntervalRef.current = null
        }
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [fetchWebLinks])

  const createWebLink = async (weblink: string) => {
    if (!isAuthenticated) return false

    // Criar link temporário para atualização otimista
    const tempId = `temp-${Date.now()}`
    const optimisticLink: WebLink = {
      id: tempId,
      title: null,
      weblink: weblink,
      resumo: null,
      usuario_id: "", // Será preenchido pelo servidor
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      flg_ativo: true,
      flg_excluido: false,
    }

    // Adicionar otimisticamente à lista (no início)
    const previousWeblinks = [...weblinks]
    const previousTotal = total
    
    setWeblinks(prev => [optimisticLink, ...prev])
    setTotal(prev => prev + 1)

    try {
      const response = await fetchWithAuth(`${API_URL}/api/v1/web_links/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ weblink }),
      })

      if (!response.ok) {
        setWeblinks(previousWeblinks)
        setTotal(previousTotal)
        const errorMessage = await getErrorFromResponse(response, "Erro ao adicionar link")
        toast.error(errorMessage || "Erro ao adicionar link")
        return false
      }

      toast.success("Link adicionado com sucesso!")
      
      // Atualizar a lista com dados reais do servidor
      await fetchWebLinks(false, true) // Força refresh
      
      return true
    } catch (error) {
      console.error("Erro ao criar weblink:", error)
      const errorMessage = await getErrorFromResponse(error as Response, "Erro ao adicionar link")
      toast.error(errorMessage || "Erro ao adicionar link")
      
      // Reverter atualização otimista
      setWeblinks(previousWeblinks)
      setTotal(previousTotal)
      return false
    }
  }

  const deleteWebLink = async (id: string) => {
    if (!isAuthenticated) return false

    try {
      // Atualização otimista - remover da UI imediatamente
      const previousWeblinks = [...weblinks]
      setWeblinks(prev => prev.filter(link => link.id !== id))
      setTotal(prev => prev - 1)

      const response = await fetchWithAuth(`${API_URL}/api/v1/web_links/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        // Reverter se falhar
        setWeblinks(previousWeblinks)
        setTotal(prev => prev + 1)
        const errorMessage = await getErrorFromResponse(response, "Erro ao deletar link")
        throw new Error(errorMessage || "Erro ao deletar link")
      }

      toast.success("Link removido com sucesso!")
      
      // Forçar recarga silenciosa para garantir sincronização
      await fetchWebLinks(true, true)
      return true
    } catch (error) {
      console.error("Erro ao deletar weblink:", error)
      toast.error(error instanceof Error ? error.message : "Erro ao remover link")
      return false
    }
  }


  // Função para executar a busca
  const executeSearch = useCallback(() => {
    setSearchTerm(searchInput)
    setPage(1) // Voltar para primeira página ao buscar
  }, [searchInput])

  // Função para obter links em processamento
  const processingLinks = weblinks.filter(isLinkProcessing)

  return {
    weblinks,
    processingLinks,
    total,
    page,
    setPage,
    isLoading,
    searchTerm,
    searchInput,
    setSearchInput,
    executeSearch,
    createWebLink,
    deleteWebLink,
    refetch: () => {
      return fetchWebLinks(false, true)
    },
    totalPages: Math.ceil(total / PAGE_SIZE),
    isPollingActive: !!pollingIntervalRef.current,
  }
}

