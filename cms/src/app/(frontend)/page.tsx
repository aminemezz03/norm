import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers.js'
import Image from 'next/image'
import { getPayload } from 'payload'
import React from 'react'
import { fileURLToPath } from 'url'

import './styles.css'

function PostgresUnavailable() {
  return (
    <div className="home">
      <div className="content">
        <h1>Cannot connect to PostgreSQL</h1>
        <p style={{ maxWidth: 520, lineHeight: 1.6 }}>
          Check <code>DATABASE_URL</code> in <code>cms/.env</code>. With Docker from this repo, use port <strong>5433</strong>{' '}
          and user/password <code>payload</code> / <code>payload</code>. From the repo root run <code>npm run db:up</code>{' '}
          to start Postgres, then reload. If credentials no longer match the volume, reset:{' '}
          <code>docker compose -f cms/docker-compose.yml down -v</code> then <code>npm run db:up</code>.
        </p>
      </div>
    </div>
  )
}

export default async function HomePage() {
  const headers = await getHeaders()

  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers })
    const payloadConfig = await configPromise

    const fileURL = `vscode://file/${fileURLToPath(import.meta.url)}`

    return (
      <div className="home">
        <div className="content">
          <picture>
            <source srcSet="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg" />
            <Image
              alt="Payload Logo"
              height={65}
              src="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg"
              width={65}
            />
          </picture>
          {!user && <h1>Welcome to your new project.</h1>}
          {user && <h1>Welcome back, {user.email}</h1>}
          <div className="links">
            <a
              className="admin"
              href={payloadConfig.routes.admin}
              rel="noopener noreferrer"
              target="_blank"
            >
              Go to admin panel
            </a>
            <a
              className="docs"
              href="https://payloadcms.com/docs"
              rel="noopener noreferrer"
              target="_blank"
            >
              Documentation
            </a>
          </div>
        </div>
        <div className="footer">
          <p>Update this page by editing</p>
          <a className="codeLink" href={fileURL}>
            <code>app/(frontend)/page.tsx</code>
          </a>
        </div>
      </div>
    )
  } catch {
    return <PostgresUnavailable />
  }
}
