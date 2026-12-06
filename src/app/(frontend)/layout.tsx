import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import React from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { env } from '@/env'
import { getPayloadClient } from '@/lib/payload'
import { getPublicCategories } from '@/lib/publicContent'

import './styles.css'

// Hanken Grotesk Light (300) and Black (900), vendored from Fontsource (SIL OFL, see fonts/).
const hanken = localFont({
  src: [
    { path: './fonts/hanken-grotesk-latin-300-normal.woff2', weight: '300', style: 'normal' },
    { path: './fonts/hanken-grotesk-latin-900-normal.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-hanken',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: 'Komorebi News', template: '%s | Komorebi News' },
  description: 'Noticias de Komorebi News.',
  openGraph: { siteName: 'Komorebi News', locale: 'es_AR', type: 'website' },
}

export const viewport: Viewport = { themeColor: '#8597ff' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const payload = await getPayloadClient()
  const categories = await getPublicCategories(payload)

  return (
    <html lang="es" className={hanken.variable}>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <SiteHeader categories={categories} />
        <main id="contenido">{children}</main>
        <SiteFooter categories={categories} />
      </body>
    </html>
  )
}
