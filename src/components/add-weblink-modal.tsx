"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { IconLink } from "@tabler/icons-react"

interface AddWebLinkModalProps {
  open: boolean
  onClose: () => void
  onAdd: (weblink: string) => Promise<boolean>
}

export function AddWebLinkModal({ open, onClose, onAdd }: AddWebLinkModalProps) {
  const [weblink, setWeblink] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Validação de URL
  const isValidUrl = (url: string) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!weblink.trim()) {
      setError("Por favor, insira um link")
      return
    }

    if (!isValidUrl(weblink.trim())) {
      setError("Por favor, insira uma URL válida (ex: https://exemplo.com)")
      return
    }

    setError("")
    setIsSubmitting(true)
    const success = await onAdd(weblink.trim())
    setIsSubmitting(false)

    if (success) {
      setWeblink("")
      onClose()
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setWeblink("")
      setError("")
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Link</DialogTitle>
          <DialogDescription>
            Cole o link que você deseja salvar. O sistema irá processar automaticamente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="weblink">Link</Label>
              <div className="relative">
                <IconLink className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="weblink"
                  type="url"
                  placeholder="https://exemplo.com/artigo"
                  value={weblink}
                  onChange={(e) => setWeblink(e.target.value)}
                  className="pl-9"
                  required
                  disabled={isSubmitting}
                  autoFocus
                />
              </div>
              {error && (
                <p className="text-xs text-red-600">{error}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Cole a URL completa do site ou artigo que deseja salvar
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || !weblink.trim() || !isValidUrl(weblink.trim())}>
              {isSubmitting ? "Adicionando..." : "Adicionar Link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

