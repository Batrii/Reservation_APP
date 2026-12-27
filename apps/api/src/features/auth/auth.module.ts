import { Injectable, Module } from '@nestjs/common'
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { environment } from '../../config/env.js'
import { Database, DatabaseModule } from '../../database/database.module.js'

function trustedOrigins(frontend: string) {
  const url = new URL(frontend)
  if (
    url.protocol !== 'http:' ||
    !['localhost', '127.0.0.1'].includes(url.hostname)
  )
    return [frontend]

  url.hostname = url.hostname === 'localhost' ? '127.0.0.1' : 'localhost'
  return [frontend, url.origin]
}

@Injectable()
export class AuthService {
  readonly auth

  constructor(database: Database) {
    const config = environment.parse(process.env)
    this.auth = betterAuth({
      trustedOrigins: trustedOrigins(config.FRONTEND_URL),
      baseURL: config.BETTER_AUTH_URL,
      secret: config.BETTER_AUTH_SECRET,
      database: prismaAdapter(database, { provider: 'postgresql' }),
      emailAndPassword: { enabled: true },
      plugins: [],
    })
  }
}

@Module({
  imports: [DatabaseModule],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
