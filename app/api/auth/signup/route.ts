import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { email, password, name, role } = await request.json()

    // TODO: Replace with actual database insertion and password hashing
    // Mock signup for now
    if (email && password && name) {
      const user = {
        id: Date.now().toString(),
        email,
        name,
        role: role || "client",
        createdAt: new Date(),
      }

      const token = "mock-jwt-token-" + Date.now()

      return NextResponse.json({ user, token })
    }

    return NextResponse.json({ error: "Invalid data" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: "Signup failed" }, { status: 500 })
  }
}
