"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"
import { getErrorFromResponse } from "@/lib/error-handler"
import { UserPermissionsModal } from "@/components/user-permissions-modal"
import { IconEdit } from "@tabler/icons-react"

type Usuario = {
  id: string
  nome: string
  email: string
  flg_ativo: boolean
  flg_excluido: boolean
  created_at: string
  updated_at: string
}

export default function UsuariosPage() {
  const { fetchWithAuth } = useAuth()
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const params = new URLSearchParams({
          skip: "0",
          limit: "50",
          sort_by: "created_at",
          sort_dir: "desc",
        })
        const response = await fetchWithAuth(`${API_URL}/api/v1/usuarios/?${params.toString()}`)

        if (!response.ok) {
          const errorMessage = await getErrorFromResponse(response, "Erro ao carregar usuários")
          toast.error(errorMessage || "Erro ao carregar usuários")
          setUsuarios([])
          return
        }

        const responseData = await response.json()
        const data = responseData.data || responseData
        const items = Array.isArray(data) ? data : data.items || []
        setUsuarios(items)
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Erro ao carregar usuários")
        setUsuarios([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchUsuarios()
  }, [fetchWithAuth, API_URL])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleEditUser = (user: Usuario) => {
    setSelectedUser(user)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setSelectedUser(null)
  }

  const handlePermissionsUpdated = () => {
    // Recarregar a lista de usuários após atualizar permissões
    const fetchUsuarios = async () => {
      try {
        const params = new URLSearchParams({
          skip: "0",
          limit: "50",
          sort_by: "created_at",
          sort_dir: "desc",
        })
        const response = await fetchWithAuth(`${API_URL}/api/v1/usuarios/?${params.toString()}`)

        if (!response.ok) {
          const errorMessage = await getErrorFromResponse(response, "Erro ao carregar usuários")
          toast.error(errorMessage || "Erro ao carregar usuários")
          return
        }

        const responseData = await response.json()
        const data = responseData.data || responseData
        const items = Array.isArray(data) ? data : data.items || []
        setUsuarios(items)
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Erro ao carregar usuários")
      }
    }
    fetchUsuarios()
  }

  return (
    <ProtectedRoute>
      <SidebarProvider
        style={{
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties}
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <div className="px-4 lg:px-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Usuários</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <div className="space-y-4">
                          <Skeleton className="h-10 w-full" />
                          <Skeleton className="h-[400px] w-full" />
                        </div>
                      ) : (
                        <div className="rounded-md border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Nome</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Criado em</TableHead>
                                <TableHead>Atualizado em</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Ações</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {usuarios.length === 0 ? (
                                <TableRow>
                                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                                    Nenhum usuário encontrado
                                  </TableCell>
                                </TableRow>
                              ) : (
                                usuarios.map((u) => (
                                  <TableRow key={u.id}>
                                    <TableCell className="font-medium">{u.nome}</TableCell>
                                    <TableCell>{u.email}</TableCell>
                                    <TableCell>{formatDate(u.created_at)}</TableCell>
                                    <TableCell>{formatDate(u.updated_at)}</TableCell>
                                    <TableCell>{u.flg_ativo ? "Ativo" : "Inativo"}</TableCell>
                                    <TableCell className="text-right">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEditUser(u)}
                                        title="Editar permissões"
                                      >
                                        <IconEdit className="size-4" />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>

      {/* Modal de Permissões */}
      <UserPermissionsModal
        open={isModalOpen}
        onClose={handleModalClose}
        user={selectedUser}
        onPermissionsUpdated={handlePermissionsUpdated}
      />
    </ProtectedRoute>
  )
}


