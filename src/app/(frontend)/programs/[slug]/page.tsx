import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { ProgramDetailsSection } from '@/blocks/Home/ProgramDetails/Component'
import { getProgramView } from '@/blocks/Home/shared/getPrograms'
import { programURL } from '@/blocks/Home/shared/programTypes'
import homeStyles from '@/blocks/Home/shared/styles.module.css'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Args = { params: Promise<{ slug: string }> }

/** Slug of the page (admin → Pages) used as the template of every program page. */
const TEMPLATE_SLUG = 'program-details'

const getTemplate = cache(async (draft: boolean) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: { slug: { equals: TEMPLATE_SLUG } },
  })
  return docs[0] || null
})

/** "12-msc-computer-science" -> 12. "preview" shows the first program (used by Live Preview). */
const parseID = (slug: string) => {
  const match = /^(\d+)(?:-|$)/.exec(slug)
  return match ? Number(match[1]) : null
}

export default async function ProgramPage({ params }: Args) {
  const { slug } = await params
  const { isEnabled: draft } = await draftMode()

  const isPreview = slug === 'preview'
  if (isPreview && !draft) notFound()

  const id = isPreview ? null : parseID(slug)
  if (!isPreview && id === null) notFound()

  const program = await getProgramView(id)
  if (!program) notFound()

  // Keep one address per program (the name part follows the program name).
  const canonical = programURL(program.id, program.program)
  if (!isPreview && `/programs/${slug}` !== canonical) permanentRedirect(canonical)

  const page = await getTemplate(draft)

  return (
    <article className={homeStyles.shell}>
      {draft && <LivePreviewListener />}
      {page?.layout?.length ? (
        <RenderBlocks blocks={page.layout} context={{ program }} />
      ) : (
        // Fallback until the "Program details" page exists in the admin.
        <ProgramDetailsSection blockType="programDetails" context={{ program }} />
      )}
    </article>
  )
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'programs',
    depth: 0,
    limit: 5000,
    pagination: false,
    select: { program: true },
    where: { active: { not_equals: false } },
  })
  return docs.map((p) => ({ slug: programURL(p.id, p.program).replace('/programs/', '') }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const settings = await getCachedGlobal('website-settings', 1)()
  const brand = settings.websiteInformation?.brandName
  const id = slug === 'preview' ? null : parseID(slug)
  const program = slug === 'preview' || id !== null ? await getProgramView(id) : null
  if (!program) return { title: brand || 'Program' }

  const title = `${program.program} — ${program.university}${brand ? ` | ${brand}` : ''}`
  const place = [program.city, program.destination?.name].filter(Boolean).join(', ')
  const description = `${program.level} in ${program.field} at ${program.university}${place ? `, ${place}` : ''}.`
  return { title, description, openGraph: { title, description } }
}
