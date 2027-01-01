import type React from "react"
import type { Metadata } from "next"
import { Archivo } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" })

export const metadata: Metadata = {
  title: "Ahmed Mohammed | SOC analyst portfolio",
  description: "Ahmed Mohammed, looking for a first SOC analyst job in Hyderabad. Alert investigations, detection labs and resume.",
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
