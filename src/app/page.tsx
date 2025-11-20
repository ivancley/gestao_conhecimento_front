"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { ProtectedRoute } from "@/components/protected-route"
import { WebLinksTable } from "@/components/weblinks-table"
import { Button } from "@/components/ui/button"
import { IconPlus } from "@tabler/icons-react"

export default function Page() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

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
                <SectionCards showProcessingCard />
                
                {/* Header com botão de adicionar */}
                <div className="flex items-center justify-between px-4 lg:px-6">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Meus Links</h2>
                    <p className="text-muted-foreground">
                      Gerencie seus links salvos
                    </p>
                  </div>
                  <Button onClick={() => setIsAddModalOpen(true)}>
                    <IconPlus className="mr-2 size-4" />
                    Adicionar Link
                  </Button>
                </div>

                {/* Tabela de WebLinks */}
                <div className="px-4 lg:px-6">
                  <WebLinksTable 
                    isAddModalOpen={isAddModalOpen}
                    setIsAddModalOpen={setIsAddModalOpen}
                  />
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  )
}
