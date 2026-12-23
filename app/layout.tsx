import type React from "react"
import type { Metadata } from "next"
import { Archivo } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" })

export const metadata: Metadata = {
  title: "Mohammed Ahmed | SOC Analyst",
  description: "Mohammed Ahmed is a SOC analyst in Hyderabad. Home labs, projects and certifications.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
