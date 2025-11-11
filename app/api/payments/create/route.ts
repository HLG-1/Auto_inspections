import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { stripe } from "@/lib/stripe"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { paymentIntentId, appointmentId, amount, paymentMethod, userId } = body

    // Validation
    if (!paymentIntentId || !appointmentId || !amount || !userId) {
      return NextResponse.json(
        { error: "paymentIntentId, appointmentId, amount et userId sont obligatoires" },
        { status: 400 }
      )
    }

    console.log('💳 [PAYMENT] Confirmation du paiement:', { paymentIntentId, appointmentId, amount, userId })

    // Stripe est obligatoire pour les paiements réels
    if (!stripe) {
      return NextResponse.json(
        { 
          error: "Stripe n'est pas configuré. Veuillez configurer STRIPE_SECRET_KEY dans votre fichier .env.local",
          instructions: "Consultez GUIDE_PAIEMENT_STRIPE.md pour les instructions de configuration"
        },
        { status: 500 }
      )
    }

    // Vérification du paiement avec Stripe
    // Vérifier le PaymentIntent avec Stripe
    let stripePaymentIntent
    try {
      stripePaymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    } catch (error) {
      return NextResponse.json(
        { error: "PaymentIntent non trouvé dans Stripe" },
        { status: 404 }
      )
    }

    // Vérifier le statut du paiement Stripe
    // Pour les cartes, on accepte seulement "succeeded"
    // Pour les virements, on accepte "succeeded", "processing" ou "requires_payment_method"
    const allowedStatuses = paymentMethod === 'bank' 
      ? ['succeeded', 'processing', 'requires_payment_method']
      : ['succeeded']

    if (!allowedStatuses.includes(stripePaymentIntent.status)) {
      return NextResponse.json(
        { error: `Le paiement n'a pas réussi. Statut: ${stripePaymentIntent.status}` },
        { status: 400 }
      )
    }

    // Déterminer le statut du paiement dans notre base de données
    // Pour les virements, le statut sera "pending" jusqu'à confirmation manuelle
    const paymentStatus = paymentMethod === 'bank' && stripePaymentIntent.status !== 'succeeded' 
      ? 'pending' 
      : 'completed'

    // Vérifier que le rendez-vous existe et appartient à l'utilisateur
    const appointment = await prisma.appointment.findUnique({
      where: { id: parseInt(appointmentId, 10) },
    })

    if (!appointment) {
      return NextResponse.json(
        { error: "Rendez-vous non trouvé" },
        { status: 404 }
      )
    }

    if (appointment.user_id !== parseInt(userId, 10)) {
      return NextResponse.json(
        { error: "Ce rendez-vous ne vous appartient pas" },
        { status: 403 }
      )
    }

    // Créer le paiement dans la base de données avec le vrai ID Stripe
    const payment = await prisma.payment.create({
      data: {
        user_id: parseInt(userId, 10),
        appointment_id: parseInt(appointmentId, 10),
        amount: parseFloat(amount),
        status: paymentStatus,
        stripe_id: paymentIntentId,
        paid_at: paymentStatus === 'completed' ? new Date() : null,
        payment_method: paymentMethod || stripePaymentIntent.payment_method_types[0] || "card",
      },
    })

    // Mettre à jour le statut du rendez-vous seulement si le paiement est complété
    if (paymentStatus === 'completed') {
      await prisma.appointment.update({
        where: { id: parseInt(appointmentId, 10) },
        data: { status: 1 }, // 1 = Confirmé
      })
    }

    console.log('✅ [PAYMENT] Paiement confirmé avec succès:', payment.id)

    // Optionnel: Appeler le microservice payment
    // const paymentServiceUrl = process.env.PAYMENT_SERVICE_URL || 'http://localhost:8000'
    // try {
    //   const response = await fetch(`${paymentServiceUrl}/payments/`, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //       user_id: parseInt(userId, 10),
    //       appointment_id: parseInt(appointmentId, 10),
    //       amount: parseFloat(amount),
    //       stripe_id: stripeId,
    //       paid_at: new Date().toISOString(),
    //       status: "completed",
    //       payment_method: paymentMethod || "card",
    //     }),
    //   })
    //   if (response.ok) {
    //     console.log('✅ [PAYMENT] Paiement synchronisé avec le microservice')
    //   }
    // } catch (err) {
    //   console.warn('⚠️ [PAYMENT] Erreur lors de la synchronisation avec le microservice:', err)
    // }

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        appointmentId: parseInt(appointmentId, 10),
        amount: payment.amount,
        status: payment.status,
        createdAt: payment.created_at,
      },
    })
  } catch (error) {
    console.error('❌ [PAYMENT] Erreur:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur lors de la création du paiement" },
      { status: 500 }
    )
  }
}
