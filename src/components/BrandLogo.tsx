import Image from 'next/image'
import Link from 'next/link'

import { SITE_NAME } from '@/lib/site'

/**
 * Horizontal lockup, the brand's header/footer logo. Its tagline is part of the artwork and is
 * only legible when the logo is large, so it is never relied on to convey information.
 */
export function BrandLogo({ priority = false }: { priority?: boolean }) {
  return (
    <Link href="/" className="brand">
      <Image
        src="/brand/k-culture-files-horizontal.svg"
        alt={`${SITE_NAME}, inicio`}
        width={2170}
        height={478}
        priority={priority}
        unoptimized
      />
    </Link>
  )
}
