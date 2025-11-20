"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { IconExternalLink, IconCalendar, IconClock, IconFileText, IconChevronRight, IconHome } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ProtectedRoute } from "@/components/protected-route"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { RagChat } from "@/components/rag-chat"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { toast } from "sonner"
import { getErrorFromResponse } from "@/lib/error-handler"

interface WebLinkDetails {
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

export default function LinkDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { fetchWithAuth } = useAuth()
  const [link, setLink] = useState<WebLinkDetails | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasRagPermission, setHasRagPermission] = useState(false)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

  // Função para verificar permissões do usuário
  const checkUserPermissions = useCallback(async () => {
    try {
      const response = await fetchWithAuth(`${API_URL}/api/v1/usuarios/me`)
      
      if (!response.ok) {
        throw new Error("Erro ao buscar permissões do usuário")
      }

      const userData = await response.json()
      const user = userData.data || userData
      
      // Verificar se o usuário tem permissão RAG ou ADMIN
      const hasRag = user.permissoes?.includes("RAG") || user.permissoes?.includes("ADMIN")
      setHasRagPermission(hasRag)
    } catch (error) {
      console.error("Erro ao verificar permissões:", error)
      setHasRagPermission(false)
    }
  }, [fetchWithAuth, API_URL])

  useEffect(() => {
    const fetchLinkDetails = async () => {
      try {
        const response = await fetchWithAuth(`${API_URL}/api/v1/web_links/${params.id}`)

        if (!response.ok) {
          const errorMessage = await getErrorFromResponse(response, "Erro ao buscar detalhes do link")
          throw new Error(errorMessage || "Erro ao buscar detalhes do link")
        }

        const responseData = await response.json()
        const data = responseData.data || responseData
        setLink(data)
      } catch (error) {
        console.error("Erro ao buscar detalhes:", error)
        toast.error(error instanceof Error ? error.message : "Erro ao carregar detalhes do link")
        router.push("/")
      } finally {
        setIsLoading(false)
      }
    }

    if (params.id) {
      fetchLinkDetails()
    }
  }, [params.id, fetchWithAuth, API_URL, router])

  // Verificar permissões do usuário
  useEffect(() => {
    checkUserPermissions()
  }, [fetchWithAuth, API_URL, checkUserPermissions])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <ProtectedRoute>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                {/* Breadcrumbs */}
                <div className="px-4 lg:px-6">
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <Link href="/" className="flex items-center gap-1">
                            <IconHome className="size-4" />
                            Início
                          </Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator>
                        <IconChevronRight className="size-4" />
                      </BreadcrumbSeparator>
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <Link href="/">Meus Links</Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator>
                        <IconChevronRight className="size-4" />
                      </BreadcrumbSeparator>
                      <BreadcrumbItem>
                        <BreadcrumbPage>Detalhes</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>
                </div>

                {/* Conteúdo */}
                {isLoading ? (
                  <div className="px-4 lg:px-6 space-y-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-[400px] w-full" />
                  </div>
                ) : !link ? (
                  <div className="px-4 lg:px-6">
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
                      <h3 className="text-2xl font-bold">Link não encontrado</h3>
                      <p className="mt-2 text-muted-foreground">
                        O link que você está procurando não existe ou foi removido.
                      </p>
                      <Button onClick={() => router.push("/")} className="mt-4">
                        Voltar para Meus Links
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 lg:px-6 space-y-6">
                    {/* Header com ações */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight break-words">
                          {link.title || "Processando..."}
                        </h1>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {link.flg_ativo && (
                            <Badge variant="default" className="bg-green-600">
                              Ativo
                            </Badge>
                          )}
                          <span className="text-xs sm:text-sm text-muted-foreground truncate">
                            ID: {link.id}
                          </span>
                        </div>
                      </div>
                      {link.weblink && (
                        <Button
                          onClick={() => window.open(link.weblink || "#", "_blank")}
                          className="gap-2 w-full sm:w-auto"
                        >
                          <IconExternalLink className="size-4" />
                          <span className="sm:inline">Abrir Link</span>
                        </Button>
                      )}
                    </div>

                    {/* Layout condicional baseado na permissão RAG */}
                    {hasRagPermission ? (
                      /* Grid 50/50 - Detalhes e Chat */
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Lado Esquerdo - Detalhes do Link */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                              <IconFileText className="size-4 sm:size-5" />
                              Detalhes do Link
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4 sm:space-y-6">
                            {/* URL do Link */}
                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <IconExternalLink className="size-3 sm:size-4" />
                                URL
                              </label>
                              <div className="rounded-lg border bg-muted/50 p-3 sm:p-4 overflow-hidden">
                                {link.weblink ? (
                                  <a
                                    href={link.weblink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline break-all text-xs sm:text-sm"
                                  >
                                    {link.weblink}
                                  </a>
                                ) : (
                                  <span className="text-muted-foreground text-xs sm:text-sm">N/A</span>
                                )}
                              </div>
                            </div>

                            {/* Resumo */}
                            {link.resumo && (
                              <div className="space-y-2">
                                <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                  <IconFileText className="size-3 sm:size-4" />
                                  Resumo
                                </label>
                                <div className="rounded-lg border bg-muted/50 p-3 sm:p-4 max-h-[200px] overflow-y-auto">
                                  <MarkdownRenderer content={link.resumo} className="text-xs sm:text-sm" />
                                </div>
                              </div>
                            )}

                            {/* Datas */}
                            <div className="grid grid-cols-1 gap-3 sm:gap-4">
                              <div className="space-y-2">
                                <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                  <IconCalendar className="size-3 sm:size-4" />
                                  Criado em
                                </label>
                                <div className="rounded-lg border bg-muted/50 p-2 sm:p-3">
                                  <p className="text-xs sm:text-sm">{formatDate(link.created_at)}</p>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                  <IconClock className="size-3 sm:size-4" />
                                  Atualizado em
                                </label>
                                <div className="rounded-lg border bg-muted/50 p-2 sm:p-3">
                                  <p className="text-xs sm:text-sm">{formatDate(link.updated_at)}</p>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Lado Direito - Chat RAG */}
                        <div className="h-[500px] sm:h-[600px] lg:h-[700px]">
                          <RagChat linkId={link.id} linkTitle={link.title || "Sem título"} />
                        </div>
                      </div>
                    ) : (
                      /* Layout sem RAG - Detalhes ocupam toda a largura */
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                            <IconFileText className="size-4 sm:size-5" />
                            Detalhes do Link
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 sm:space-y-6">
                          {/* URL do Link */}
                          <div className="space-y-2">
                            <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                              <IconExternalLink className="size-3 sm:size-4" />
                              URL
                            </label>
                            <div className="rounded-lg border bg-muted/50 p-3 sm:p-4 overflow-hidden">
                              {link.weblink ? (
                                <a
                                  href={link.weblink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline break-all text-xs sm:text-sm"
                                >
                                  {link.weblink}
                                </a>
                              ) : (
                                <span className="text-muted-foreground text-xs sm:text-sm">N/A</span>
                              )}
                            </div>
                          </div>

                          {/* Resumo */}
                          {link.resumo && (
                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <IconFileText className="size-3 sm:size-4" />
                                Resumo
                              </label>
                              <div className="rounded-lg border bg-muted/50 p-3 sm:p-4 max-h-[200px] overflow-y-auto">
                                <MarkdownRenderer content={link.resumo} className="text-xs sm:text-sm" />
                              </div>
                            </div>
                          )}

                          {/* Datas */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <IconCalendar className="size-3 sm:size-4" />
                                Criado em
                              </label>
                              <div className="rounded-lg border bg-muted/50 p-2 sm:p-3">
                                <p className="text-xs sm:text-sm">{formatDate(link.created_at)}</p>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <IconClock className="size-3 sm:size-4" />
                                Atualizado em
                              </label>
                              <div className="rounded-lg border bg-muted/50 p-2 sm:p-3">
                                <p className="text-xs sm:text-sm">{formatDate(link.updated_at)}</p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  )
}

