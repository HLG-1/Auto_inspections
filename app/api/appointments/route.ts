import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Activer les logs de requête SQL en développement
if (process.env.NODE_ENV === 'development') {
  prisma.$on('query', (e: any) => {
    console.log('Query: ' + e.query);
    console.log('Params: ' + e.params);
    console.log('Duration: ' + e.duration + 'ms');
  });
}

export async function POST(request: NextRequest) {
  try {
    console.log('📨 [API] Requête POST reçue sur /api/appointments');
    
    const body = await request.json();
    console.log('📦 [API] Données reçues:', body);

    const { user_id, vehicle_id, vehicle_name, inspection_type, appointment_date, appointment_time, notes = '', status = 0 } = body

    console.log('📦 [API] Données reçues:', { vehicle_name, inspection_type })

    // Validation
    if (!user_id || !vehicle_name || !inspection_type || !appointment_date || !appointment_time) {
      console.error('❌ [API] Champs manquants:', { user_id, vehicle_name, inspection_type, appointment_date, appointment_time });
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    console.log('✅ [API] Validation réussie, création en BD...');

    // Créer le rendez-vous
    const appointment = await prisma.appointment.create({
      data: {
        user_id: parseInt(user_id, 10),
        vehicle_id: vehicle_id ? parseInt(vehicle_id, 10) : 0,
        vehicle_name: vehicle_name.trim(),
        inspection_type: inspection_type,
        appointment_date: new Date(appointment_date + 'T00:00:00Z'),
        appointment_time,
        notes,
        status: parseInt(status, 10),
      },
    })

    console.log('✅ [API] Rendez-vous créé:', appointment.id);

    return NextResponse.json(
      {
        success: true,
        message: 'Rendez-vous créé avec succès',
        appointment_id: appointment.id,
      },
      { status: 201 }
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
    console.error('❌ [API] Erreur:', errorMsg)
    
    return NextResponse.json(
      {
        success: false,
        error: errorMsg || 'Erreur lors de la création du rendez-vous',
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      orderBy: [
        { appointment_date: 'asc' },
        { appointment_time: 'asc' }
      ],
    });
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Erreur lors de la récupération des rendez-vous:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des rendez-vous' },
      { status: 500 }
    );
  }
}
