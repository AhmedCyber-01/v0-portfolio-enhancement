export type ContactMessage = { name: string; email: string; message: string }

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

// Sends a contact form message to my inbox through Resend.
export async function sendContactEmail(input: ContactMessage): Promise<{ success: boolean; error?: string }> {
  const name = String(input?.name ?? "").replace(/\s+/g, " ").trim()
  const email = String(input?.email ?? "").trim()
  const message = String(input?.message ?? "").trim()

  if (!name || !email || !message) return { success: false, error: "All fields are required" }
  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set, so the contact form cannot send email")
    return { success: false, error: "Email is not set up" }
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: "mdahmed.0104@gmail.com",
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p style="white-space: pre-wrap;">${escapeHtml(message)}</p>`,
      }),
    })
    if (!response.ok) {
      console.error("Resend rejected the email:", response.status, await response.text())
      return { success: false, error: "The email could not be sent" }
    }
    return { success: true }
  } catch (error) {
    console.error("Could not reach Resend:", error)
    return { success: false, error: "The email could not be sent" }
  }
}
