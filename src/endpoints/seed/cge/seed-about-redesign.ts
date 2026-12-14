/**
 * Rebuilds the "about" page (Pages collection) with the About sections and the text and
 * photos of the CGE Company Profile: Hero, Who we are, Mission & Vision, Leadership,
 * What we do, Team and Contact.
 *
 * Run with:  npx payload run src/endpoints/seed/cge/seed-about-redesign.ts
 *
 * The photos in ./about are uploaded to Media once (re-runs reuse them). The page's
 * sections and SEO fields are replaced; the previous version stays under the page's
 * Versions tab in the admin, so it can be restored from there.
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const payload = await getPayload({ config })

/** Uploads a photo from ./about (or returns the one already uploaded) and gives its id. */
const upload = async (file: string, alt: string) => {
  const found = await payload.find({
    collection: 'media',
    where: { filename: { equals: file } },
    limit: 1,
    depth: 0,
  })
  if (found.docs[0]) return found.docs[0].id
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    filePath: path.resolve(dirname, 'about', file),
  })
  payload.logger.info(`Uploaded ${file}`)
  return doc.id
}

const img = {
  hero: await upload('about-consultation.jpg', 'Counsellors reviewing a student plan together'),
  intro: await upload('about-workspace.jpg', 'Confidence Global Education counselling workspace'),
  vision: await upload('vision.jpg', 'People helping each other climb to the top of a hill'),
  mission: await upload('mission.jpg', 'Graduates throwing their caps in the air'),
  founder: await upload('belall-ahmed-raju.jpg', 'Belall Ahmed Raju, Founder & Visionary'),
  ceo: await upload('sultana-mehebuba-roushon.jpg', 'Sultana Mehebuba Roushon, Chief Executive Officer'),
  tasfiqur: await upload('tasfiqur-rahman.jpg', 'Tasfiqur Rahman, Business Development Manager'),
  kaisar: await upload('kaisar-noel.jpg', 'Kaisar Noel, Head of Trade'),
  abdul: await upload('abdul-baten-khan.png', 'Abdul Baten Khan, Head of Administration'),
  foysal: await upload('foysal-hossain.jpg', 'Foysal Hossain, Senior Counselor'),
  iftakhar: await upload('iftakhar-mahmud.jpg', 'Iftakhar Mahmud, Junior Counselor'),
  mojayana: await upload('mojayana-afnan.jpg', 'Mojayana Afnan, Front Desk Officer'),
}

const contactForm = await payload.find({
  collection: 'forms',
  where: { title: { equals: 'Contact enquiry' } },
  limit: 1,
  depth: 0,
})

const founderMessage = [
  'The education system in Bangladesh is not sufficiently aligned with the realities of our society. Likewise, there is a significant gap between our education system and the demands of the job market. Many students complete their intermediate and graduate-level education, but after graduation, they often find that their field of study does not match their profession. Therefore, our education system is not fully compatible with the needs of our society and employment sector.',
  'In my personal opinion, those who have the ability and opportunity should pursue higher education abroad, gain knowledge and practical skills, and then return home to contribute to the development of Bangladesh. We love our country and its people, and we hope to see a bright future for Bangladesh.',
  'Confidence Global Education was established with this vision in mind. Through my longstanding work with BCS Confidence, an institution that supports candidates preparing for the Bangladesh Civil Service, I have developed strong connections with educated young people across Bangladesh. This experience has made me realize that if we can make education more practical and career-focused, we can build a brighter future for our country. Keeping this objective in mind, Confidence Global Education aims to make overseas education easier and more accessible for Bangladeshi students. We will provide accurate guidance, comprehensive support, and effective solutions throughout every stage of their higher-education journey.',
  'It is also important to acknowledge that many students in Bangladesh have been misled or deceived because of dishonest practices and a lack of transparency among some student consultancy firms. Insha’Allah, just like BCS Confidence, Confidence Global Education will establish itself as a reliable and trustworthy institution. As Confidence Global Education is an organization under my direct ownership and supervision, I am personally committed to ensuring its integrity and reliability. I sincerely hope that we will earn people’s trust and continue to uphold that trust in the years ahead.',
  'I warmly invite everyone who wishes to pursue higher education abroad to seek the guidance and assistance of Confidence Global Education.',
].join('\n\n')

const ceoMessage = [
  'We believe that every student has a unique ambition. There is no single destination, university, or academic pathway that is right for everyone. That is why we focus on understanding each student’s academic background, aspirations, financial considerations, career goals, and personal preferences before providing guidance. Our responsibility is not simply to help students secure an admission; it is to help them make informed decisions that can shape their future.',
  'Our approach is built on trust, transparency, responsibility, and long-term support. From the first consultation to destination selection, university applications, documentation, visa guidance, and pre-departure preparation, our team remains committed to supporting students throughout their journey. We want our students and their families to feel confident that they are receiving genuine guidance at every stage.',
  'We are equally committed to building strong and sustainable partnerships with universities and educational institutions around the world. We understand that our institutional partners expect professionalism, responsible student representation, transparent communication, and quality engagement. Confidence Global Education strives to become a reliable bridge between international institutions and talented students from Bangladesh and beyond.',
  'Our vision is to create an education platform where students can explore multiple destinations and opportunities through one trusted partner. We aim to continuously expand our global network while maintaining the personal attention and service quality that every student deserves.',
  'Your dream, our guidance.',
].join('\n\n')

const description =
  'Confidence Global Education is a Bangladesh-based international education consultancy, founded by Belall Ahmed Raju, connecting students with quality educational opportunities around the world.'

const existing = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'about' } },
  limit: 1,
  depth: 0,
  draft: true,
})

const data = {
  title: 'About',
  slug: 'about',
  _status: 'published' as const,
  hero: { type: 'none' as const },
  meta: {
    title: 'About Us',
    description,
    image: img.hero,
  },
  layout: [
    {
      blockType: 'aboutHero' as const,
      eyebrow: 'About Us',
      heading: 'A trusted partner for your',
      headingHighlight: 'global education journey.',
      description,
      image: img.hero,
      tagline: 'Your Dream, Our Guidance',
      primaryButton: { label: 'Book a free consultation', url: '#contact' },
      secondaryButton: { label: 'Meet our team', url: '#team' },
      highlights: [
        { value: '6', label: 'Stages of support' },
        { value: '1', label: 'Trusted partner' },
        { value: 'Dhaka', label: 'Banani office' },
      ],
    },
    {
      blockType: 'aboutIntro' as const,
      eyebrow: 'Who we are',
      heading: 'Turning ambitions into',
      headingHighlight: 'achievable journeys.',
      image: img.intro,
      body: [
        'Confidence Global Education is a Bangladesh-based international education consultancy, founded by Belall Ahmed Raju. We are dedicated to connecting students with quality educational opportunities around the world.',
        'We help students turn their ambitions into achievable academic journeys by providing personalized guidance, university and course selection support, application assistance, and comprehensive pre-departure guidance. Our approach is centered on understanding each student’s academic background, career goals, preferences, and future aspirations before recommending the right study options.',
        'With a strong focus on international university partnerships, we work closely with educational institutions to create meaningful connections between universities and prospective students. We believe successful international education is built on trust, transparency, responsible recruitment, and long-term relationships.',
      ].join('\n\n'),
      values: [
        { label: 'Trust' },
        { label: 'Transparency' },
        { label: 'Responsible recruitment' },
        { label: 'Long-term relationships' },
      ],
    },
    {
      blockType: 'aboutVisionMission' as const,
      eyebrow: 'Our purpose',
      heading: 'Mission &',
      headingHighlight: 'Vision',
      items: [
        {
          title: 'Mission',
          image: img.mission,
          body: [
            'By connecting students with suitable universities, courses, and destinations, we help them make informed decisions that align with their academic ambitions and career goals.',
            'At the same time, we strive to build strong, ethical, and mutually beneficial partnerships with universities and educational institutions worldwide.',
            'We guide students with purpose, support them with confidence, and help turn their global education aspirations into reality.',
          ].join('\n\n'),
        },
        {
          title: 'Vision',
          image: img.vision,
          body: [
            'Our vision is to become a trusted global education partner, connecting students from Bangladesh with outstanding educational opportunities across multiple destinations worldwide.',
            'We aspire to build a global network where students can confidently explore international education, universities can connect with the right students, and every partnership is built on trust, transparency, professionalism, and shared success.',
            'We envision a future where choosing to study abroad is not complicated or overwhelming, but a clear, informed, and empowering journey toward a better future.',
          ].join('\n\n'),
        },
      ],
    },
    {
      blockType: 'aboutLeadership' as const,
      eyebrow: 'Leadership',
      heading: 'Messages from our',
      headingHighlight: 'leadership.',
      description:
        'A personal commitment to integrity, honest guidance and every student’s future.',
      readMoreLabel: 'Read the full message',
      leaders: [
        {
          name: 'Belall Ahmed Raju',
          role: 'Founder & Visionary',
          label: 'Message from the Founder',
          photo: img.founder,
          quote:
            'Insha’Allah, just like BCS Confidence, Confidence Global Education will establish itself as a reliable and trustworthy institution.',
          message: founderMessage,
        },
        {
          name: 'Sultana Mehebuba Roushon',
          role: 'Chief Executive Officer',
          label: 'Message from the CEO',
          photo: img.ceo,
          quote:
            'Our responsibility is not simply to help students secure an admission; it is to help them make informed decisions that can shape their future.',
          message: ceoMessage,
        },
      ],
    },
    {
      blockType: 'aboutWhatWeDo' as const,
      eyebrow: 'What we do',
      heading: 'With you at',
      headingHighlight: 'every step.',
      body: [
        'We begin by understanding each student’s academic background, interests, career goals, and preferences. Through detailed profile evaluation, we identify suitable study destinations, courses, and universities that match the student’s aspirations.',
        'Once the right options are identified, our team supports students with university and course selection, application preparation, and submission. After receiving an offer, we help students understand and evaluate their options before moving forward with the next stage.',
        'Our support continues with visa guidance and documentation, ensuring students are properly prepared for their visa application. Before departure, we provide essential guidance on travel, accommodation, culture, and life abroad, followed by assistance with travel arrangements.',
        'From the first conversation to the moment a student begins their international journey, Confidence Global Education remains a trusted partner at every step.',
      ].join('\n\n'),
      services: [
        {
          title: 'University Selection',
          icon: 'cap' as const,
          description:
            'Detailed profile evaluation to find the destinations, courses and universities that match your aspirations.',
        },
        {
          title: 'Application Assistance',
          icon: 'application' as const,
          description:
            'Application preparation and submission, then help to understand and evaluate your offers.',
        },
        {
          title: 'Scholarship Guidance',
          icon: 'scholarship' as const,
          description: 'Guidance on scholarships and funding options that suit your profile.',
        },
        {
          title: 'Visa Support',
          icon: 'visa' as const,
          description:
            'Visa guidance and documentation, so you are properly prepared for your application.',
        },
        {
          title: 'Pre-Departure Support',
          icon: 'plane' as const,
          description:
            'Guidance on travel, accommodation, culture and life abroad, plus help with travel arrangements.',
        },
        {
          title: 'Post Arrival Assistance',
          icon: 'support' as const,
          description: 'Continued support as you settle in and begin your studies abroad.',
        },
      ],
    },
    {
      blockType: 'aboutTeam' as const,
      eyebrow: 'Our people',
      heading: 'Meet our',
      headingHighlight: 'team.',
      description:
        'The people who guide every student, from the first conversation to the day they depart.',
      members: [
        { name: 'Tasfiqur Rahman', jobTitle: 'Business Development Manager', photo: img.tasfiqur },
        { name: 'Kaisar Noel', jobTitle: 'Head of Trade', photo: img.kaisar },
        { name: 'Abdul Baten Khan', jobTitle: 'Head of Administration', photo: img.abdul },
        { name: 'Foysal Hossain', jobTitle: 'Senior Counselor', photo: img.foysal },
        { name: 'Iftakhar Mahmud', jobTitle: 'Junior Counselor', photo: img.iftakhar },
        { name: 'Mojayana Afnan', jobTitle: 'Front Desk Officer', photo: img.mojayana },
      ],
    },
    {
      blockType: 'aboutContact' as const,
      eyebrow: 'Contact us',
      heading: 'Let’s plan your',
      headingHighlight: 'journey together.',
      description:
        'Visit our Banani office or reach us by phone, email or social media for honest, personalised study abroad guidance.',
      address: 'NI Tower (Level 6), Road 10, Plot 1, Block E,\nBanani, Dhaka-1213, Bangladesh',
      directions: {
        label: 'Get directions',
        url: 'https://www.google.com/maps/dir/?api=1&destination=23.7929534,90.4066574&destination_place_id=ChIJQQYgog7HVTcRVWnMu-mZR00',
      },
      phones: [
        { number: '+8801901643710', link: 'tel:+8801901643710' },
        { number: '+8801901643707', link: 'tel:+8801901643707' },
        { number: '+8801901643708', link: 'tel:+8801901643708' },
        { number: '+8801901643711', link: 'tel:+8801901643711' },
        { number: '+8801901643705', link: 'tel:+8801901643705' },
      ],
      emails: [{ email: 'info@confidenceglobaledu.com' }],
      websites: [
        { label: 'confidenceglobaledu.com', url: 'https://confidenceglobaledu.com' },
        { label: 'confidenceglobalbd.com', url: 'https://confidenceglobalbd.com' },
      ],
      socials: [
        {
          platform: 'facebook' as const,
          url: 'https://www.facebook.com/ConfidenceGlobalEducation',
        },
        {
          platform: 'linkedin' as const,
          url: 'https://www.linkedin.com/in/confidence-global-education',
        },
      ],
      showForm: true,
      form: {
        title: 'Request a free consultation',
        namePlaceholder: 'Full name',
        contactPlaceholder: 'Phone or email',
        destinationPlaceholder: 'Preferred destination (optional)',
        messagePlaceholder: 'Tell us about your plans',
        buttonLabel: 'Request a consultation',
        successMessage: 'Thank you — we’ll be in touch shortly.',
        errorMessage: 'Sorry, we couldn’t send your request. Please try again or call us.',
        saveTo: contactForm.docs[0]?.id ?? null,
      },
    },
  ],
}

if (existing.docs[0]) {
  await payload.update({
    collection: 'pages',
    id: existing.docs[0].id,
    context: { disableRevalidate: true },
    data,
  })
  payload.logger.info('About page updated')
} else {
  await payload.create({ collection: 'pages', context: { disableRevalidate: true }, data })
  payload.logger.info('About page created')
}

process.exit(0)
