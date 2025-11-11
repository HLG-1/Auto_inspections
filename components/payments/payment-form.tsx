"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { loadStripe, StripeElementsOptions } from "@stripe/stripe-js"
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Lock, CheckCircle, Loader2 } from "lucide-react"

interface PaymentFormProps {
  appointmentId: string
  amount: number
}

// Initialiser Stripe avec la clé publique
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

function PaymentFormContent({ appointmentId, amount }: PaymentFormProps) {
  const { user } = useAuth()
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePayment = async () => {
    if (!stripe || !elements || !user?.id) {
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Pour PayPal, rediriger vers PayPal (à implémenter)
      if (paymentMethod === "paypal") {
        alert("PayPal sera disponible prochainement. Veuillez utiliser une carte bancaire.")
        setIsProcessing(false)
        return
      }

      // Pour virement bancaire, créer un PaymentIntent Stripe (obligatoire)
      if (paymentMethod === "bank") {
        if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
          throw new Error('Stripe est requis pour tous les paiements. Veuillez configurer NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY dans .env.local')
        }

        const intentResponse = await fetch('/api/payments/create-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appointmentId: parseInt(appointmentId, 10),
            amount: amount,
            userId: user.id,
          }),
        })

        const intentData = await intentResponse.json()
        if (!intentResponse.ok) {
          throw new Error(intentData.error || 'Erreur lors de la création du PaymentIntent')
        }

        // Créer le paiement avec statut "pending" pour virement
        const response = await fetch('/api/payments/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentIntentId: intentData.paymentIntentId,
            appointmentId: parseInt(appointmentId, 10),
            amount: amount,
            paymentMethod: "bank",
            userId: user.id,
          }),
        })

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error || 'Erreur lors du paiement')
        }

        alert("Virement bancaire initié. Votre rendez-vous sera confirmé après réception du paiement.")
        router.push('/appointments')
        return
      }

      // Pour carte bancaire, utiliser Stripe (obligatoire)
      if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
        throw new Error('Stripe n\'est pas configuré. Veuillez ajouter NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY dans .env.local')
      }

      // Créer un PaymentIntent
      const intentResponse = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: parseInt(appointmentId, 10),
          amount: amount,
          userId: user.id,
        }),
      })

      const intentData = await intentResponse.json()
      if (!intentResponse.ok) {
        throw new Error(intentData.error || 'Erreur lors de la création du PaymentIntent')
      }

      // Confirmer le paiement avec Stripe
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret: intentData.clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/payment/success?appointmentId=${appointmentId}`,
        },
        redirect: 'if_required',
      })

      if (confirmError) {
        setError(confirmError.message || 'Erreur lors du paiement')
        setIsProcessing(false)
        return
      }

      // Si le paiement a réussi sans redirection
      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Confirmer le paiement dans notre base de données
        const confirmResponse = await fetch('/api/payments/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id,
            appointmentId: parseInt(appointmentId, 10),
            amount: amount,
            paymentMethod: "card",
            userId: user.id,
          }),
        })

        const confirmData = await confirmResponse.json()
        if (!confirmResponse.ok) {
          throw new Error(confirmData.error || 'Erreur lors de la confirmation du paiement')
        }

        // Rediriger vers la page de succès
        router.push(`/payment/success?appointmentId=${appointmentId}`)
      }
    } catch (error) {
      console.error('Erreur de paiement:', error)
      setError(error instanceof Error ? error.message : 'Erreur lors du traitement du paiement')
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg bg-muted p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">ID du rendez-vous:</span>
          <span className="font-medium">#{appointmentId}</span>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm text-muted-foreground">Frais d'inspection:</span>
          <span className="text-2xl font-bold">{amount}€</span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Méthode de paiement</label>
        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="card">Carte de crédit/débit (Stripe)</SelectItem>
            <SelectItem value="paypal">PayPal (Bientôt disponible)</SelectItem>
            <SelectItem value="bank">Virement bancaire</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {paymentMethod === "card" && (
        <div className="space-y-4">
          <PaymentElement />
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}
        </div>
      )}

      {paymentMethod === "paypal" && (
        <div className="text-center py-8 text-muted-foreground">
          <p>L'intégration PayPal sera disponible prochainement.</p>
          <p className="text-sm mt-2">Veuillez utiliser une carte bancaire pour le moment.</p>
        </div>
      )}

      {paymentMethod === "bank" && (
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground mb-4">
            Les instructions de virement vous seront envoyées par email après confirmation.
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-muted-foreground rounded-lg bg-blue-50 p-3">
        <Lock className="h-4 w-4 text-blue-600" />
        <span>Vos informations de paiement sont sécurisées et cryptées par Stripe</span>
      </div>

      <Button 
        className="w-full" 
        onClick={handlePayment} 
        disabled={isProcessing || !stripe || !elements || !user?.id || paymentMethod === "paypal"}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Traitement en cours...
          </>
        ) : (
          `Payer ${amount}€`
        )}
      </Button>
    </div>
  )
}

export function PaymentForm({ appointmentId, amount }: PaymentFormProps) {
  const { user } = useAuth()
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Créer un PaymentIntent au chargement
    if (user?.id) {
      fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: parseInt(appointmentId, 10),
          amount: amount,
          userId: user.id,
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            console.error('Erreur Stripe:', data.error)
            alert(`Erreur de configuration Stripe: ${data.error}\n\n${data.instructions || ''}`)
          } else if (data.clientSecret) {
            setClientSecret(data.clientSecret)
          }
          setIsLoading(false)
        })
        .catch((err) => {
          console.error('Erreur lors de la création du PaymentIntent:', err)
          setIsLoading(false)
        })
    } else {
      setIsLoading(false)
    }
  }, [appointmentId, amount, user?.id])

  const options: StripeElementsOptions = {
    clientSecret: clientSecret || undefined,
    appearance: {
      theme: 'stripe',
    },
    locale: 'fr',
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Paiement</CardTitle>
        <CardDescription>Complétez votre paiement pour confirmer le rendez-vous</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Elements stripe={stripePromise} options={options}>
            <PaymentFormContent appointmentId={appointmentId} amount={amount} />
          </Elements>
        )}
      </CardContent>
    </Card>
  )
}
