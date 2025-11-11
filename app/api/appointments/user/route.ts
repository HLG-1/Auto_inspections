import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    console.log('📨 [APPOINTMENTS/USER] Requête GET reçue')

    // Récupérer l'ID utilisateur du query param ou header
    const userId = request.nextUrl.searchParams.get('userId') || '1'
    console.log('📦 [APPOINTMENTS/USER] User ID:', userId)

    // Récupérer les rendez-vous de l'utilisateur
    const appointments = await prisma.appointment.findMany({
      where: {
        user_id: parseInt(userId, 10),
      },
      orderBy: {
        appointment_date: 'asc',
      },
    })

    console.log('✅ [APPOINTMENTS/USER] Rendez-vous trouvés:', appointments.length)

    return NextResponse.json({
      success: true,
      count: appointments.length,
      appointments: appointments,
    })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
    console.error('❌ [APPOINTMENTS/USER] Erreur:', errorMsg)

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
