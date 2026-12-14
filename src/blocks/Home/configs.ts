import type { Block } from 'payload'

import { HomeAbout } from './HomeAbout/config'
import { HomeContact } from './HomeContact/config'
import { HomeCourseFinder } from './HomeCourseFinder/config'
import { HomeDestinations } from './HomeDestinations/config'
import { HomeHero } from './HomeHero/config'
import { HomeNewsTicker } from './HomeNewsTicker/config'
import { HomeOfferPopup } from './HomeOfferPopup/config'
import { HomeServices } from './HomeServices/config'
import { HomeVisit } from './HomeVisit/config'
import { CtaBanner } from './CtaBanner/config'
import { DestinationsGrid } from './DestinationsGrid/config'
import { PageHeader } from './PageHeader/config'
import { ProgramDetails } from './ProgramDetails/config'
import { ProgramEnquiry } from './ProgramEnquiry/config'
import { ServicesList } from './ServicesList/config'
import { CourseMatcher } from './CourseMatcher/config'
import { PolicyContent } from './PolicyContent/config'
import { FaqList } from './FaqList/config'
import { PaymentMethods } from './PaymentMethods/config'
import { aboutBlocks } from '../About/configs'

/**
 * Sections in the site design (from the original index.html): the home page sections in their
 * original order, then the sections used by other pages such as Destinations.
 */
export const homeBlocks: Block[] = [
  HomeHero,
  HomeNewsTicker,
  HomeDestinations,
  HomeServices,
  HomeCourseFinder,
  HomeAbout,
  HomeContact,
  HomeVisit,
  HomeOfferPopup,
  PageHeader,
  DestinationsGrid,
  CtaBanner,
  ProgramDetails,
  ProgramEnquiry,
  ServicesList,
  CourseMatcher,
  PolicyContent,
  FaqList,
  PaymentMethods,
  ...aboutBlocks,
]

export const homeBlockSlugs = homeBlocks.map((block) => block.slug)
