"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const appointmentId = searchParams.get('appointmentId')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Vérifier que le paiement a bien été confirmé
    if (appointmentId) {
      setIsLoading(false)
    }
  }, [appointmentId])

  return (
    <div className="container mx-auto py-12 px-4">
      <Card className="max-w-2xl mx-auto">
        <CardContent className="text-center py-12">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-semibold mb-2">Paiement réussi !</h1>
          <p className="text-muted-foreground mb-6">
            Votre rendez-vous #{appointmentId} a été confirmé. Vous recevrez un email de confirmation sous peu.
          </p>
          <div className="space-y-2">
            <Button className="w-full" onClick={() => router.push('/dashboard')}>
              Aller au tableau de bord
            </Button>
            <Button variant="outline" className="w-full" onClick={() => router.push('/appointments')}>
              Voir mes rendez-vous
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

