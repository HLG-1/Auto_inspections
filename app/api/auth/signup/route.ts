import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    console.log("📨 [AUTH/SIGNUP] Requête reçue")

    const body = await request.json()
    console.log("📦 [AUTH/SIGNUP] Données:", {
      username: body.username,
      email: body.email,
    })

    const { username, email, password, role = "user" } = body

    // Validation
    if (!username || !email || !password) {
      console.error("❌ [AUTH/SIGNUP] Champs manquants")
      return NextResponse.json(
        { error: "Username, email et password sont obligatoires" },
        { status: 400 }
      )
    }

    // Vérifier l'utilisateur existant
    const existingUser = await prisma.user.findUnique({
      where: { username },
    })

    if (existingUser) {
      console.error("❌ [AUTH/SIGNUP] Utilisateur existe déjà")
      return NextResponse.json(
        { error: "Cet utilisateur existe déjà" },
        { status: 409 }
      )
    }

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password,
        role,
      },
    })

    console.log("✅ [AUTH/SIGNUP] Utilisateur créé:", user.id)

    return NextResponse.json(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      { status: 201 }
    )
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Erreur inconnue"
    console.error("❌ [AUTH/SIGNUP] Erreur:", errorMsg)
    console.error("❌ [AUTH/SIGNUP] Stack:", error)

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    )
  }
}
