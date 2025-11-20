"use client"

import { marked } from "marked"
import { cn } from "@/lib/utils"

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  // Configurar marked para renderização segura
  marked.setOptions({
    breaks: true, // Converter quebras de linha em <br>
    gfm: true, // GitHub Flavored Markdown
  })

  // Renderizar markdown para HTML
  const htmlContent = marked(content)

  return (
    <div
      className={cn(
        "prose prose-sm max-w-none",
        // Estilos customizados para seguir o design system
        "prose-headings:text-foreground prose-headings:font-semibold",
        "prose-h1:text-lg prose-h1:mb-3 prose-h1:mt-4",
        "prose-h2:text-base prose-h2:mb-2 prose-h2:mt-3",
        "prose-h3:text-sm prose-h3:mb-2 prose-h3:mt-2",
        "prose-p:text-foreground prose-p:mb-2 prose-p:leading-relaxed",
        "prose-strong:text-foreground prose-strong:font-semibold",
        "prose-em:text-foreground prose-em:italic",
        "prose-ul:text-foreground prose-ul:mb-2",
        "prose-ol:text-foreground prose-ol:mb-2",
        "prose-li:text-foreground prose-li:mb-1",
        "prose-blockquote:text-muted-foreground prose-blockquote:border-l-4 prose-blockquote:border-muted prose-blockquote:pl-4 prose-blockquote:italic",
        "prose-code:text-foreground prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs",
        "prose-pre:text-foreground prose-pre:bg-muted prose-pre:p-3 prose-pre:rounded-lg prose-pre:overflow-x-auto",
        "prose-pre:border prose-pre:border-border",
        "prose-hr:border-border prose-hr:my-4",
        className
      )}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  )
}
