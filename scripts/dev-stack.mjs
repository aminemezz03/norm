#!/usr/bin/env node
/**
 * Starts the full local stack: Astro site + Payload CMS.
 * Loads env from repo root `.env` then `cms/.env` (cms wins on duplicate keys).
 */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

// Same order as cms/next.config.ts: cms files override root `.env.local`.
for (const p of [
  path.join(root, '.env'),
  path.join(root, '.env.local'),
  path.join(root, 'cms', '.env'),
  path.join(root, 'cms', '.env.local'),
]) {
  loadEnv({ path: p, override: true })
}

const required = ['PAYLOAD_SECRET', 'DATABASE_URL']
const missing = required.filter((k) => !process.env[k]?.trim())
if (missing.length) {
  console.error('\n  Missing env:', missing.join(', '))
  console.error('  Copy cms/.env.example → cms/.env (and/or root .env) and set values.\n')
  process.exit(1)
}

function isLocalHttpUrl(u) {
  try {
    const { protocol, hostname } = new URL(u)
    return protocol === 'http:' && (hostname === 'localhost' || hostname === '127.0.0.1')
  } catch {
    return false
  }
}

// Default 3001: port 3000 is often taken (other Next apps, Docker, etc.)
const listenPort = process.env.CMS_DEV_PORT?.trim() || process.env.PORT?.trim() || '3001'
const pub = process.env.PUBLIC_PAYLOAD_URL?.trim() || ''

if (process.env.CMS_DEV_PORT?.trim()) {
  process.env.PUBLIC_PAYLOAD_URL = `http://localhost:${process.env.CMS_DEV_PORT.trim()}`
} else if (!pub || (isLocalHttpUrl(pub) && /:3000(\/|$)/.test(pub))) {
  // Empty, or legacy localhost:3000 from .env — align Astro with where Next listens
  process.env.PUBLIC_PAYLOAD_URL = `http://localhost:${listenPort}`
}

const siteLocal = 'http://localhost:4321'
const siteIp = 'http://127.0.0.1:4321'
const cms = process.env.PUBLIC_PAYLOAD_URL.replace(/\/$/, '')
const cmsIp = cms.replace(/^http:\/\/localhost\b/i, 'http://127.0.0.1')

console.log(`
  MyCar dev stack
  ---------------
  Site (Home, About, Blog)  ${siteLocal}  (if "localhost" refused: ${siteIp})
  Payload admin (email + password)  ${cms}/admin  (alt: ${cmsIp}/admin)
  Next listens on port ${listenPort}  (if /admin is refused: npm run dev:cms:takeover  OR  npm run ports:free  OR  CMS_DEV_PORT=3002 in cms/.env)
  ---------------
  First run: open /admin and create the first admin user.
  New posts: set Status to "Published" — they show on /blog after refresh (SSR in dev/build).
  PostgreSQL: npm run db:up  (or: docker compose -f cms/docker-compose.yml up -d postgres)
  (host port 5433 — DATABASE_URL=...5433/payload in cms/.env; if auth still fails: docker compose -f cms/docker-compose.yml down -v then npm run db:up)
`)

// Run Astro + CMS together. Do NOT spawn `npm run dev` here — that script is this
// file and would recurse until the shell errors (e.g. node not found).
// Windows + Node 20+: one shell line avoids EINVAL spawning npm with shell:false.
const child = spawn('npm run dev:watch', {
  cwd: root,
  stdio: 'inherit',
  shell: true,
  env: { ...process.env },
})

function stopChild() {
  if (child.exitCode != null || child.signalCode != null) return
  try {
    child.kill(process.platform === 'win32' ? undefined : 'SIGTERM')
  } catch {
    /* ignore */
  }
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    stopChild()
  })
}

child.on('exit', (code, signal) => {
  process.exit(signal ? 1 : (code ?? 0))
})
