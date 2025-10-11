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
      content:
        "Hello! I'm your inspection center assistant. How can I help you today? You can ask me about booking appointments, inspection types, pricing, or any other questions.",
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
    "How do I book an appointment?",
    "What types of inspections do you offer?",
    "How much does an inspection cost?",
    "How long does an inspection take?",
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

    // TODO: Integrate with actual chatbot API (Rasa, Dialogflow, or AI SDK)
    // Mock response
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

    if (lowerMessage.includes("book") || lowerMessage.includes("appointment")) {
      return "To book an appointment, click on 'Book Appointment' in your dashboard or navigate to the Appointments section. You'll need to select your vehicle, choose an inspection type, and pick a date and time slot."
    }

    if (lowerMessage.includes("type") || lowerMessage.includes("inspection")) {
      return "We offer three types of inspections:\n\n1. Periodic Inspection - Regular vehicle safety check\n2. Pre-Purchase Inspection - Before buying a used vehicle\n3. Post-Repair Inspection - After major repairs\n\nEach inspection includes a comprehensive check of all major systems."
    }

    if (lowerMessage.includes("cost") || lowerMessage.includes("price") || lowerMessage.includes("much")) {
      return "Our standard inspection fee is $100. This includes a complete vehicle inspection, detailed report, and official certificate valid for one year. Payment can be made online via credit card, PayPal, or bank transfer."
    }

    if (lowerMessage.includes("long") || lowerMessage.includes("time") || lowerMessage.includes("duration")) {
      return "A typical inspection takes approximately 45 minutes to 1 hour. This includes the complete vehicle check, documentation, and certificate generation. We recommend arriving 10 minutes before your scheduled time."
    }

    if (lowerMessage.includes("certificate") || lowerMessage.includes("report")) {
      return "After your inspection is complete, you'll receive:\n\n1. Digital certificate (valid for 1 year)\n2. Detailed inspection report\n3. Photos of any defects found\n\nYou can download these from your dashboard anytime."
    }

    if (lowerMessage.includes("cancel") || lowerMessage.includes("reschedule")) {
      return "You can cancel or reschedule your appointment up to 24 hours before the scheduled time. Go to your Appointments page, select the appointment, and choose 'Cancel' or 'Reschedule'. No fees apply for changes made 24+ hours in advance."
    }

    return "I'm here to help! You can ask me about:\n\n• Booking appointments\n• Inspection types and pricing\n• Certificate information\n• Cancellation policies\n• General questions\n\nWhat would you like to know?"
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          Support Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}>
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                )}
                <div
                  className={`rounded-lg px-4 py-2 max-w-[80%] ${
                    message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.content}</p>
                  <p className="text-xs mt-1 opacity-70">{message.timestamp.toLocaleTimeString()}</p>
                </div>
                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
                    <User className="h-5 w-5 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div className="rounded-lg px-4 py-2 bg-muted">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" />
                    <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:0.2s]" />
                    <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {quickReplies.map((reply) => (
              <Button
                key={reply}
                variant="outline"
                size="sm"
                onClick={() => handleSend(reply)}
                className="text-xs bg-transparent"
              >
                {reply}
              </Button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
            />
            <Button onClick={() => handleSend()} disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
