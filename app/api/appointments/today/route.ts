import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('📅 [API] Récupération des rendez-vous d\'aujourd\'hui');

    // Date d'aujourd'hui
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Récupérer tous les rendez-vous d'aujourd'hui (non annulés)
    const appointments = await prisma.appointment.findMany({
      where: {
        appointment_date: {
          gte: today,
          lt: tomorrow,
        },
        status: {
          not: -1, // Exclure les rendez-vous annulés
        },
      },
      orderBy: {
        appointment_time: 'asc',
      },
    });

    console.log('✅ [API] Rendez-vous d\'aujourd\'hui trouvés:', appointments.length);

    return NextResponse.json({
      success: true,
      count: appointments.length,
      appointments: appointments,
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur:', errorMsg);

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

