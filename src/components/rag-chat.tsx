"use client"

import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { IconSend, IconTrash, IconRobot, IconUser, IconAlertCircle } from "@tabler/icons-react"
import { toast } from "sonner"
import { getErrorFromResponse } from "@/lib/error-handler"

interface Message {
  id: string
  type: "user" | "assistant" | "welcome" | "error"
  content: string
  timestamp: Date
  confidence?: number
  input_tokens?: number
  output_tokens?: number
}

interface RagChatProps {
  linkId: string
  linkTitle: string
}

export function RagChat({ linkId }: RagChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [totalInputTokens, setTotalInputTokens] = useState(0)
  const [totalOutputTokens, setTotalOutputTokens] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { fetchWithAuth } = useAuth()

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
  const STORAGE_KEY = `rag-chat-${linkId}`

  // Carregar histórico do localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const data = JSON.parse(stored)
        setMessages(data.messages.map((m: Message) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })))
        setTotalInputTokens(data.totalInputTokens || 0)
        setTotalOutputTokens(data.totalOutputTokens || 0)
      } catch (e) {
        console.error("Erro ao carregar histórico:", e)
      }
    } else {
      // Adicionar mensagem de boas-vindas
      const welcomeMessage: Message = {
        id: "welcome",
        type: "welcome",
        content: `Olá! 👋\n\nEu posso responder perguntas sobre o conteúdo deste link.\n\nFaça suas perguntas e eu usarei o conhecimento extraído para te ajudar!`,
        timestamp: new Date(),
      }
      setMessages([welcomeMessage])
    }
  }, [linkId, STORAGE_KEY])

  // Salvar no localStorage quando mensagens mudarem
  useEffect(() => {
    if (messages.length > 0 && messages[0].type !== "welcome") {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          messages,
          totalInputTokens,
          totalOutputTokens,
        })
      )
    }
  }, [messages, totalInputTokens, totalOutputTokens, STORAGE_KEY])

  // Scroll para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleSendQuestion = async () => {
    if (question.trim().length < 3) {
      toast.error("A pergunta deve ter no mínimo 3 caracteres")
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: question.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setQuestion("")
    setIsLoading(true)

    try {
      const response = await fetchWithAuth(
        `${API_URL}/api/v1/web_links/${linkId}/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ question: userMessage.content }),
        }
      )

      const responseData = await response.json()

      if (!response.ok) {
        if (response.status === 404) {
          const errorMessage: Message = {
            id: Date.now().toString(),
            type: "error",
            content:
              "Este link ainda está sendo processado. Por favor, aguarde alguns minutos e tente novamente.",
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, errorMessage])
          setIsProcessing(true)
        } else {
          const errorMessage = await getErrorFromResponse(response, "Erro ao processar pergunta")
          throw new Error(errorMessage || "Erro ao processar pergunta")
        }
      } else {
        const data = responseData.data || responseData

        const assistantMessage: Message = {
          id: Date.now().toString(),
          type: "assistant",
          content: data.answer,
          timestamp: new Date(),
          confidence: data.confidence,
          input_tokens: data.input_tokens,
          output_tokens: data.output_tokens,
        }

        setMessages((prev) => [...prev, assistantMessage])
        setTotalInputTokens((prev) => prev + (data.input_tokens || 0))
        setTotalOutputTokens((prev) => prev + (data.output_tokens || 0))
        setIsProcessing(false)
      }
    } catch (error) {
      console.error("Erro ao enviar pergunta:", error)
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: "error",
        content: error instanceof Error ? error.message : "Desculpe, ocorreu um erro ao processar sua pergunta. Tente novamente.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearChat = () => {
    localStorage.removeItem(STORAGE_KEY)
    setMessages([
      {
        id: "welcome",
        type: "welcome",
        content: `Olá! 👋\n\nEu posso responder perguntas sobre o conteúdo deste link.\n\nFaça suas perguntas e eu usarei o conhecimento extraído para te ajudar!`,
        timestamp: new Date(),
      },
    ])
    setTotalInputTokens(0)
    setTotalOutputTokens(0)
    setIsProcessing(false)
    toast.success("Conversa limpa com sucesso")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendQuestion()
    }
  }

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <IconRobot className="size-4 sm:size-5 shrink-0" />
              <span className="truncate">Chat RAG</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClearChat}
                title="Limpar conversa"
                className="shrink-0"
              >
                <IconTrash className="size-3 sm:size-4" />
              </Button>
            </CardTitle>
        {/* Contador de tokens */}
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <Badge variant="outline" className="text-[10px] sm:text-xs">
            Tokens In: {totalInputTokens.toLocaleString()}
          </Badge>
          <Badge variant="outline" className="text-[10px] sm:text-xs">
            Tokens Out: {totalOutputTokens.toLocaleString()}
          </Badge>
          <Badge variant="outline" className="text-[10px] sm:text-xs">
            Total: {(totalInputTokens + totalOutputTokens).toLocaleString()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col p-0 overflow-hidden min-h-0">
        {/* Área de mensagens com scroll */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 min-h-0">
          <div className="space-y-3 sm:space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`flex max-w-[85%] sm:max-w-[80%] gap-2 ${
                  message.type === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`flex size-6 sm:size-8 shrink-0 items-center justify-center rounded-full ${
                    message.type === "user"
                      ? "bg-primary text-primary-foreground"
                      : message.type === "error"
                      ? "bg-red-100 text-red-600"
                      : "bg-muted"
                  }`}
                >
                  {message.type === "user" ? (
                    <IconUser className="size-3 sm:size-4" />
                  ) : message.type === "error" ? (
                    <IconAlertCircle className="size-3 sm:size-4" />
                  ) : (
                    <IconRobot className="size-3 sm:size-4" />
                  )}
                </div>

                {/* Mensagem */}
                <div className="flex flex-col gap-1">
                  <div
                    className={`rounded-lg px-3 py-2 sm:px-4 ${
                      message.type === "user"
                        ? "bg-primary text-primary-foreground"
                        : message.type === "error"
                        ? "border border-red-200 bg-red-50 text-red-900"
                        : message.type === "welcome"
                        ? "border bg-blue-50 text-blue-900"
                        : "bg-muted"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-xs sm:text-sm break-words">
                      {message.content}
                    </p>
            
                  </div>

                  {/* Timestamp */}
                  <span
                    className={`text-[10px] sm:text-xs text-muted-foreground ${
                      message.type === "user" ? "text-right" : "text-left"
                    }`}
                  >
                    {formatTime(message.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Campo de entrada */}
        <div className="border-t p-3 sm:p-4 shrink-0">
          {isProcessing && (
            <div className="mb-2 rounded bg-yellow-50 p-2 text-[10px] sm:text-xs text-yellow-800">
              ⏳ Este link ainda está sendo processado. Aguarde alguns minutos.
            </div>
          )}
          <div className="flex gap-2">
            <Input
              placeholder="Digite sua pergunta..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading || isProcessing}
              className="flex-1 text-xs sm:text-sm"
            />
            <Button
              onClick={handleSendQuestion}
              disabled={isLoading || question.trim().length < 3 || isProcessing}
              size="icon"
              className="shrink-0"
            >
              <IconSend className="size-3 sm:size-4" />
            </Button>
          </div>
          <p className="mt-1 sm:mt-2 text-[10px] sm:text-xs text-muted-foreground">
            Pressione Enter para enviar • Mínimo 3 caracteres
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

