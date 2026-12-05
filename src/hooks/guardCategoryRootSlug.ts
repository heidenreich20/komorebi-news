import type { CollectionBeforeValidateHook } from 'payload'

import { formatSlug } from '@/fields/slug'
import { validateRootSlug } from '@/hooks/validateRootSlug'
import type { Category } from '@/payload-types'

export const guardCategoryRootSlug: CollectionBeforeValidateHook<Category> = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (!data) return data

  // New categories derive an omitted slug from the name; updates only validate
  // an explicitly supplied slug, leaving name-only edits and legacy slugs alone.
  const rawSlug =
    operation === 'create'
      ? typeof data.slug === 'string' && data.slug.trim()
        ? data.slug
        : typeof data.name === 'string'
          ? data.name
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
    resource: 'category',
  })

  return data
}
