import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// Détecte si on est dans Docker ou en développement local
const API_BASE_URL = process.env.USER_SERVICE_URL || 'http://localhost:8000'

export async function POST(request: NextRequest) {
  try {
    console.log('📨 [USERS] Requête POST reçue')
    
    const body = await request.json()
    console.log('📦 [USERS] Données:', body)

    const { username, email = '', password, role = 'user' } = body

    // Validation
    if (!username || !password) {
      console.error('❌ [USERS] Username ou password manquants')
      return NextResponse.json(
        { error: 'Username et password sont obligatoires' },
        { status: 400 }
      )
    }

    // Vérifier l'utilisateur existant
    const existingUser = await prisma.user.findUnique({
      where: { username },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Utilisateur existe déjà' },
        { status: 409 }
      )
    }

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        username,
        email: email || null,
        password,
        role,
      },
    })

    console.log('✅ [USERS] Utilisateur créé:', user.id)

    return NextResponse.json(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      { status: 201 }
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
    console.error('❌ [USERS] Erreur:', errorMsg)
    
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const users = await prisma.user.findMany()
    return NextResponse.json(users)
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
