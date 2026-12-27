import process from 'node:process'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { environment } from '../dist/config/env.js'
import { HealthController } from '../dist/features/health/health.module.js'
test('reject missing or invalid database URL and invalid port', () => {
  for (const env of [
    {},
    { DATABASE_URL: 'https://wrong' },
    { DATABASE_URL: 'postgres://localhost/db', PORT: '65536' },
  ])
    assert.equal(
      environment.safeParse({
        BETTER_AUTH_SECRET: globalThis.crypto.randomUUID(),
        FRONTEND_URL: 'https://example.test',
        BETTER_AUTH_URL: 'https://example.test',
        PORT: '3100',
        ...env,
      }).success,
      false,
    )
})
test('readiness depends on database and hides errors', async () => {
  const health = new HealthController({
    ping: async () => {
      throw Error('private')
    },
  })
  assert.equal(health.live().status, 'ok')
  await assert.rejects(
    health.ready(),
    (e) => e.getStatus() === 503 && e.getResponse().status === 'unavailable',
  )
  assert.deepEqual(
    await new HealthController({ ping: async () => {} }).ready(),
    { status: 'ok' },
  )
})

import { NestFactory } from '@nestjs/core'
import { AppModule } from '../dist/app.module.js'
test('Nest wires health probes with PostgreSQL unavailable', async () => {
  process.env.BETTER_AUTH_URL = 'https://example.test'
  process.env.FRONTEND_URL = process.env.BETTER_AUTH_URL
  process.env.PORT = '3100'
  process.env.DATABASE_URL = 'postgresql://127.0.0.1:1/reserver'
  process.env.BETTER_AUTH_SECRET = globalThis.crypto.randomUUID()
  const app = await NestFactory.create(AppModule, {
    logger: false,
    abortOnError: false,
  })
  try {
    await app.init()
    const health = app.get(HealthController)
    assert.equal(health.live().status, 'ok')
    await assert.rejects(health.ready(), (error) => error.getStatus() === 503)
  } finally {
    await app.close()
  }
})
