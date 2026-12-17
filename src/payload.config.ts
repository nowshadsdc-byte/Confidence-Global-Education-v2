import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Destinations } from './collections/Destinations'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Permissions } from './collections/Permissions'
import { Posts } from './collections/Posts'
import { Programs } from './collections/Programs'
import { Roles } from './collections/Roles'
import { Services } from './collections/Services'
import { Universities } from './collections/Universities'
import { Users } from './collections/Users'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { WebsiteSettings } from './globals/WebsiteSettings'
import { plugins } from './plugins'
import { rbacPlugin } from './rbac/plugin'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
// import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const DATABASE_URL = process.env.DATABASE_URL || ''
const isPostgres = /^postgres(ql)?:\/\//.test(DATABASE_URL)

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  // postgres://… → PostgreSQL (Docker). file:… → the old local SQLite file.
  db: isPostgres
    ? postgresAdapter({
        pool: { connectionString: DATABASE_URL },
        migrationDir: path.resolve(dirname, 'migrations'),
        // Local dev and Docker share this database, so the schema only changes through
        // migrations (`npm run payload migrate:create` → `npm run payload migrate`).
        // Dev "push" would leave a marker that blocks the migrations Docker runs on start.
        push: false,
        // In production (the Docker image) pending migrations run on startup.
        // prodMigrations: migrations,
      })
    : sqliteAdapter({
        client: { url: DATABASE_URL },
      }),
  collections: [
    Pages,
    Posts,
    Media,
    Categories,
    Destinations,
    Universities,
    Programs,
    Services,
    Users,
    Roles,
    Permissions,
  ],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, WebsiteSettings],
  // RBAC must be last so it also covers collections added by the other plugins.
  plugins: [...plugins, rbacPlugin()],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
