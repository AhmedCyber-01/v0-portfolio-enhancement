import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    // Get password from environment variable (not visible in client code)
    const correctPassword = process.env.ADMIN_PASSWORD

    // Verify password matches
    if (!correctPassword || password !== correctPassword) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Password verification error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
