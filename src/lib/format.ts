// Dates are shown in the newsroom's timezone so a story never appears a day off.
const longDate = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'long',
  timeZone: 'America/Argentina/Buenos_Aires',
})

export const formatDate = (iso?: string | null): string => (iso ? longDate.format(new Date(iso)) : '')

/** Payload relationships are an id or a populated document; the frontend queries at depth >= 1. */
export const resolved = <T extends object>(value: number | T | null | undefined): T | null =>
  typeof value === 'object' && value !== null ? value : null
