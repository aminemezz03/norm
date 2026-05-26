// @ts-check
import node from '@astrojs/node'
import { defineConfig } from 'astro/config'

// https://astro.build/config
export default defineConfig({
  adapter: node({ mode: 'standalone' }),
  // Bind all interfaces + fixed port so Windows browsers (localhost → ::1 vs 127.0.0.1)
  // reliably connect; avoids ERR_CONNECTION_REFUSED when only one stack is up.
  server: {
    port: 4321,
    host: true,
  },
})
