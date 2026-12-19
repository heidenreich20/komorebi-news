import Link from 'next/link'

import { BrandLogo } from '@/components/BrandLogo'
import type { Category } from '@/payload-types'

export function SiteHeader({ categories }: { categories: Category[] }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <BrandLogo priority />
        <nav aria-label="Navegación principal">
          <ul className="nav-list">
            {categories.map((category) => (
              <li key={category.id}>
                <Link href={`/${category.slug}`}>{category.name}</Link>
              </li>
            ))}
            <li>
              <Link href="/buscar">Buscar</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
