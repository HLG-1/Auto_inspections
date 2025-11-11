import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Récupérer tous les défauts d'une inspection
export async function GET(request: NextRequest) {
  try {
    const inspectionId = request.nextUrl.searchParams.get('inspectionId');

    if (!inspectionId) {
      return NextResponse.json(
        { error: 'ID d\'inspection requis' },
        { status: 400 }
      );
    }

    console.log('📋 [API] Récupération des défauts pour l\'inspection:', inspectionId);

    const defects = await prisma.defect.findMany({
      where: {
        inspection_id: parseInt(inspectionId, 10),
      },
      orderBy: {
        created_at: 'asc',
      },
    });

    console.log('✅ [API] Défauts trouvés:', defects.length);

    return NextResponse.json({
      success: true,
      count: defects.length,
      defects: defects,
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

// Créer un nouveau défaut
export async function POST(request: NextRequest) {
  try {
    console.log('📨 [API] Requête POST reçue sur /api/defects');
    
    const body = await request.json();
    console.log('📦 [API] Données reçues:', body);

    const { 
      inspection_id, 
      category, 
      severity, 
      description, 
      location,
      image_url 
    } = body;

    // Validation
    if (!inspection_id || !category || !severity || !description || !location) {
      console.error('❌ [API] Champs manquants:', { inspection_id, category, severity, description, location });
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    console.log('✅ [API] Validation réussie, création du défaut...');

    // Créer le défaut
    const defect = await prisma.defect.create({
      data: {
        inspection_id: parseInt(inspection_id, 10),
        category: category,
        severity: severity,
        description: description,
        location: location,
        image_url: image_url || null,
      },
    });

    console.log('✅ [API] Défaut créé:', defect.id);

    return NextResponse.json(
      {
        success: true,
        message: 'Défaut créé avec succès',
        defect: defect,
      },
      { status: 201 }
    );
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur:', errorMsg);

    return NextResponse.json(
      {
        success: false,
        error: errorMsg || 'Erreur lors de la création du défaut',
      },
      { status: 500 }
    );
  }
}

