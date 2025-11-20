"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  IconEye,
  IconTrash,
  IconSearch,
  IconX,
  IconLink,
  IconLoader2,
} from "@tabler/icons-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useWebLinks, isLinkProcessing } from "@/hooks/use-weblinks"
import { AddWebLinkModal } from "@/components/add-weblink-modal"

interface WebLinksTableProps {
  isAddModalOpen: boolean
  setIsAddModalOpen: (open: boolean) => void
}

export function WebLinksTable({ isAddModalOpen, setIsAddModalOpen }: WebLinksTableProps) {
  const router = useRouter()
  const {
    weblinks,
    total,
    page,
    setPage,
    isLoading,
    searchTerm,
    searchInput,
    setSearchInput,
    executeSearch,
    deleteWebLink,
    createWebLink,
    totalPages,
  } = useWebLinks()

  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleDelete = async () => {
    if (deleteId) {
      await deleteWebLink(deleteId)
      setDeleteId(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const truncate = (text: string, max = 50) => (text.length > max ? `${text.slice(0, max)}...` : text)


  if (isLoading && weblinks.length === 0) {
    return (
      <>
        <AddWebLinkModal
          open={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={createWebLink}
        />
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </>
    )
  }

  if (weblinks.length === 0 && !searchTerm) {
    return (
      <>
        <AddWebLinkModal
          open={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={createWebLink}
        />
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
            <IconLink className="size-6 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">Nenhum link adicionado</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Você ainda não adicionou nenhum link. Comece adicionando seu primeiro link!
          </p>
        </div>
      </>
    )
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    executeSearch()
  }

  const handleClearSearch = () => {
    setSearchInput("")
    if (searchTerm) {
      executeSearch()
    }
  }

  // Removido filtro que estava escondendo links em processamento
  // const titledWeblinks = weblinks.filter((link) => link.title !== null && link.title !== "")

  return (
    <div className="space-y-4">
      {/* Busca */}
      <div className="flex items-center gap-2">
        <form onSubmit={handleSearch} className="relative flex flex-1 gap-2">
          <div className="relative flex-1">
            <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar links..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <IconX className="size-4" />
              </button>
            )}
          </div>
          <Button type="submit" variant="default">
            <IconSearch className="mr-2 size-4" />
            Pesquisar
          </Button>
        </form>
      </div>

      {/* Tabela */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Link</TableHead>
              <TableHead>Data de Criação</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {weblinks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  {searchTerm 
                    ? `Nenhum link encontrado com "${searchTerm}"`
                    : "Nenhum link encontrado"}
                </TableCell>
              </TableRow>
            ) : (
              weblinks.map((link) => {
                const isProcessing = isLinkProcessing(link)
                
                return (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {isProcessing && (
                          <IconLoader2
                            className="size-4 animate-spin text-blue-500"
                            title="Processando..."
                            aria-label="Processando..."
                            role="status"
                          />
                        )}
                        <span title={link.title || ""}>{truncate(link.title || "Processando...", 50)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-md truncate">
                      <a
                        href={link.weblink || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                        title={link.weblink || ""}
                      >
                        {truncate(link.weblink || "N/A", 50)}
                      </a>
                    </TableCell>
                    <TableCell>{formatDate(link.created_at)}</TableCell>
                    <TableCell className="text-right">
                      {isProcessing ? null : (
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => router.push(`/links/${link.id}`)}
                            title="Visualizar detalhes"
                          >
                            <IconEye className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(link.id)}
                            title="Excluir"
                            className="text-red-600 hover:text-red-700"
                          >
                            <IconTrash className="size-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {weblinks.length} de {total} links
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              Anterior
            </Button>
            <div className="flex items-center gap-1">
              <span className="text-sm">
                Página {page} de {totalPages}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este link? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de Adicionar Link */}
      <AddWebLinkModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={createWebLink}
      />
    </div>
  )
}
