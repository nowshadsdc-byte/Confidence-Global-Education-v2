/**
 * Creates the information pages (Pages collection), written from the home page content:
 * terms-conditions, return-refund-policy, privacy-policy, payment-methods and faq.
 *
 * Run once with:  npx payload run src/endpoints/seed/cge/seed-info-pages.ts
 *
 * Nothing is overwritten: a page is only created when no page with its slug exists.
 * All text can be changed afterwards in the admin (Pages → the page → Content).
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const context = { disableRevalidate: true }

const LAST_UPDATED = '2026-12-12T00:00:00.000Z'
const OFFICE = 'NI Tower (Level-6), Plot-1, Road-10, Block-E, Banani, Dhaka 1213, Bangladesh'
const PHONES = '+88 01901-643 711 or +88 01901-643 707'

// ---------- Rich text helpers (Lexical JSON) ----------
type Rich = string | { ul: string[] } | { ol: string[] } | { h3: string }

const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

/** "**Bold:** rest" → a bold text node followed by a normal one. */
const textNodes = (text: string) => {
  const m = text.match(/^\*\*(.+?)\*\*\s*(.*)$/)
  const node = (t: string, format: number) => ({
    type: 'text',
    text: t,
    format,
    detail: 0,
    mode: 'normal',
    style: '',
    version: 1,
  })
  return m ? [node(m[1], 1), ...(m[2] ? [node(' ' + m[2], 0)] : [])] : [node(text, 0)]
}

const list = (items: string[], ordered: boolean) => ({
  ...base,
  type: 'list',
  listType: ordered ? 'number' : 'bullet',
  start: 1,
  tag: ordered ? 'ol' : 'ul',
  children: items.map((item, i) => ({
    ...base,
    type: 'listitem',
    value: i + 1,
    children: textNodes(item),
  })),
})

const rich = (...blocks: Rich[]) => ({
  root: {
    ...base,
    type: 'root',
    children: blocks.map((b) => {
      if (typeof b === 'string')
        return { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: textNodes(b) }
      if ('h3' in b) return { ...base, type: 'heading', tag: 'h3', children: textNodes(b.h3) }
      if ('ul' in b) return list(b.ul, false)
      return list(b.ol, true)
    }),
  },
})

const contactSection = (intro: string) => ({
  heading: 'Contact us',
  body: rich(
    intro,
    {
      ul: [
        '**Office:** Confidence Global Education, ' + OFFICE,
        '**Phone:** ' + PHONES,
        '**Online:** the form on our Contact Us page, or our Facebook page.',
      ],
    },
  ),
})

const ctaBanner = (heading: string, description: string) => ({
  blockType: 'ctaBanner' as const,
  eyebrow: 'Contact Us',
  heading,
  description,
  button: { label: 'Talk to a counselor', url: '/contact-us' },
})

// ---------- Pages ----------
const pages = [
  // Terms & Conditions
  {
    title: 'Terms & Conditions',
    slug: 'terms-conditions',
    meta: 'The terms that apply when you use the Confidence Global Education website and services.',
    layout: [
      {
        blockType: 'pageHeader' as const,
        eyebrow: 'Legal',
        heading: 'Terms &',
        headingHighlight: 'Conditions.',
        description:
          'The terms that apply when you use our website and our study-abroad services — admissions, visas, scholarships and career counseling.',
        showDestinationStats: false,
      },
      {
        blockType: 'policyContent' as const,
        lastUpdatedLabel: 'Last updated',
        lastUpdated: LAST_UPDATED,
        intro:
          'Please read these terms carefully. By using this website or our services you agree to them. If you do not agree, please do not use the website or our services.',
        showContents: true,
        contentsLabel: 'On this page',
        sections: [
          {
            heading: 'About these terms',
            body: rich(
              'These terms apply to the website of Confidence Global Education (“CGE”, “we”, “us”) and to the services we provide to students and their families (“you”).',
              `Our office is at ${OFFICE}.`,
            ),
          },
          {
            heading: 'Our services',
            body: rich('We guide students who want to study abroad. Our services include:', {
              ul: [
                '**Admissions:** course and university shortlisting, application strategy, statements of purpose and documents, and offer tracking.',
                '**Visa Support:** checklists, document review and interview preparation.',
                '**Scholarships:** finding funding you may qualify for and presenting your application.',
                '**Career Counseling:** choosing a course with your future goals in mind, and pre-departure guidance.',
              ],
            }, 'The first one-to-one consultation is free. The exact services, fees and stages for your file are agreed with you before paid work begins.'),
          },
          {
            heading: 'No guarantee of admission, visa or scholarship',
            body: rich(
              'Admission decisions are made by universities, visa decisions by the embassy or immigration authority of the destination country, and scholarship decisions by the institution or body that awards them.',
              'We prepare your file carefully and advise you honestly, but we cannot promise any particular result. Any figures we share — such as visa ratios, scholarship opportunities or costs — describe past results or current offers and are not a guarantee for your case.',
            ),
          },
          {
            heading: 'Your responsibilities',
            body: rich('To help us help you, you agree to:', {
              ul: [
                'give us complete, true and up-to-date information;',
                'provide only genuine documents — we will stop working on a file that contains false or altered documents;',
                'reply to our requests and meet application, payment and visa deadlines;',
                'read offers, agreements and visa conditions before you accept or sign them;',
                'tell us straight away if your plans or circumstances change.',
              ],
            }),
          },
          {
            heading: 'Fees and payments',
            body: rich(
              'Our service fees and the stages in which they are paid are agreed with you before paid work begins. Fees charged by others — such as university application fees, tuition deposits, visa fees, test fees and courier charges — are separate and are paid as advised by your counselor.',
              'Accepted payment channels are listed on our Payment Methods page, and refunds are covered by our Return & Refund Policy.',
            ),
          },
          {
            heading: 'Information on this website',
            body: rich(
              'Information about destinations, universities, programs, tuition, entry requirements, intakes and scholarships is provided for general guidance. Universities and governments change their rules and fees often, and some listings may be sample or partner data that is updated over time.',
              'Please confirm the details that matter to you with your counselor before making a decision or a payment.',
            ),
          },
          {
            heading: 'Communication',
            body: rich(
              'When you send us an enquiry or book a consultation, you agree that we may contact you by phone, email or messaging apps about your enquiry and your application. You can ask us to stop contacting you for promotional offers at any time.',
            ),
          },
          {
            heading: 'Third-party websites and services',
            body: rich(
              'Our website may link to other websites, such as university pages, maps or social media. We are not responsible for their content or their privacy practices.',
            ),
          },
          {
            heading: 'Intellectual property',
            body: rich(
              'The text, design, logos and images on this website belong to CGE or are used with permission. You may not copy or reuse them for commercial purposes without our written consent.',
            ),
          },
          {
            heading: 'Limitation of liability',
            body: rich(
              'To the extent allowed by law, CGE is not liable for losses caused by decisions of universities, embassies, scholarship providers or other third parties, by delays outside our control, or by information you gave us that was incomplete or incorrect.',
            ),
          },
          {
            heading: 'Changes to these terms',
            body: rich(
              'We may update these terms from time to time. The date at the top of this page shows when they were last changed. The version published here applies from that date.',
            ),
          },
          contactSection('If you have any questions about these terms, please get in touch:'),
        ],
      },
      ctaBanner(
        'Questions before you start?',
        'Book a free one-to-one consultation and we will walk you through every step.',
      ),
    ],
  },

  // Return & Refund Policy
  {
    title: 'Return & Refund Policy',
    slug: 'return-refund-policy',
    meta: 'How refunds of service fees and third-party fees work at Confidence Global Education, and how to request one.',
    layout: [
      {
        blockType: 'pageHeader' as const,
        eyebrow: 'Legal',
        heading: 'Return &',
        headingHighlight: 'Refund Policy.',
        description:
          'How refunds work for our service fees and for fees paid to universities, embassies and other organisations — and how to request one.',
        showDestinationStats: false,
      },
      {
        blockType: 'policyContent' as const,
        lastUpdatedLabel: 'Last updated',
        lastUpdated: LAST_UPDATED,
        intro:
          'We want every payment to be clear before you make it. This policy explains which payments can be refunded, who refunds them and how to ask for a refund.',
        showContents: true,
        contentsLabel: 'On this page',
        sections: [
          {
            heading: 'Free consultation',
            body: rich(
              'Your first one-to-one consultation with CGE is free. No payment is needed to talk to a counselor, so there is nothing to refund at this stage.',
            ),
          },
          {
            heading: 'CGE service fees',
            body: rich(
              'Our service fees are agreed with you before paid work begins and are paid in stages. The refund terms for your file — including any part that cannot be refunded once work has been done — are written in your service agreement or money receipt.',
              'Fees for work that has already been completed, such as shortlisting, application preparation or document review, are generally not refundable. If you are unsure what applies to you, ask your counselor before you pay.',
            ),
          },
          {
            heading: 'Fees paid to universities, embassies and others',
            body: rich(
              'Some payments are made to — or passed on to — other organisations. Their refund rules are set by them, not by CGE. These include:',
              {
                ul: [
                  'university application fees, tuition deposits and tuition fees;',
                  'visa, immigration and visa-centre fees;',
                  'English test fees (such as IELTS or PTE), health checks, translations and courier charges.',
                ],
              },
              'If one of these organisations offers a refund, we will help you with the request and the paperwork.',
            ),
          },
          {
            heading: 'Visa refusal or change of plans',
            body: rich(
              'If your visa is refused or you decide not to travel, universities usually have their own process for refunding tuition deposits, often requiring a refusal letter or a written withdrawal. We will guide you through it and help you prepare the documents.',
              'Refunds of CGE service fees in these cases follow your service agreement.',
            ),
          },
          {
            heading: 'How to request a refund',
            body: rich(
              {
                ol: [
                  'Contact your counselor, call us or visit our office.',
                  'Share your full name, phone number, the money receipt or transaction details and the reason for your request.',
                  'We will review it and confirm in writing whether a refund applies, how much and the expected timeline.',
                ],
              },
              'Approved refunds are paid back through the original payment method where possible, or to an account in the name of the student or the person who paid.',
            ),
          },
          {
            heading: 'Return of your documents',
            body: rich(
              'Original documents you hand to us — such as certificates, transcripts or your passport — remain yours. You can ask for them back at any time and collect them from our office, or have them returned as agreed with your counselor.',
            ),
          },
          contactSection('For any question about a payment or a refund, please contact us:'),
        ],
      },
      ctaBanner(
        'Question about a payment?',
        'Talk to your counselor or call us — we will explain what applies to your file.',
      ),
    ],
  },

  // Privacy Policy
  {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    meta: 'How Confidence Global Education collects, uses and protects your personal information.',
    layout: [
      {
        blockType: 'pageHeader' as const,
        eyebrow: 'Legal',
        heading: 'Privacy',
        headingHighlight: 'Policy.',
        description:
          'How we collect, use and protect your personal information when you use our website and our services.',
        showDestinationStats: false,
      },
      {
        blockType: 'policyContent' as const,
        lastUpdatedLabel: 'Last updated',
        lastUpdated: LAST_UPDATED,
        intro:
          'Your applications depend on personal documents, so we treat your information with care. This policy explains what we collect, why we collect it and the choices you have.',
        showContents: true,
        contentsLabel: 'On this page',
        sections: [
          {
            heading: 'Who we are',
            body: rich(
              `Confidence Global Education (“CGE”) is a study-abroad consultancy based at ${OFFICE}. We are responsible for the personal information described in this policy.`,
            ),
          },
          {
            heading: 'Information we collect',
            body: rich({
              ul: [
                '**Enquiries:** your name, phone number or email, preferred destination and message when you use a form on our website.',
                '**Consultations and applications:** academic records, test scores (such as IELTS or PTE), passport details, financial documents and other information needed for admissions, visa and scholarship applications.',
                '**Student portal:** the details needed to sign you in and show your program, costs and payment stages.',
                '**Website use:** basic technical information, such as your browser and the pages you visit, and small preferences stored in your browser.',
              ],
            }),
          },
          {
            heading: 'How we use your information',
            body: rich({
              ul: [
                'to reply to your enquiry and arrange your consultation;',
                'to shortlist courses and prepare your admission, visa and scholarship applications;',
                'to keep you updated about your application, payments and deadlines;',
                'to tell you about offers and events, if you have not asked us to stop;',
                'to improve our website and services and to meet our legal obligations.',
              ],
            }),
          },
          {
            heading: 'Who we share it with',
            body: rich(
              'We share your information only when it is needed for your application or required by law — for example with:',
              {
                ul: [
                  'universities and colleges you apply to;',
                  'embassies, visa centres and immigration authorities;',
                  'scholarship providers and test organisations;',
                  'trusted service providers who help us run our website and systems.',
                ],
              },
              'We do not sell your personal information.',
            ),
          },
          {
            heading: 'Sending information abroad',
            body: rich(
              'Because you are applying to study abroad, your information will be sent to institutions and authorities in your chosen destination country. They handle it under their own privacy rules.',
            ),
          },
          {
            heading: 'How we protect and keep it',
            body: rich(
              'We limit access to your information to the people who need it to work on your file and take reasonable steps to keep it secure. We keep it for as long as needed to provide our services and to meet legal and record-keeping requirements, then delete or return it.',
            ),
          },
          {
            heading: 'Cookies and browser storage',
            body: rich(
              'Our website stores small preferences in your browser — for example your light or dark theme choice, or that you have already seen an offer. Maps and other embedded services may set their own cookies. You can clear these at any time in your browser settings.',
            ),
          },
          {
            heading: 'Your choices',
            body: rich('You can ask us to:', {
              ul: [
                'show you the personal information we hold about you;',
                'correct information that is wrong or out of date;',
                'delete your information when we no longer need it for your application;',
                'stop sending you promotional messages.',
              ],
            }),
          },
          {
            heading: 'Students under 18',
            body: rich(
              'If you are under 18, please involve a parent or guardian when you share your information with us or use our services.',
            ),
          },
          {
            heading: 'Changes to this policy',
            body: rich(
              'We may update this policy from time to time. The date at the top of this page shows when it was last changed.',
            ),
          },
          contactSection('To ask about your information or this policy, please contact us:'),
        ],
      },
      ctaBanner(
        'Ready to plan your studies?',
        'Share a few details and a counselor will reach out to guide you.',
      ),
    ],
  },

  // Payment Methods
  {
    title: 'Payment Methods',
    slug: 'payment-methods',
    meta: 'How to pay Confidence Global Education safely, and how payments to universities and embassies work.',
    layout: [
      {
        blockType: 'pageHeader' as const,
        eyebrow: 'Payments',
        heading: 'Payment',
        headingHighlight: 'methods.',
        description:
          'Safe, simple ways to pay for your study-abroad journey — with a receipt for every payment, step by step.',
        showDestinationStats: false,
      },
      {
        blockType: 'paymentMethods' as const,
        eyebrow: 'How to pay',
        heading: 'Choose what suits you.',
        intro:
          'Payments are made in stages as your application moves forward. Your counselor will confirm the amount, the due date and the right channel before each payment.',
        methods: [
          {
            name: 'Cash at our office',
            color: '#ff5e34',
            description:
              'Pay in person at our office in Banani, Dhaka, and receive a money receipt on the spot.',
            points: [{ label: 'Banani office' }, { label: 'Money receipt' }, { label: 'Meet your counselor' }],
          },
          {
            name: 'Bank transfer or deposit',
            color: '#5276af',
            description:
              'Transfer or deposit to the official Confidence Global Education bank account. Your counselor will share the account details in writing.',
            points: [{ label: 'Official company account' }, { label: 'Keep the deposit slip' }, { label: 'Receipt on confirmation' }],
          },
          {
            name: 'Mobile banking',
            color: '#889f46',
            description:
              'Pay through the mobile financial services we accept. Ask your counselor which services are available and confirm the number before you send money.',
            points: [{ label: 'Confirm the number first' }, { label: 'Share the transaction ID' }],
          },
          {
            name: 'Universities, embassies and others',
            color: '#f6b825',
            description:
              'Application fees, tuition deposits and visa fees are usually paid directly to the university, embassy or visa centre through their official channels. We guide you through each payment.',
            points: [{ label: 'Application fees' }, { label: 'Tuition deposits' }, { label: 'Visa fees' }],
          },
        ],
        notice: {
          title: 'Pay only through official channels',
          text: `CGE will never ask you to send money to a personal account. If anything looks unusual, call us on ${PHONES} before you pay.`,
        },
      },
      {
        blockType: 'policyContent' as const,
        showContents: false,
        sections: [
          {
            heading: 'Payments by stage',
            body: rich(
              'Your costs are split into stages — for example an application fee, a tuition deposit and visa fees — each with its own amount and due date. Students with a portal login can see every stage, what has been paid and what is due next in the Student portal.',
            ),
          },
          {
            heading: 'Receipts and records',
            body: rich(
              'Ask for a receipt for every payment made to CGE and keep it safe, together with any bank slips or transaction IDs. For payments to universities and embassies, keep the official payment confirmation — you may need it for your visa application.',
            ),
          },
          {
            heading: 'Currency and bank charges',
            body: rich(
              'Payments abroad are often made in the currency of the destination country. Your bank may add transfer charges and exchange-rate differences; these are set by the bank, not by CGE.',
            ),
          },
          {
            heading: 'Refunds',
            body: rich(
              'Which payments can be refunded, and how to ask for a refund, is explained in our Return & Refund Policy.',
            ),
          },
        ],
      },
      ctaBanner(
        'Not sure how to pay?',
        'Talk to your counselor before you pay — we will confirm the amount and the right channel.',
      ),
    ],
  },

  // FAQ
  {
    title: 'FAQ',
    slug: 'faq',
    meta: 'Answers to common questions about studying abroad with Confidence Global Education.',
    layout: [
      {
        blockType: 'pageHeader' as const,
        eyebrow: 'FAQ',
        heading: 'Questions,',
        headingHighlight: 'answered.',
        description:
          'Quick answers about our services, destinations, applications, costs and the student portal. Can’t find yours? Talk to a counselor.',
        showDestinationStats: false,
      },
      {
        blockType: 'faqList' as const,
        showGroupLinks: true,
        openFirst: true,
        groups: [
          {
            title: 'Getting started',
            items: [
              {
                question: 'What does Confidence Global Education do?',
                answer:
                  'We help students study abroad with expert guidance in admissions, visas, scholarships and career counseling — one team from your first consultation to departure.',
              },
              {
                question: 'Is the first consultation free?',
                answer:
                  'Yes. Your first one-to-one consultation is free. We use it to understand your goals, your academic background and your budget.',
              },
              {
                question: 'How do I book a consultation?',
                answer:
                  'Send us your details through the form on our Contact Us page, call +88 01901-643 711 or +88 01901-643 707, or visit our office. A counselor will reach out to guide you.',
              },
              {
                question: 'Where is your office?',
                answer: `Our office is at ${OFFICE}. You can open it in Google Maps from our Contact Us page for live directions.`,
              },
            ],
          },
          {
            title: 'Destinations & courses',
            items: [
              {
                question: 'Which countries can I study in?',
                answer:
                  'We currently guide students to 12 study destinations: the United States, United Kingdom, Canada, Australia, New Zealand, Italy, Spain, Germany, China, Japan, South Korea and Malaysia.',
              },
              {
                question: 'How do I find the right course?',
                answer:
                  'Use our Course Match page to filter partner programs by country, city, level, field, intake, budget, CGPA, IELTS, PTE and MOI. Your counselor will then help you shortlist the best options.',
              },
              {
                question: 'Can I apply without IELTS?',
                answer:
                  'Some programs accept other English tests such as PTE, or an MOI (Medium of Instruction) certificate. The Course Match page shows which programs accept an MOI certificate.',
              },
              {
                question: 'What CGPA do I need?',
                answer:
                  'It depends on the university and the program. Enter your CGPA on the Course Match page to see the programs you may be eligible for.',
              },
            ],
          },
          {
            title: 'Applications & visas',
            items: [
              {
                question: 'How does the process work?',
                answer:
                  '1. Consult — a free one-to-one session to understand your goals.\n2. Shortlist — countries, universities and courses matched to you.\n3. Apply — polished applications, tracked through to offers.\n4. Visa & funding — visa preparation and scholarship support.\n5. Depart — pre-departure guidance and career planning.',
              },
              {
                question: 'Do you guarantee admission or a visa?',
                answer:
                  'No one can honestly guarantee that. Universities decide on admission and embassies decide on visas. We prepare a complete, well-presented file and get you ready for interviews to give you the best possible chance.',
              },
              {
                question: 'Which documents will I need?',
                answer:
                  'Usually your academic certificates and transcripts, passport, English test results or MOI certificate, a statement of purpose, a CV and financial documents. Your counselor will give you a checklist for your destination and program.',
              },
              {
                question: 'When should I start?',
                answer:
                  'As early as possible — ideally several months before your chosen intake, so there is time for applications, offers, funding and the visa.',
              },
            ],
          },
          {
            title: 'Scholarships & costs',
            items: [
              {
                question: 'Can you help me get a scholarship?',
                answer:
                  'Yes. We help you find scholarships you may qualify for — from universities and government schemes — and present the strongest possible application.',
              },
              {
                question: 'How much does it cost to study abroad?',
                answer:
                  'Costs depend on the country, university and program. The Course Match page shows tuition per year for each program, and your counselor will help you plan living costs too.',
              },
              {
                question: 'How do I pay?',
                answer:
                  'Payments are made in stages. See our Payment Methods page for the accepted channels, and always ask for a receipt.',
              },
              {
                question: 'Can I get a refund?',
                answer:
                  'It depends on the payment and the stage of your file. Our Return & Refund Policy explains what can be refunded and how to request it.',
              },
            ],
          },
          {
            title: 'Student portal',
            items: [
              {
                question: 'What is the student portal?',
                answer:
                  'Once you are a CGE student, the portal shows your program, your total cost and your payments by stage — what is paid, what is due and when.',
              },
              {
                question: 'I can’t sign in to the portal. What should I do?',
                answer:
                  'Please contact your counselor or call us, and we will help you get access.',
              },
            ],
          },
        ],
      },
      ctaBanner(
        'Still have a question?',
        'Share a few details and a counselor will reach out to guide you.',
      ),
    ],
  },
]

for (const page of pages) {
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: page.slug } },
    limit: 1,
    depth: 0,
    draft: true,
  })

  if (existing.docs.length) {
    payload.logger.info(`${page.title} page already exists, skipped`)
    continue
  }

  await payload.create({
    collection: 'pages',
    context,
    data: {
      title: page.title,
      slug: page.slug,
      _status: 'published',
      hero: { type: 'none' },
      meta: { title: page.title, description: page.meta },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      layout: page.layout as any,
    },
  })
  payload.logger.info(`${page.title} page created`)
}

process.exit(0)
