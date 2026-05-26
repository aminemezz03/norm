#!/usr/bin/env node
/**
 * Next dev with configurable port (CMS_DEV_PORT or PORT).
 * Default 3001 so local dev does not fight other apps on 3000.
 *
 * Clears a stale `.next/dev/lock` when the recorded PID is gone (crash / killed terminal).
 * Use `--takeover` to stop the running Next dev that holds the lock, then start this one.
 */
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const cmsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = process.env.CMS_DEV_PORT?.trim() || process.env.PORT?.trim() || '3001'
const takeover = process.argv.includes('--takeover')

const prev = process.env.NODE_OPTIONS || ''
process.env.NODE_OPTIONS = ['--no-deprecation', prev].filter(Boolean).join(' ')

const lockPath = path.join(cmsRoot, '.next', 'dev', 'lock')

function isPidRunning(pid) {
  if (!Number.isFinite(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    const code = /** @type {NodeJS.ErrnoException} */ (err).code
    if (code === 'EPERM') return true
    return false
  }
}

function readLock() {
  try {
    const raw = fs.readFileSync(lockPath, 'utf8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function unlinkLock() {
  try {
    fs.unlinkSync(lockPath)
  } catch {
    /* ignore */
  }
}

function killPidTree(pid) {
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'inherit' })
  } else {
    try {
      process.kill(pid, 'SIGKILL')
    } catch {
      /* ignore */
    }
  }
}

async function prepareDevLock() {
  if (!fs.existsSync(lockPath)) return

  const data = readLock()
  if (!data || typeof data.pid !== 'number') {
    unlinkLock()
    console.warn('[cms] Removed invalid Next.js dev lock.\n')
    return
  }

  const { pid } = data
  const running = isPidRunning(pid)

  if (!running) {
    unlinkLock()
    console.warn(`[cms] Removed stale Next.js dev lock (PID ${pid} is no longer running).\n`)
    return
  }

  const appUrl = (typeof data.appUrl === 'string' && data.appUrl) || `http://localhost:${data.port ?? 3000}`

  if (takeover) {
    console.warn(`[cms] --takeover: stopping existing Next dev (PID ${pid}) at ${appUrl} …\n`)
    killPidTree(pid)
    await delay(400)
    unlinkLock()
    return
  }

  console.error(`
[cms] Another Next.js dev server is already running for this project.
      PID ${pid} — open Payload admin at: ${appUrl.replace(/\/$/, '')}/admin

      Then either use that URL, or stop the old server and try again.
      Windows: taskkill /PID ${pid} /T /F
      Or from repo root: npm run dev:cms:takeover
`)
  process.exit(1)
}

await prepareDevLock()

const candidates = [
  path.join(cmsRoot, 'node_modules', 'next', 'dist', 'bin', 'next'),
  path.join(cmsRoot, '..', 'node_modules', 'next', 'dist', 'bin', 'next'),
]
const nextBin = candidates.find((p) => fs.existsSync(p))
if (!nextBin) {
  console.error('Could not find Next.js CLI under node_modules (expected hoisted next).')
  process.exit(1)
}

const child = spawn(process.execPath, [nextBin, 'dev', '-H', '0.0.0.0', '-p', port, '--webpack'], {
  cwd: cmsRoot,
  stdio: 'inherit',
  env: process.env,
})

child.on('exit', (code, signal) => {
  process.exit(signal ? 1 : (code ?? 0))
})
