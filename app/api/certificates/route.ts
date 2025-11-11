import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    const inspectorId = request.nextUrl.searchParams.get('inspectorId');

    console.log('📋 [API] Récupération des certificats', { userId, inspectorId });

    let certificates;

    if (inspectorId) {
      // Récupérer les certificats créés par un technicien spécifique
      // On doit joindre avec Inspection pour filtrer par inspector_id
      console.log('🔍 [API] Recherche des inspections pour inspector_id:', inspectorId);
      
      const inspections = await prisma.inspection.findMany({
        where: {
          inspector_id: parseInt(inspectorId, 10),
        },
        select: {
          id: true,
        },
      });

      console.log('📋 [API] Inspections trouvées:', inspections.length);

      const inspectionIds = inspections.map(ins => ins.id);

      if (inspectionIds.length === 0) {
        console.log('⚠️ [API] Aucune inspection trouvée pour ce technicien');
        certificates = [];
      } else {
        certificates = await prisma.certificate.findMany({
          where: {
            inspection_id: {
              in: inspectionIds,
            },
          },
          orderBy: {
            issue_date: 'desc',
          },
        });
        console.log('📄 [API] Certificats trouvés:', certificates.length);
      }
    } else if (userId) {
      // Récupérer les certificats d'un utilisateur spécifique (client)
      certificates = await prisma.certificate.findMany({
        where: {
          user_id: parseInt(userId, 10),
        },
        orderBy: {
          issue_date: 'desc',
        },
      });
    } else {
      // Récupérer tous les certificats
      certificates = await prisma.certificate.findMany({
        orderBy: {
          issue_date: 'desc',
        },
      });
    }

    // Récupérer les informations des clients pour les certificats (si technicien)
    const formattedCertificates = await Promise.all(
      certificates.map(async (cert) => {
        // Déterminer le statut (valid, expired)
        const now = new Date();
        const expiryDate = new Date(cert.expiry_date);
        const status = expiryDate < now ? 'expired' : cert.status;

        // Récupérer les informations du client
        const client = await prisma.user.findUnique({
          where: { id: cert.user_id },
          select: {
            id: true,
            username: true,
            email: true,
          },
        });

        return {
          id: cert.id.toString(),
          certificateNumber: cert.certificate_number,
          vehicle: cert.vehicle_name || 'Véhicule inconnu',
          issueDate: cert.issue_date.toISOString().split('T')[0],
          expiryDate: cert.expiry_date.toISOString().split('T')[0],
          result: cert.result,
          status: status,
          clientName: client?.username || 'Client inconnu',
          clientEmail: client?.email || null,
        };
      })
    );

    console.log('✅ [API] Certificats trouvés:', formattedCertificates.length);

    return NextResponse.json(formattedCertificates);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur:', errorMsg);

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

