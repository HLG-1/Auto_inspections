import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const date = request.nextUrl.searchParams.get('date');
    
    if (!date) {
      return NextResponse.json(
        { error: 'Date requise' },
        { status: 400 }
      );
    }

    console.log('📅 [API] Récupération des rendez-vous pour la date:', date);

    // Récupérer tous les rendez-vous pour cette date (non annulés)
    const appointments = await prisma.appointment.findMany({
      where: {
        appointment_date: {
          gte: new Date(date + 'T00:00:00Z'),
          lt: new Date(date + 'T23:59:59Z'),
        },
        status: {
          not: -1, // Exclure les rendez-vous annulés
        },
      },
      select: {
        appointment_time: true,
      },
    });

    // Extraire les heures réservées
    const reservedTimes = appointments.map(apt => apt.appointment_time);

    console.log('✅ [API] Heures réservées trouvées:', reservedTimes);

    return NextResponse.json({
      success: true,
      date: date,
      reservedTimes: reservedTimes,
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

