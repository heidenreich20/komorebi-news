import Link from 'next/link'

import type { Category } from '@/payload-types'

export function SiteHeader({ categories }: { categories: Category[] }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="wordmark" aria-label="Komorebi News, inicio">
          <b>Komorebi</b> <span>News</span>
        </Link>
        {categories.length > 0 && (
          <nav aria-label="Secciones">
            <ul className="nav-list">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/${category.slug}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  )
}
