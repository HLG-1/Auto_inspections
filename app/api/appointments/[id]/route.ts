import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const appointmentId = parseInt(resolvedParams.id, 10);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: 'ID de rendez-vous invalide' },
        { status: 400 }
      );
    }

    console.log('📋 [API] Récupération du rendez-vous:', appointmentId);

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: 'Rendez-vous non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json(appointment);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur:', errorMsg);

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const appointmentId = parseInt(resolvedParams.id, 10);

    if (isNaN(appointmentId)) {
      return NextResponse.json(
        { error: 'ID de rendez-vous invalide' },
        { status: 400 }
      );
    }

    console.log('🗑️ [API] Suppression du rendez-vous:', appointmentId);

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: 'Rendez-vous non trouvé' },
        { status: 404 }
      );
    }

    await prisma.appointment.delete({
      where: { id: appointmentId },
    });

    console.log('✅ [API] Rendez-vous supprimé:', appointmentId);

    return NextResponse.json(
      {
        success: true,
        message: 'Rendez-vous supprimé avec succès',
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur lors de la suppression:', errorMsg);

    return NextResponse.json(
      {
        success: false,
        error: errorMsg || 'Erreur lors de la suppression du rendez-vous',
      },
      { status: 500 }
    );
  }
}
