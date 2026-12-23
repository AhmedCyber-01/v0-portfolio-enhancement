import { NextResponse } from "next/server"
import { sendContactEmail } from "@/lib/contact-email"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const result = await sendContactEmail(body ?? { name: "", email: "", message: "" })
  return NextResponse.json(result, { status: result.success ? 200 : 400 })
}
