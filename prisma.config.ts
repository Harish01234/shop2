import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig, env } from 'prisma/config'

const root = dirname(fileURLToPath(import.meta.url))
for (const name of ['.env', '.env.local']) {
  const path = resolve(root, name)
  if (existsSync(path)) process.loadEnvFile(path)
}

export default defineConfig({
  schema: './prisma/schema.prisma',
  migrations: {
    path: './prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
})
