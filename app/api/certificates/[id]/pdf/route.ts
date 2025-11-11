import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const certificateId = parseInt(resolvedParams.id, 10);

    if (isNaN(certificateId)) {
      return NextResponse.json(
        { error: 'ID de certificat invalide' },
        { status: 400 }
      );
    }

    console.log('📄 [API] Génération PDF pour certificat:', certificateId);

    // Récupérer le certificat avec toutes les données
    const certificate = await prisma.certificate.findUnique({
      where: { id: certificateId },
      include: {
        // Si vous avez des relations, vous pouvez les inclure ici
      },
    });

    if (!certificate) {
      return NextResponse.json(
        { error: 'Certificat non trouvé' },
        { status: 404 }
      );
    }

    // Récupérer les données de l'inspection avec les défauts
    const inspection = await prisma.inspection.findUnique({
      where: { id: certificate.inspection_id },
      include: {
        defects: true,
      },
    });

    // Récupérer les données de l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id: certificate.user_id },
    });

    // Récupérer les données du rendez-vous
    const appointment = await prisma.appointment.findUnique({
      where: { id: certificate.appointment_id },
    });

    // Parser les données JSON
    const inspectionData = certificate.inspection_data 
      ? JSON.parse(certificate.inspection_data) 
      : null;
    
    const itemStatuses = inspection?.item_statuses 
      ? JSON.parse(inspection.item_statuses) 
      : null;
    
    // Utiliser les défauts de la table Defect au lieu du JSON
    const defects = inspection?.defects || [];

    // Extraire les données OCR du inspection_data
    const ocrData = inspectionData?.ocrData || null;

    // Générer le HTML du certificat
    const htmlContent = generateCertificateHTML({
      certificate,
      user,
      appointment,
      inspection,
      inspectionData,
      itemStatuses,
      defects,
      ocrData,
    });

    // Retourner le HTML avec des instructions pour l'impression en PDF
    // Le navigateur peut convertir le HTML en PDF via l'impression
    const htmlWithPrintScript = `
      ${htmlContent}
      <script>
        // Auto-impression pour téléchargement PDF
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 500);
        };
      </script>
    `;

    return new NextResponse(htmlWithPrintScript, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="certificate-${certificate.certificate_number}.html"`,
      },
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ [API] Erreur lors de la génération du PDF:', errorMsg);

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}

function generateCertificateHTML(data: any) {
  const { certificate, user, appointment, inspection, inspectionData, itemStatuses, defects, ocrData } = data;
  
  const issueDate = new Date(certificate.issue_date).toLocaleDateString('fr-FR');
  const expiryDate = new Date(certificate.expiry_date).toLocaleDateString('fr-FR');
  const appointmentDate = appointment ? new Date(appointment.appointment_date).toLocaleDateString('fr-FR') : 'N/A';

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificat d'Inspection - ${certificate.certificate_number}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Arial', sans-serif;
      padding: 40px;
      background: #f5f5f5;
    }
    .certificate {
      background: white;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
      box-shadow: 0 0 20px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #2563eb;
      font-size: 28px;
      margin-bottom: 10px;
    }
    .certificate-number {
      font-size: 18px;
      color: #666;
      font-weight: bold;
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 18px;
      color: #2563eb;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 20px;
    }
    .info-item {
      display: flex;
      flex-direction: column;
    }
    .info-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 4px;
    }
    .info-value {
      font-size: 14px;
      font-weight: 600;
      color: #111;
    }
    .result-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: bold;
      margin-top: 10px;
    }
    .result-pass {
      background: #dcfce7;
      color: #166534;
    }
    .result-fail {
      background: #fee2e2;
      color: #991b1b;
    }
    .result-conditional {
      background: #fef3c7;
      color: #92400e;
    }
    .inspection-items {
      margin-top: 15px;
    }
    .inspection-item {
      padding: 8px;
      margin-bottom: 8px;
      border-radius: 4px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .item-pass {
      background: #dcfce7;
    }
    .item-fail {
      background: #fee2e2;
    }
    .defects-list {
      margin-top: 15px;
    }
    .defect-item {
      background: #fee2e2;
      padding: 12px;
      margin-bottom: 10px;
      border-radius: 6px;
      border-left: 4px solid #dc2626;
    }
    .defect-severity {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      margin-left: 10px;
    }
    .severity-minor {
      background: #fef3c7;
      color: #92400e;
    }
    .severity-major {
      background: #fed7aa;
      color: #9a3412;
    }
    .severity-critical {
      background: #fee2e2;
      color: #991b1b;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    @media print {
      body {
        background: white;
        padding: 0;
      }
      .certificate {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="header">
      <h1>Certificat d'Inspection Véhicule</h1>
      <div class="certificate-number">N° ${certificate.certificate_number}</div>
    </div>

    <div class="section">
      <div class="section-title">Informations du Véhicule</div>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">Véhicule</span>
          <span class="info-value">${certificate.vehicle_name || ocrData?.vehicleName || 'N/A'}</span>
        </div>
        ${ocrData?.registrationNumber ? `
        <div class="info-item">
          <span class="info-label">Numéro d'immatriculation</span>
          <span class="info-value">${ocrData.registrationNumber}</span>
        </div>
        ` : ''}
        ${ocrData?.vin ? `
        <div class="info-item">
          <span class="info-label">Numéro de série (VIN)</span>
          <span class="info-value">${ocrData.vin}</span>
        </div>
        ` : ''}
        ${ocrData?.brand ? `
        <div class="info-item">
          <span class="info-label">Marque</span>
          <span class="info-value">${ocrData.brand}</span>
        </div>
        ` : ''}
        ${ocrData?.model ? `
        <div class="info-item">
          <span class="info-label">Modèle</span>
          <span class="info-value">${ocrData.model}</span>
        </div>
        ` : ''}
        ${ocrData?.year ? `
        <div class="info-item">
          <span class="info-label">Année</span>
          <span class="info-value">${ocrData.year}</span>
        </div>
        ` : ''}
        ${ocrData?.color ? `
        <div class="info-item">
          <span class="info-label">Couleur</span>
          <span class="info-value">${ocrData.color}</span>
        </div>
        ` : ''}
        ${ocrData?.fuelType ? `
        <div class="info-item">
          <span class="info-label">Type de carburant</span>
          <span class="info-value">${ocrData.fuelType}</span>
        </div>
        ` : ''}
        ${ocrData?.power ? `
        <div class="info-item">
          <span class="info-label">Puissance</span>
          <span class="info-value">${ocrData.power}</span>
        </div>
        ` : ''}
        ${ocrData?.firstRegistrationDate ? `
        <div class="info-item">
          <span class="info-label">Première immatriculation</span>
          <span class="info-value">${ocrData.firstRegistrationDate}</span>
        </div>
        ` : ''}
        <div class="info-item">
          <span class="info-label">Date d'inspection</span>
          <span class="info-value">${appointmentDate}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Date d'émission</span>
          <span class="info-value">${issueDate}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Date d'expiration</span>
          <span class="info-value">${expiryDate}</span>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Propriétaire</div>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">Nom</span>
          <span class="info-value">${ocrData?.ownerName || user?.username || 'N/A'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Email</span>
          <span class="info-value">${user?.email || 'N/A'}</span>
        </div>
        ${ocrData?.address ? `
        <div class="info-item" style="grid-column: 1 / -1;">
          <span class="info-label">Adresse</span>
          <span class="info-value">${ocrData.address}</span>
        </div>
        ` : ''}
      </div>
    </div>

    <div class="section">
      <div class="section-title">Résultat de l'Inspection</div>
      <div>
        <span class="result-badge result-${certificate.result}">
          ${certificate.result === 'pass' ? '✅ Réussi' : certificate.result === 'fail' ? '❌ Échoué' : '⚠️ Conditionnel'}
        </span>
      </div>
      ${itemStatuses ? `
      <div class="inspection-items">
        <h4 style="margin-top: 20px; margin-bottom: 10px; font-size: 14px; color: #666;">Détails de l'inspection:</h4>
        ${Object.entries(itemStatuses).map(([key, status]: [string, any]) => {
          const [category, item] = key.split('-');
          return `
            <div class="inspection-item item-${status}">
              <span>${item}</span>
              <span style="font-weight: bold;">${status === 'pass' ? '✅ Pass' : '❌ Fail'}</span>
            </div>
          `;
        }).join('')}
      </div>
      ` : ''}
    </div>

    ${defects && defects.length > 0 ? `
    <div class="section">
      <div class="section-title">Défauts Identifiés</div>
      <div class="defects-list">
        ${defects.map((defect: any, index: number) => `
          <div class="defect-item">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
              <strong>Défaut #${index + 1}: ${defect.category || 'Non spécifié'}</strong>
              <span class="defect-severity severity-${defect.severity || 'minor'}">
                ${defect.severity === 'critical' ? 'Critique' : defect.severity === 'major' ? 'Majeur' : 'Mineur'}
              </span>
            </div>
            <div style="margin-bottom: 4px;">
              <strong>Localisation:</strong> ${defect.location || 'N/A'}
            </div>
            <div>
              <strong>Description:</strong> ${defect.description || 'Aucune description'}
            </div>
            ${defect.image_url ? `
            <div style="margin-top: 8px;">
              <strong>Photo:</strong> <a href="${defect.image_url}" target="_blank">Voir la photo</a>
            </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}

    ${inspection?.notes ? `
    <div class="section">
      <div class="section-title">Notes Additionnelles</div>
      <p style="line-height: 1.6; color: #666;">${inspection.notes}</p>
    </div>
    ` : ''}

    <div class="footer">
      <p>Ce certificat a été généré automatiquement le ${new Date().toLocaleDateString('fr-FR')}</p>
      <p style="margin-top: 10px;">Ce document est valide jusqu'au ${expiryDate}</p>
    </div>
  </div>
</body>
</html>
  `;
}

