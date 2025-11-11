import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

/**
 * Récupère les données OCR les plus récentes pour un utilisateur
 */
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId est requis' },
        { status: 400 }
      )
    }

    console.log('🔍 [OCR] Récupération des données OCR pour user_id:', userId)

    // Récupérer les données OCR depuis la table ocr_uploads
    // Note: Cette table est gérée par le microservice OCR, mais on peut y accéder via Prisma
    // Si la table n'existe pas dans Prisma, on utilisera une requête SQL directe
    const ocrData = await prisma.$queryRaw`
      SELECT id, user_id, file_url, parsed_data, uploaded_at
      FROM ocr_uploads
      WHERE user_id = ${parseInt(userId, 10)}
      ORDER BY uploaded_at DESC
      LIMIT 1
    ` as any[]

    if (!ocrData || ocrData.length === 0) {
      console.log('⚠️ [OCR] Aucune donnée OCR trouvée pour cet utilisateur')
      return NextResponse.json({
        success: true,
        ocrData: null,
      })
    }

    const latestOcr = ocrData[0]
    
    // Parser les données JSON
    let parsedData = null
    if (latestOcr.parsed_data) {
      try {
        parsedData = typeof latestOcr.parsed_data === 'string' 
          ? JSON.parse(latestOcr.parsed_data)
          : latestOcr.parsed_data
      } catch (e) {
        console.error('❌ [OCR] Erreur lors du parsing des données:', e)
      }
    }

    console.log('✅ [OCR] Données OCR récupérées:', parsedData ? Object.keys(parsedData) : 'null')

    return NextResponse.json({
      success: true,
      ocrData: parsedData,
      fileUrl: latestOcr.file_url,
      uploadedAt: latestOcr.uploaded_at,
    })
  } catch (error) {
    console.error('❌ [OCR] Erreur:', error)
    
    // Si la table n'existe pas encore, retourner null
    if (error instanceof Error && error.message.includes('does not exist')) {
      console.warn('⚠️ [OCR] Table ocr_uploads n\'existe pas encore')
      return NextResponse.json({
        success: true,
        ocrData: null,
      })
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur inconnue' },
      { status: 500 }
    )
  }
}

