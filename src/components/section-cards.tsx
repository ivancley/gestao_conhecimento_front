"use client"

import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"
import { Loader2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useWebLinks } from "@/hooks/use-weblinks"

interface SectionCardsProps {
  showProcessingCard?: boolean
}

export function SectionCards({ showProcessingCard = false }: SectionCardsProps) {
  const { total, isLoading, processingLinks, deleteWebLink } = useWebLinks()
  const truncate = (text: string, max = 50) => (text.length > max ? `${text.slice(0, max)}...` : text)

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card flex flex-col gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6">
      <div className="flex flex-col gap-4 @xl/main:flex-row">
        <Card className="@container/card @xl/main:w-[20%]">
          <CardHeader>
            <CardDescription>Total de Links</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {isLoading ? "..." : total}
            </CardTitle>
          </CardHeader>
        </Card>

      </div>
    </div>
  )
}
