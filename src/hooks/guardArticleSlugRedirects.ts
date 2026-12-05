import type { CollectionBeforeValidateHook } from 'payload'

import { formatSlug } from '@/fields/slug'
import { validateRootSlug } from '@/hooks/validateRootSlug'
import type { Article } from '@/payload-types'

export const guardArticleSlugRedirects: CollectionBeforeValidateHook<Article> = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (!data) return data

  // On create, the slug field derives an omitted slug from the title. On update,
  // only an explicit slug changes the public URL; a title-only edit retains it.
  const rawSlug =
    operation === 'create'
      ? typeof data.slug === 'string' && data.slug.trim()
        ? data.slug
        : typeof data.title === 'string'
          ? data.title
          : undefined
      : typeof data.slug === 'string' && data.slug.trim()
        ? data.slug
        : undefined

  if (typeof rawSlug !== 'string' || !formatSlug(rawSlug)) return data

  await validateRootSlug({
    slug: rawSlug,
    originalSlug: originalDoc?.slug,
    operation,
    req,
    resource: 'article',
  })

  return data
}
