import { HomeAboutSection } from './HomeAbout/Component'
import { HomeContactSection } from './HomeContact/Component'
import { HomeCourseFinderSection } from './HomeCourseFinder/Component'
import { HomeDestinationsSection } from './HomeDestinations/Component'
import { HomeHeroSection } from './HomeHero/Component'
import { HomeNewsTickerSection } from './HomeNewsTicker/Component'
import { HomeOfferPopupSection } from './HomeOfferPopup/Component'
import { HomeServicesSection } from './HomeServices/Component'
import { HomeVisitSection } from './HomeVisit/Component'
import { CtaBannerSection } from './CtaBanner/Component'
import { DestinationsGridSection } from './DestinationsGrid/Component'
import { PageHeaderSection } from './PageHeader/Component'
import { ProgramDetailsSection } from './ProgramDetails/Component'
import { ProgramEnquirySection } from './ProgramEnquiry/Component'
import { ServicesListSection } from './ServicesList/Component'
import { CourseMatcherSection } from './CourseMatcher/Component'
import { PolicyContentSection } from './PolicyContent/Component'
import { FaqListSection } from './FaqList/Component'
import { PaymentMethodsSection } from './PaymentMethods/Component'
import {
  AboutHeroSection,
  AboutIntroSection,
  AboutLeadershipSection,
  AboutTeamSection,
  AboutVisionMissionSection,
  AboutWhatWeDoSection,
} from '../About/Components'
import { AboutContactSection } from '../About/Contact'

export const homeBlockComponents = {
  homeAbout: HomeAboutSection,
  homeContact: HomeContactSection,
  homeCourseFinder: HomeCourseFinderSection,
  homeDestinations: HomeDestinationsSection,
  homeHero: HomeHeroSection,
  homeNewsTicker: HomeNewsTickerSection,
  homeOfferPopup: HomeOfferPopupSection,
  homeServices: HomeServicesSection,
  homeVisit: HomeVisitSection,
  pageHeader: PageHeaderSection,
  destinationsGrid: DestinationsGridSection,
  ctaBanner: CtaBannerSection,
  programDetails: ProgramDetailsSection,
  programEnquiry: ProgramEnquirySection,
  servicesList: ServicesListSection,
  courseMatcher: CourseMatcherSection,
  policyContent: PolicyContentSection,
  faqList: FaqListSection,
  paymentMethods: PaymentMethodsSection,
  aboutHero: AboutHeroSection,
  aboutIntro: AboutIntroSection,
  aboutVisionMission: AboutVisionMissionSection,
  aboutLeadership: AboutLeadershipSection,
  aboutWhatWeDo: AboutWhatWeDoSection,
  aboutTeam: AboutTeamSection,
  aboutContact: AboutContactSection,
}

export const isHomeBlockType = (blockType: string): blockType is keyof typeof homeBlockComponents =>
  blockType in homeBlockComponents
