"use server"

export async function sendEmail(formData: { name: string; email: string; message: string }) {
  try {
    const { name, email, message } = formData

    if (!name || !email || !message) {
      return { success: false, error: "All fields are required" }
    }

    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })

    const contentType = response.headers.get("content-type")
    console.log("[v0] Response status:", response.status)
    console.log("[v0] Response content-type:", contentType)

    if (!contentType || !contentType.includes("application/json")) {
      console.error("[v0] Non-JSON response from API:", response.status, response.statusText)
      console.error("[v0] Content-Type header:", contentType)
      const text = await response.text()
      console.error("[v0] Response body:", text)
      return {
        success: false,
        error: "Email service returned an error. Please check your Resend API key configuration.",
      }
    }

    const result = await response.json()

    if (!response.ok) {
      return { success: false, error: result.error || "Failed to send email" }
    }

    return { success: true, data: result }
  } catch (error) {
    console.error("[v0] Server action error:", error)
    return { success: false, error: "Failed to send email. Please ensure Resend API key is configured." }
  }
}
