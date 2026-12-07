import Link from 'next/link'

import { BrandLogo } from '@/components/BrandLogo'
import { SITE_NAME } from '@/lib/site'
import type { Category } from '@/payload-types'

export function SiteFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <BrandLogo />
        {categories.length > 0 && (
          <nav aria-label="Secciones del pie">
            <ul className="footer-list">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/${category.slug}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <p className="legal">
          © {new Date().getFullYear()} {SITE_NAME}
        </p>
      </div>
    </footer>
  )
}
