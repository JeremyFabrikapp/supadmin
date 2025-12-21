"use client"

import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { StoreInitializer } from "../components/store-initializer"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"
import { cn } from "../lib/utils"

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
})
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Créer le QueryClient une seule fois par instance du composant
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: 1,
          },
        },
      })
  )

  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          geistSans.variable,
          geistMono.variable
        )}
      >
        <QueryClientProvider client={queryClient}>
          <StoreInitializer />
          {children}
        </QueryClientProvider>
      </body>
    </html>
  )
}
