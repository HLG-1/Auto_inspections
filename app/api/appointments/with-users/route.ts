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

    console.log('📅 [API] Récupération des rendez-vous avec utilisateurs pour la date:', date);

    // Date de début et fin du jour
    const startDate = new Date(date + 'T00:00:00Z');
    const endDate = new Date(date + 'T23:59:59Z');

    // Récupérer les rendez-vous pour cette date avec les informations utilisateur
    const appointments = await prisma.appointment.findMany({
      where: {
        appointment_date: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          not: -1, // Exclure les rendez-vous annulés
        },
      },
      orderBy: {
        appointment_time: 'asc',
      },
    });

    // Récupérer les informations des utilisateurs pour chaque rendez-vous
    const appointmentsWithUsers = await Promise.all(
      appointments.map(async (appointment) => {
        const user = await prisma.user.findUnique({
          where: { id: appointment.user_id },
          select: {
            id: true,
            username: true,
            email: true,
          },
        });

        return {
          ...appointment,
          user: user || null,
        };
      })
    );

    console.log('✅ [API] Rendez-vous avec utilisateurs trouvés:', appointmentsWithUsers.length);

    return NextResponse.json({
      success: true,
      date: date,
      count: appointmentsWithUsers.length,
      appointments: appointmentsWithUsers,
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

