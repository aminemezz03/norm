import { config as loadEnv } from 'dotenv'
import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
/** Monorepo root: `next` is hoisted to the parent workspace `node_modules`. */
const turbopackRoot = path.resolve(dirname, '..')

// Merge monorepo env: root first, then cms so `cms/.env` always wins over root `.env.local` for DATABASE_URL, etc.
for (const p of [
  path.join(turbopackRoot, '.env'),
  path.join(turbopackRoot, '.env.local'),
  path.join(dirname, '.env'),
  path.join(dirname, '.env.local'),
]) {
  loadEnv({ path: p, override: true })
}

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: turbopackRoot,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
