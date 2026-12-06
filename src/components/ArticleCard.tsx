import Image from 'next/image'
import Link from 'next/link'

import { formatDate, resolved } from '@/lib/format'
import type { Article, Category, Media } from '@/payload-types'

type Props = {
  article: Article
  variant?: 'card' | 'lead'
  kicker?: string
  priority?: boolean
}

export function ArticleCard({ article, variant = 'card', kicker, priority = false }: Props) {
  const image = resolved<Media>(article.featuredImage)
  const category = resolved<Category>(article.categories?.[0])
  const Heading = variant === 'lead' ? 'h2' : 'h3'

  return (
    <article className={variant === 'lead' ? 'card lead' : 'card'}>
      {image?.url && (
        <div className="card-media">
          <Image
            src={image.url}
            alt={image.alt}
            width={image.width ?? 1200}
            height={image.height ?? 675}
            sizes={variant === 'lead' ? '(min-width: 860px) 55vw, 100vw' : '(min-width: 1024px) 24rem, 100vw'}
            priority={priority}
            unoptimized
          />
        </div>
      )}
      <div className="card-body">
        {kicker && <p className="kicker">{kicker}</p>}
        {category && (
          <Link className="chip" href={`/${category.slug}`}>
            {category.name}
          </Link>
        )}
        <Heading>
          <Link href={`/${article.slug}`}>{article.title}</Link>
        </Heading>
        {article.excerpt && <p className="excerpt">{article.excerpt}</p>}
        {article.publishedAt && (
          <time className="meta" dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
        )}
      </div>
    </article>
  )
}
