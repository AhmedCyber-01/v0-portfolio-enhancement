"use client"

import { useState } from "react"
import type React from "react"
import { EMAIL } from "@/lib/portfolio"

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle")
  const [draft, setDraft] = useState("")

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setStatus("sending")
    const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`)
    setDraft(`mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(String(data.get("message")))}`)
    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      })
      const result = await response.json()
      if (!result.success) console.warn("Contact form:", result.reason)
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
        {status === "failed" && (
          <>
            That didn&apos;t send. <a href={draft}>Send it from your email app</a>, your message is already filled in.
          </>
        )}
      </p>
    </form>
  )
}
