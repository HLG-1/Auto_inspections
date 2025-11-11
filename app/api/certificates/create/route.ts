import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('📨 [API] Requête POST reçue sur /api/certificates/create');
    
    const body = await request.json();
    console.log('📦 [API] Données reçues:', body);

    const { 
      inspection_id, 
      user_id, 
      appointment_id, 
      vehicle_name, 
      overall_result,
      inspection_data 
    } = body;

    // Validation
    if (!inspection_id || !user_id || !appointment_id || !overall_result) {
      console.error('❌ [API] Champs manquants:', { inspection_id, user_id, appointment_id, overall_result });
      return NextResponse.json(
        { error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    // Générer un numéro de certificat unique
    const year = new Date().getFullYear();
    const randomNum = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    const certificateNumber = `CERT-${year}-${randomNum}`;

    // Date d'émission = aujourd'hui
    const issueDate = new Date();
    
    // Date d'expiration = 1 an après la date d'émission
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);

    console.log('✅ [API] Validation réussie, création du certificat...');

    // Récupérer les données OCR pour cet utilisateur depuis la table ocr_uploads
    let ocrData = null;
    try {
      const ocrResults = await prisma.$queryRaw`
        SELECT id, user_id, file_url, parsed_data, uploaded_at
        FROM ocr_uploads
        WHERE user_id = ${parseInt(user_id, 10)}
        ORDER BY uploaded_at DESC
        LIMIT 1
      ` as any[];

      if (ocrResults && ocrResults.length > 0) {
        const latestOcr = ocrResults[0];
        if (latestOcr.parsed_data) {
          try {
            ocrData = typeof latestOcr.parsed_data === 'string' 
              ? JSON.parse(latestOcr.parsed_data)
              : latestOcr.parsed_data;
            console.log('✅ [API] Données OCR récupérées:', Object.keys(ocrData));
          } catch (parseError) {
            console.warn('⚠️ [API] Erreur lors du parsing des données OCR:', parseError);
          }
        }
      }
    } catch (ocrError) {
      // Si la table n'existe pas encore, continuer sans données OCR
      if (ocrError instanceof Error && ocrError.message.includes('does not exist')) {
        console.warn('⚠️ [API] Table ocr_uploads n\'existe pas encore');
      } else {
        console.warn('⚠️ [API] Impossible de récupérer les données OCR:', ocrError);
      }
    }

    // Fusionner les données d'inspection avec les données OCR
    const completeInspectionData = {
      ...(inspection_data || {}),
      ocrData: ocrData, // Ajouter les données OCR extraites de la carte grise
    };

    // Créer le certificat
    const certificate = await prisma.certificate.create({
      data: {
        inspection_id: parseInt(inspection_id, 10),
        user_id: parseInt(user_id, 10),
        appointment_id: parseInt(appointment_id, 10),
        certificate_number: certificateNumber,
        vehicle_name: vehicle_name || null,
        issue_date: issueDate,
        expiry_date: expiryDate,
        result: overall_result,
        status: 'valid',
        inspection_data: JSON.stringify(completeInspectionData),
      },
    });

    console.log('✅ [API] Certificat créé:', certificate.id);

    return NextResponse.json(
      {
        success: true,
        message: 'Certificat créé avec succès',
        certificate: {
          id: certificate.id,
          certificate_number: certificate.certificate_number,
          issue_date: certificate.issue_date,
          expiry_date: certificate.expiry_date,
          result: certificate.result,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur:', errorMsg);

    return NextResponse.json(
      {
        success: false,
        error: errorMsg || 'Erreur lors de la création du certificat',
      },
      { status: 500 }
    );
  }
}

