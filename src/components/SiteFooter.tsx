import Link from 'next/link'

import type { Category } from '@/payload-types'

export function SiteFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="wordmark">
          <b>Komorebi</b> <span>News</span>
        </p>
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
        <p className="legal">© {new Date().getFullYear()} Komorebi News</p>
      </div>
    </footer>
  )
}
