import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { prisma } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { appointmentId, amount, userId } = body

    // Validation
    if (!appointmentId || !amount || !userId) {
      return NextResponse.json(
        { error: "appointmentId, amount et userId sont obligatoires" },
        { status: 400 }
      )
    }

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

    // Création du PaymentIntent avec Stripe
    // Créer un PaymentIntent avec Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(parseFloat(amount) * 100), // Convertir en centimes
      currency: 'eur',
      metadata: {
        appointmentId: appointmentId.toString(),
        userId: userId.toString(),
      },
      automatic_payment_methods: {
        enabled: true,
      },
    })

    console.log('💳 [STRIPE] PaymentIntent créé:', paymentIntent.id)

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (error) {
    console.error('❌ [STRIPE] Erreur:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur lors de la création du PaymentIntent" },
      { status: 500 }
    )
  }
}

