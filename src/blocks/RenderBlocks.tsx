import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { homeBlockComponents, isHomeBlockType } from '@/blocks/Home/components'
import type { SectionContext } from '@/blocks/Home/shared/programTypes'

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
  /** Extra data for the site sections, e.g. the program shown on a program page. */
  context?: SectionContext
}> = (props) => {
  const { blocks, context } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockType } = block

          // Home page sections manage their own spacing, so they are rendered without the wrapper.
          if (blockType && isHomeBlockType(blockType)) {
            const HomeBlock = homeBlockComponents[blockType]
            // @ts-expect-error each home section receives its own block type
            return <HomeBlock key={block.id || index} {...block} context={context} />
          }

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType]

            if (Block) {
              return (
                <div className="my-16" key={index}>
                  {/* @ts-expect-error there may be some mismatch between the expected types here */}
                  <Block {...block} disableInnerContainer />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}
