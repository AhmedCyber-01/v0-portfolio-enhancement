"use server"

import { sendContactEmail, type ContactMessage } from "@/lib/contact-email"

export async function sendEmail(formData: ContactMessage) {
  return sendContactEmail(formData)
}
