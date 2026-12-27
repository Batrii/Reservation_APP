import 'reflect-metadata'
import 'dotenv/config'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { environment } from './config/env.js'
const config = environment.safeParse(process.env)
if (!config.success)
  throw new Error(
    'Invalid configuration for ' +
      config.error.issues.map((issue) => issue.path.join('.')).join(', '),
  )
const app = await NestFactory.create(AppModule)
app.setGlobalPrefix('api')
app.enableShutdownHooks()
await app.listen(config.data.PORT, '127.0.0.1')
