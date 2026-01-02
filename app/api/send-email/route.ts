export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json()

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    if (!process.env.RESEND_API_KEY) {
      console.warn("[v0] Resend API key not configured")
      return new Response(
        JSON.stringify({
          success: false,
          error: "Email service not configured. Please add RESEND_API_KEY to your environment variables.",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    console.log("[v0] Calling Resend API with email:", email)

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: "mdahmed.0104@gmail.com",
        replyTo: email,
        subject: `New Contact Form Message from ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #ff6b35;">New Contact Form Submission</h2>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Message:</strong></p>
              <p style="white-space: pre-wrap;">${message}</p>
            </div>
            <p style="color: #666; font-size: 12px;">This message was sent from your portfolio contact form.</p>
          </div>
        `,
      }),
    })

    console.log("[v0] Resend response status:", resendResponse.status, resendResponse.statusText)
    console.log("[v0] Resend response headers:", Object.fromEntries(resendResponse.headers.entries()))

    const responseData = await resendResponse.json()

    console.log("[v0] Resend response data:", responseData)

    if (!resendResponse.ok) {
      console.error("[v0] Resend API error:", responseData)
      return new Response(
        JSON.stringify({
          success: false,
          error: `Email service error: ${responseData.message || "Unknown error"}`,
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      )
    }

    return new Response(JSON.stringify({ success: true, data: responseData }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    console.error("[v0] API error:", error)
    return new Response(
      JSON.stringify({ success: false, error: "Failed to process email request. Please try again later." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
