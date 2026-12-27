import type { INestApplication } from '@nestjs/common'
import { toNodeHandler } from 'better-auth/node'
import { AuthService } from './features/auth/auth.module.js'
export function configure(app: INestApplication) {
  app.setGlobalPrefix('api')
  // Register before Nest installs its JSON parser so Better Auth can read the body.
  app
    .getHttpAdapter()
    .all('/api/auth/*path', toNodeHandler(app.get(AuthService).auth))
}
