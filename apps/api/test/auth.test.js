import process from 'node:process'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { NestFactory } from '@nestjs/core'
import { betterAuth } from 'better-auth'
import { memoryAdapter } from 'better-auth/adapters/memory'
import { AppModule } from '../dist/app.module.js'
import { UsersController } from '../dist/features/users/users.controller.js'
import { AuthService } from '../dist/features/auth/auth.module.js'

test('email signup, profile access, logout and password login', async (t) => {
  process.env.PORT = '3100'
  process.env.DATABASE_URL = 'postgresql://127.0.0.1:1/reserver'
  process.env.BETTER_AUTH_SECRET = globalThis.crypto.randomUUID()
  process.env.BETTER_AUTH_URL = 'http://localhost:5173'
  process.env.FRONTEND_URL = process.env.BETTER_AUTH_URL
  const app = await NestFactory.create(AppModule, {
    logger: false,
    abortOnError: false,
  })
  t.after(() => app.close())
  const service = app.get(AuthService)
  service.auth = betterAuth({
    ...service.auth.options,
    database: memoryAdapter({
      user: [],
      session: [],
      account: [],
      verification: [],
    }),
  })
  await app.init()
  const users = app.get(UsersController)
  const origin = process.env.BETTER_AUTH_URL
  let cookie = ''
  const request = (path, body, source = origin) =>
    service.auth.handler(
      new globalThis.Request(origin + '/api/' + path, {
        method: 'POST',
        headers: { cookie, origin: source, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
    )
  await assert.rejects(users.getMe({}), (e) => e.getStatus() === 401)
  const credentials = {
    email: 'player@example.com',
    password: 'test-password-42',
  }
  const signup = await request('auth/sign-up/email', {
    ...credentials,
    name: 'Player',
  })
  assert.equal(signup.status, 200)
  cookie = signup.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ')
  assert.throws(
    () => users.updateMe({ cookie }, { name: 'New', id: 'other' }),
    (e) => e.getStatus() === 400,
  )
  const updated = await users.updateMe({ cookie }, { name: ' New ' })
  assert.equal(updated.name, 'New')
  for (const source of ['http://127.0.0.1:5174', 'https://untrusted.example']) {
    const rejected = await request('auth/sign-out', {}, source)
    assert.equal(rejected.status, 403)
    assert.equal((await rejected.json()).code, 'INVALID_ORIGIN')
  }
  assert.equal(
    (await request('auth/sign-out', {}, 'http://127.0.0.1:5173')).status,
    200,
  )
  await assert.rejects(users.getMe({ cookie }), (e) => e.getStatus() === 401)
  cookie = ''
  const login = await request('auth/sign-in/email', credentials)
  assert.equal((await login.json()).user.name, 'New')
})
