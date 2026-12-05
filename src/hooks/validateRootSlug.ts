import { APIError, type PayloadRequest } from 'payload'

import { formatSlug } from '@/fields/slug'
import { isReservedRootSlug } from '@/fields/reservedRootSlugs'

type RootSlugResource = 'article' | 'category'

type ValidateRootSlugArgs = {
  slug: string
  originalSlug?: string | null
  operation: 'create' | 'update'
  req: PayloadRequest
  resource: RootSlugResource
}

/** Validate changed root slugs; unchanged legacy slugs may still receive unrelated edits. */
export const validateRootSlug = async ({
  slug,
  originalSlug,
  operation,
  req,
  resource,
}: ValidateRootSlugArgs): Promise<void> => {
  const candidateSlug = formatSlug(slug)
  if (!candidateSlug || (operation === 'update' && candidateSlug === originalSlug)) return

  const fail = (message: string): never => {
    throw new APIError(message, 409)
  }

  if (isReservedRootSlug(candidateSlug)) {
    fail('Ese slug está reservado para una ruta del sitio.')
  }

  const otherCollection = resource === 'article' ? 'categories' : 'articles'
  const existing = await req.payload.find({
    collection: otherCollection,
    where: { slug: { equals: candidateSlug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })

  if (existing.totalDocs > 0) {
    fail(
      resource === 'article'
        ? 'Ese slug ya está reservado por una categoría.'
        : 'Ese slug ya está reservado por un artículo.',
    )
  }

  const redirect = await req.payload.find({
    collection: 'redirects',
    where: { fromPath: { equals: `/${candidateSlug}` } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })

  if (redirect.totalDocs > 0) {
    fail('Ese slug está reservado por una URL anterior de artículo.')
  }
}
