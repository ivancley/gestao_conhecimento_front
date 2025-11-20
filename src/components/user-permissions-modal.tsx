"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"
import { getErrorFromResponse } from "@/lib/error-handler"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { IconUser, IconShield, IconRobot, IconLink, IconSettings } from "@tabler/icons-react"

interface UserPermissionsModalProps {
  open: boolean
  onClose: () => void
  user: {
    id: string
    nome: string
    email: string
    permissoes?: string[]
  } | null
  onPermissionsUpdated: () => void
}

const PERMISSIONS = [
  {
    key: "LINK",
    label: "Gerenciar Links",
    description: "Permite criar, editar e excluir links",
    icon: IconLink,
    color: "bg-blue-500"
  },
  {
    key: "RAG",
    label: "Chat RAG",
    description: "Permite usar o sistema de chat inteligente",
    icon: IconRobot,
    color: "bg-green-500"
  },
  {
    key: "ADMIN",
    label: "Administrador",
    description: "Acesso completo ao sistema",
    icon: IconShield,
    color: "bg-red-500"
  }
]

export function UserPermissionsModal({ 
  open, 
  onClose, 
  user, 
  onPermissionsUpdated 
}: UserPermissionsModalProps) {
  const { fetchWithAuth, user: currentUser } = useAuth()
  const [permissions, setPermissions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
  
  // Verificar se é o próprio usuário
  const isOwnUser = currentUser?.id === user?.id

  // Carregar permissões quando o modal abrir
  useEffect(() => {
    if (open && user) {
      setPermissions(user.permissoes || [])
    }
  }, [open, user])

  const handlePermissionToggle = (permissionKey: string) => {
    if (isOwnUser) return // Não permite alterar próprias permissões
    
    setPermissions(prev => 
      prev.includes(permissionKey)
        ? prev.filter(p => p !== permissionKey)
        : [...prev, permissionKey]
    )
  }

  const handleSave = async () => {
    if (!user || isOwnUser) return

    setIsSaving(true)
    try {
      const response = await fetchWithAuth(
        `${API_URL}/api/v1/usuarios/${user.id}/permissoes`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ permissoes: permissions }),
        }
      )

      if (!response.ok) {
        const errorMessage = await getErrorFromResponse(response, "Erro ao atualizar permissões")
        throw new Error(errorMessage || "Erro ao atualizar permissões")
      }

      toast.success("Permissões atualizadas com sucesso!")
      onPermissionsUpdated()
      onClose()
    } catch (error) {
      console.error("Erro ao salvar permissões:", error)
      toast.error(error instanceof Error ? error.message : "Erro ao atualizar permissões")
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    if (!isSaving) {
      onClose()
    }
  }

  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconSettings className="size-5" />
            Gerenciar Permissões
          </DialogTitle>
          <DialogDescription>
            Configure as permissões para <strong>{user.nome}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Informações do usuário */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <IconUser className="size-4" />
                Informações do Usuário
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Nome</Label>
                  <p className="text-sm font-medium">{user.nome}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <p className="text-sm">{user.email}</p>
                </div>
                {isOwnUser && (
                  <Badge variant="outline" className="text-orange-600 border-orange-200">
                    Você não pode alterar suas próprias permissões
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Permissões */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Permissões Disponíveis</CardTitle>
              <CardDescription className="text-xs">
                Selecione as permissões que este usuário deve ter
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {PERMISSIONS.map((permission) => {
                const IconComponent = permission.icon
                const isEnabled = permissions.includes(permission.key)
                
                return (
                  <div 
                    key={permission.key}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                      isEnabled 
                        ? "bg-muted/50 border-primary/20" 
                        : "bg-background border-border"
                    } ${isOwnUser ? "opacity-50" : ""}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${permission.color} text-white`}>
                        <IconComponent className="size-4" />
                      </div>
                      <div>
                        <Label className="text-sm font-medium cursor-pointer">
                          {permission.label}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={() => handlePermissionToggle(permission.key)}
                      disabled={isOwnUser}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isSaving}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSave}
            disabled={isOwnUser || isSaving}
            className="min-w-[100px]"
          >
            {isSaving ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
