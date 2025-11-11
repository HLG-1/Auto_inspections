import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sign } from 'jsonwebtoken'

// Clé secrète pour signer le JWT (à remplacer par une variable d'environnement en production)
const JWT_SECRET = process.env.JWT_SECRET || 'votre_clé_secrète_très_longue_et_sécurisée'

export async function POST(request: NextRequest) {
  try {
    console.log('📨 [LOGIN] Requête POST reçue')

    const body = await request.json()
    console.log('📦 [LOGIN] Données:', { username: body.username })

    const { username, password } = body

    // Validation
    if (!username || !password) {
      console.error('❌ [LOGIN] Champs manquants')
      return NextResponse.json(
        { error: 'Username et password sont obligatoires' },
        { status: 400 }
      )
    }

    // Chercher l'utilisateur
    const user = await prisma.user.findUnique({
      where: { username },
    })

    if (!user) {
      console.error('❌ [LOGIN] Utilisateur non trouvé')
      return NextResponse.json(
        { error: 'Username ou password incorrect' },
        { status: 401 }
      )
    }

    // Vérifier le password (sans hashage pour test)
    // TODO: utiliser bcrypt en production
    if (user.password !== password) {
      console.error('❌ [LOGIN] Password incorrect')
      return NextResponse.json(
        { error: 'Username ou password incorrect' },
        { status: 401 }
      )
    }

    console.log('✅ [LOGIN] Authentification réussie pour:', user.username)

    // Créer un token JWT
    const token = sign(
      {
        id: user.id,
        sub: user.username,
        role: user.role,
        email: user.email
      },
      JWT_SECRET,
      { expiresIn: '1d' }
    )

    // Retourner le token et les informations de l'utilisateur
    return NextResponse.json(
      {
        access_token: token,
        token_type: 'bearer',
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email
        },
      },
      { status: 200 }
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
    console.error('❌ [LOGIN] Erreur:', errorMsg)

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
