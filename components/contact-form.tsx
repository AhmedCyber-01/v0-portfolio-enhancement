"use client"

import { useState } from "react"
import type React from "react"
import { sendEmail } from "@/app/actions/send-email"

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle")

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setStatus("sending")
    try {
      const result = await sendEmail({
        name: String(data.get("name")),
        email: String(data.get("email")),
        message: String(data.get("message")),
      })
      setStatus(result.success ? "sent" : "failed")
      if (result.success) form.reset()
    } catch {
      setStatus("failed")
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label>
        Name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Message
        <textarea name="message" required rows={5} />
      </label>
      <button type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending" : "Send message"}
      </button>
      <p role="status">
        {status === "sent" && "Thanks, I got it. I'll reply by email."}
        {status === "failed" && "That didn't send. Please email me using the address on this page."}
      </p>
    </form>
  )
}
