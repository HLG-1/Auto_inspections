import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    console.log('🔍 [HEALTH] Vérification de la connexion BD...')
    
    // Tester la connexion à la BD
    const result = await prisma.$queryRaw`SELECT NOW()`
    
    console.log('✅ [HEALTH] Connexion BD OK')

    return NextResponse.json(
      {
        status: 'ok',
        message: 'Connexion base de données OK',
        timestamp: new Date(),
      },
      { status: 200 }
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
    console.error('❌ [HEALTH] Erreur connexion BD:', errorMsg)
    
    return NextResponse.json(
      {
        status: 'error',
        message: 'Erreur connexion base de données',
        error: errorMsg,
      },
      { status: 500 }
    )
  }
}
