import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // TODO: Replace with actual database query and password verification
    // Mock authentication for now
    if (email && password) {
      const user = {
        id: "1",
        email,
        name: "Demo User",
        role: email.includes("admin") ? "admin" : email.includes("tech") ? "technician" : "client",
        createdAt: new Date(),
      }

      const token = "mock-jwt-token-" + Date.now()

      return NextResponse.json({ user, token })
    }

    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  } catch (error) {
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
