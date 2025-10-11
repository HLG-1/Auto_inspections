import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Chatbot } from "@/components/chat/chatbot"

export default function ChatPage() {
  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Support Chat</h1>
          <p className="text-muted-foreground">Get instant help with your questions</p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Chatbot />
        </div>
      </div>
    </DashboardLayout>
  )
}
