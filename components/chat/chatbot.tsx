"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Bonjour ! Je suis votre assistant du centre d'inspection. Comment puis-je vous aider aujourd'hui ?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const quickReplies = [
    "Prendre rendez-vous",
    "Types d'inspection",
    "Tarifs",
    "Durée inspection",
  ]

  const handleSend = async (message?: string) => {
    const messageText = message || input
    if (!messageText.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    const botResponse = getBotResponse(messageText)
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: botResponse,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, assistantMessage])
    setIsTyping(false)
  }

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase()

    if (lowerMessage.includes("rendez") || lowerMessage.includes("book")) {
      return "Pour réserver un rendez-vous, cliquez sur 'Réserver' dans votre tableau de bord. Vous devrez sélectionner votre véhicule, le type d'inspection et la date souhaitée."
    }

    if (lowerMessage.includes("type") || lowerMessage.includes("inspection")) {
      return "Nous proposons 3 types d'inspections :\n\n• Inspection périodique - Contrôle de sécurité régulier\n• Inspection pré-achat - Avant l'achat d'un véhicule d'occasion\n• Inspection post-réparation - Après des réparations majeures"
    }

    if (lowerMessage.includes("tarif") || lowerMessage.includes("prix") || lowerMessage.includes("coût")) {
      return "Notre tarif standard est de 100€. Cela comprend l'inspection complète, le rapport détaillé et le certificat officiel valable 1 an."
    }

    if (lowerMessage.includes("durée") || lowerMessage.includes("temps") || lowerMessage.includes("long")) {
      return "Une inspection prend environ 45 minutes à 1 heure. Nous vous recommandons d'arriver 10 minutes avant l'heure prévue."
    }

    return "Je suis là pour vous aider ! Posez-moi vos questions sur les rendez-vous, les types d'inspection, les tarifs ou toute autre information."
  }

  return (
    <div className="chatbot-wrapper !flex !items-center !justify-center !min-h-screen !bg-gradient-to-br !from-slate-50 !to-slate-100 !p-4">
      <Card className="!w-full !max-w-2xl !h-[700px] !flex !flex-col !shadow-2xl !overflow-hidden">
        <CardHeader className="!border-b !bg-gradient-to-r !from-red-600 !to-red-700 !text-white !flex-shrink-0">
          <CardTitle className="!flex !items-center !gap-3">
            <div className="!p-2 !bg-white/20 !rounded-lg">
              <Bot className="!h-6 !w-6" />
            </div>
            <div>
              <div className="!text-lg !font-semibold">Assistant Centre d'Inspection</div>
              <div className="!text-xs !font-normal !opacity-90">En ligne - Répond en quelques secondes</div>
            </div>
          </CardTitle>
        </CardHeader>

        <div className="!flex-1 !flex !flex-col !overflow-hidden !min-h-0">
          <ScrollArea className="!flex-1 !p-6 !overflow-y-auto" ref={scrollRef}>
            <div className="!space-y-6">
              {messages.map((message) => (
                <div key={message.id} className={`!flex !gap-3 ${message.role === "user" ? "!justify-end" : "!justify-start"}`}>
                  {message.role === "assistant" && (
                    <div className="!flex !h-10 !w-10 !shrink-0 !items-center !justify-center !rounded-full !bg-red-100">
                      <Bot className="!h-5 !w-5 !text-red-600" />
                    </div>
                  )}
                  <div className={`!flex !flex-col ${message.role === "user" ? "!items-end" : "!items-start"}`}>
                    <div
                      className={`!rounded-2xl !px-5 !py-3 !max-w-md !shadow-sm ${
                        message.role === "user" 
                          ? "!bg-red-600 !text-white !rounded-tr-sm" 
                          : "!bg-slate-900 !text-white !border !border-slate-700 !rounded-tl-sm"
                      }`}
                    >
                      <p className="!text-sm !leading-relaxed !whitespace-pre-line">{message.content}</p>
                    </div>
                    <p className="!text-xs !text-slate-400 !mt-1 !px-2">
                      {message.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {message.role === "user" && (
                    <div className="!flex !h-10 !w-10 !shrink-0 !items-center !justify-center !rounded-full !bg-slate-700">
                      <User className="!h-5 !w-5 !text-white" />
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="!flex !gap-3">
                  <div className="!flex !h-10 !w-10 !shrink-0 !items-center !justify-center !rounded-full !bg-red-100">
                    <Bot className="!h-5 !w-5 !text-red-600" />
                  </div>
                  <div className="!rounded-2xl !rounded-tl-sm !px-5 !py-3 !bg-slate-900 !text-white !border !border-slate-700 !shadow-sm">
                    <div className="!flex !gap-1.5">
                      <div className="!h-2.5 !w-2.5 !rounded-full !bg-slate-400 !animate-bounce" />
                      <div className="!h-2.5 !w-2.5 !rounded-full !bg-slate-400 !animate-bounce [animation-delay:0.2s]" />
                      <div className="!h-2.5 !w-2.5 !rounded-full !bg-slate-400 !animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="!border-t !border-slate-200 !bg-slate-50 !px-4 !py-2 !flex-shrink-0">
            <div className="!flex !flex-wrap !gap-2 !justify-center">
              {quickReplies.map((reply) => (
                <Button
                  key={reply}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSend(reply)}
                  className="!rounded-full !text-xs !bg-white !text-slate-700 !border-slate-300 hover:!bg-red-50 hover:!text-red-600 hover:!border-red-400 !transition-all !px-3 !py-1.5 !font-normal !shadow-sm"
                >
                  {reply}
                </Button>
              ))}
            </div>
          </div>

          <div className="!border-t !bg-white !p-4 !flex-shrink-0">
            <div className="!flex !gap-3 !items-center">
              <Input
                placeholder="Tapez votre message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
                className="!flex-1 !rounded-full !border-slate-300 focus:!border-red-500 focus:!ring-2 focus:!ring-red-200 !px-5 !h-12 !bg-white"
              />
              <Button 
                onClick={() => handleSend()} 
                disabled={!input.trim()}
                className="!rounded-full !h-12 !w-12 !p-0 !bg-red-600 hover:!bg-red-700 disabled:!opacity-50 !flex-shrink-0"
              >
                <Send className="!h-5 !w-5" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}