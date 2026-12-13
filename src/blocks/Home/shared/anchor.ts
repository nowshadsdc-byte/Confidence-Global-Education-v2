/** A URL-safe id for in-page links, e.g. "Refund timeline" → "refund-timeline". */
export const anchorID = (text: string, fallback: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || fallback
