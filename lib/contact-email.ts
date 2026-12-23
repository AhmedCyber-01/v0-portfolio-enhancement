import { EMAIL } from "@/lib/portfolio"

// reason is only the type of problem, so I can tell what is wrong without reading the server logs
export type ContactResult = { success: boolean; error?: string; reason?: string }
export type ContactMessage = { name: string; email: string; message: string }

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

// Sends a contact form message to my inbox through Resend.
export async function sendContactEmail(input: ContactMessage): Promise<ContactResult> {
  const name = String(input?.name ?? "").replace(/\s+/g, " ").trim()
  const email = String(input?.email ?? "").trim()
  const message = String(input?.message ?? "").trim()

  if (!name || !email || !message) return { success: false, error: "All fields are required" }
  // a key pasted with quotes or spaces around it still works
  const key = (process.env.RESEND_API_KEY ?? "").replace(/["'\s]/g, "")
  if (!key) {
    console.error("RESEND_API_KEY is not set, so the contact form cannot send email")
    return { success: false, error: "Email is not set up", reason: "missing_key" }
  }

  if (!key.startsWith("re_")) {
    console.error("RESEND_API_KEY does not look like a Resend key")
    return { success: false, error: "Email is not set up", reason: "wrong_key_format" }
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: process.env.CONTACT_EMAIL?.trim() || EMAIL,
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p style="white-space: pre-wrap;">${escapeHtml(message)}</p>`,
      }),
    })
    if (!response.ok) {
      const problem = await response.text()
      console.error("Resend rejected the email:", response.status, problem)
      const type = problem.match(/"name":\s*"(\w+)"/)?.[1] ?? "unknown"
      // the field Resend complained about, or that it only sends to my own address. Never the full text.
      const field = problem.match(/`(\w+)`/)?.[1] ?? (/testing emails/i.test(problem) ? "only_own_address" : "")
      return { success: false, error: "The email could not be sent", reason: `${response.status} ${type} ${field}`.trim() }
    }
    return { success: true }
  } catch (error) {
    console.error("Could not reach Resend:", error)
    return { success: false, error: "The email could not be sent" }
  }
}
