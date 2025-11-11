import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

const OCR_SERVICE_URL = process.env.OCR_SERVICE_URL || 'http://localhost:8008'

export async function POST(request: NextRequest) {
  try {
    console.log('📸 [OCR] Upload de fichier reçu')

    const formData = await request.formData()
    const file = formData.get('file') as File
    const userId = formData.get('userId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID manquant' },
        { status: 400 }
      )
    }

    console.log('📦 [OCR] Fichier:', file.name, 'Type:', file.type, 'Taille:', file.size)

    // Créer le dossier uploads s'il n'existe pas
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'cartes-grises')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Sauvegarder le fichier localement
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filePath = join(uploadsDir, fileName)
    await writeFile(filePath, buffer)

    // Construire l'URL complète pour le microservice
    // Le microservice doit pouvoir accéder au fichier
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const fileUrl = `${baseUrl}/uploads/cartes-grises/${fileName}`
    console.log('✅ [OCR] Fichier sauvegardé:', fileUrl)
    console.log('🔗 [OCR] Tentative de connexion au microservice:', OCR_SERVICE_URL)

    // Appeler le microservice OCR avec timeout
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 60000) // 60 secondes timeout

      const ocrResponse = await fetch(`${OCR_SERVICE_URL}/ocr/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: parseInt(userId, 10),
          file_url: fileUrl,
          uploaded_at: new Date().toISOString(),
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (ocrResponse.ok) {
        const ocrResult = await ocrResponse.json()
        console.log('✅ [OCR] Données extraites:', ocrResult.parsed_data)

        // Parser les données OCR (si c'est une string JSON)
        let parsedData = ocrResult.parsed_data
        if (typeof parsedData === 'string') {
          try {
            parsedData = JSON.parse(parsedData)
          } catch (e) {
            // Si ce n'est pas du JSON, garder la string
            console.warn('⚠️ [OCR] parsed_data n\'est pas du JSON valide')
            parsedData = null
          }
        }

        if (parsedData) {
          return NextResponse.json({
            success: true,
            fileUrl: fileUrl,
            parsedData: parsedData,
            ocrId: ocrResult.id,
          })
        } else {
          // Données OCR vides ou invalides
          return NextResponse.json({
            success: true,
            fileUrl: fileUrl,
            parsedData: null,
            warning: 'Fichier uploadé mais aucune donnée extraite',
          })
        }
      } else {
        const errorData = await ocrResponse.json().catch(() => ({}))
        console.warn('⚠️ [OCR] Erreur du microservice:', errorData)
        
        // Retourner quand même le fichier uploadé même si l'OCR échoue
        return NextResponse.json({
          success: true,
          fileUrl: fileUrl,
          parsedData: null,
          warning: 'Fichier uploadé mais traitement OCR non disponible',
        })
      }
    } catch (ocrError: any) {
      // Gérer les erreurs de timeout, réseau, etc.
      const errorMessage = ocrError.message || String(ocrError)
      const errorName = ocrError.name || 'UnknownError'
      
      if (errorName === 'AbortError') {
        console.warn('⚠️ [OCR] Timeout lors de l\'appel au microservice (60s)')
      } else if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('fetch failed')) {
        console.warn(`⚠️ [OCR] Microservice OCR non accessible à ${OCR_SERVICE_URL}. Vérifiez qu'il est démarré.`)
      } else {
        console.warn('⚠️ [OCR] Erreur lors de l\'appel au microservice:', errorMessage)
      }
      
      // Retourner quand même le fichier uploadé
      return NextResponse.json({
        success: true,
        fileUrl: fileUrl,
        parsedData: null,
        warning: 'Fichier uploadé mais traitement OCR non disponible. Le microservice OCR doit être démarré.',
        error: errorMessage,
      })
    }
  } catch (error) {
    console.error('❌ [OCR] Erreur:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur lors de l\'upload' },
      { status: 500 }
    )
  }
}

