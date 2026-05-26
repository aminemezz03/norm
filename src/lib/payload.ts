export type PayloadListResponse<T> = {
  docs: T[]
  totalDocs?: number
  limit?: number
  page?: number
  totalPages?: number
}

export type Post = {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  body: string
  publishedAt?: string | null
  status?: string | null
}

function payloadBaseUrl(): string {
  const raw = import.meta.env.PUBLIC_PAYLOAD_URL
  if (!raw || typeof raw !== 'string') return ''
  return raw.replace(/\/$/, '')
}

/** Fetches published posts from Payload REST. Returns [] if `PUBLIC_PAYLOAD_URL` is unset or the request fails. */
export async function fetchPosts(): Promise<Post[]> {
  const base = payloadBaseUrl()
  if (!base) return []

  try {
    const res = await fetch(`${base}/api/posts?limit=100&depth=0`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return []
    const json = (await res.json()) as PayloadListResponse<Post>
    const docs = json.docs ?? []
    return docs.filter((p) => p.status === 'published')
  } catch {
    return []
  }
}

/** Single post by slug (REST). Anonymous access only returns published posts per Payload access rules. */
export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  const base = payloadBaseUrl()
  if (!base || !slug) return null

  const qs = new URLSearchParams({
    'where[slug][equals]': slug,
    limit: '1',
    depth: '0',
  })

  try {
    const res = await fetch(`${base}/api/posts?${qs}`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const json = (await res.json()) as PayloadListResponse<Post>
    const doc = json.docs?.[0]
    if (!doc || doc.status !== 'published') return null
    return doc
  } catch {
    return null
  }
}
