import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('📨 [API] Requête POST reçue sur /api/inspections');
    
    const body = await request.json();
    console.log('📦 [API] Données reçues:', body);

    const { 
      appointment_id, 
      user_id, 
      vehicle_name, 
      inspection_data, 
      item_statuses, 
      defects, 
      overall_result, 
      notes,
      inspector_id 
    } = body;

    // Validation
    if (!appointment_id || !user_id || !overall_result) {
      console.error('❌ [API] Champs manquants:', { appointment_id, user_id, overall_result });
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    console.log('✅ [API] Validation réussie, création de l\'inspection...');

    // Parser les défauts si fournis
    let parsedDefects = [];
    if (defects) {
      try {
        // Si c'est déjà une string JSON, parser une fois
        if (typeof defects === 'string') {
          parsedDefects = JSON.parse(defects);
        } else {
          parsedDefects = defects;
        }
      } catch (e) {
        console.error('❌ [API] Erreur lors du parsing des défauts:', e);
        parsedDefects = [];
      }
    }

    // Parser inspection_data et item_statuses si ce sont des strings JSON
    let parsedInspectionData = inspection_data;
    if (inspection_data && typeof inspection_data === 'string') {
      try {
        parsedInspectionData = JSON.parse(inspection_data);
      } catch (e) {
        console.error('❌ [API] Erreur lors du parsing de inspection_data:', e);
      }
    }

    let parsedItemStatuses = item_statuses;
    if (item_statuses && typeof item_statuses === 'string') {
      try {
        parsedItemStatuses = JSON.parse(item_statuses);
      } catch (e) {
        console.error('❌ [API] Erreur lors du parsing de item_statuses:', e);
      }
    }

    // Créer l'inspection avec les défauts
    const inspection = await prisma.inspection.create({
      data: {
        appointment_id: parseInt(appointment_id, 10),
        user_id: parseInt(user_id, 10),
        vehicle_name: vehicle_name || null,
        inspection_data: parsedInspectionData ? JSON.stringify(parsedInspectionData) : null,
        item_statuses: parsedItemStatuses ? JSON.stringify(parsedItemStatuses) : null,
        overall_result: overall_result,
        notes: notes || null,
        inspector_id: inspector_id ? parseInt(inspector_id, 10) : null,
        // Créer les défauts dans la table séparée
        defects: {
          create: parsedDefects.map((defect: any) => ({
            category: defect.category || '',
            severity: defect.severity || 'minor',
            description: defect.description || '',
            location: defect.location || '',
            // Accepter imageUrl (camelCase) ou image_url (snake_case)
            image_url: defect.imageUrl || defect.image_url || null,
          })),
        },
      },
    });

    // Récupérer les défauts créés pour le log
    const createdDefects = await prisma.defect.findMany({
      where: { inspection_id: inspection.id },
    });

    console.log('✅ [API] Inspection créée:', inspection.id, 'avec', createdDefects.length, 'défauts');

    // Mettre à jour le statut du rendez-vous à "completed" (status = 2)
    await prisma.appointment.update({
      where: { id: parseInt(appointment_id, 10) },
      data: { status: 2 },
    });

    console.log('✅ [API] Statut du rendez-vous mis à jour');

    return NextResponse.json(
      {
        success: true,
        message: 'Inspection créée avec succès',
        inspection_id: inspection.id,
      },
      { status: 201 }
    );
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur:', errorMsg);

    return NextResponse.json(
      {
        success: false,
        error: errorMsg || 'Erreur lors de la création de l\'inspection',
      },
      { status: 500 }
    );
  }
}

