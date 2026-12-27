import 'reflect-metadata'
import { loadEnvFile } from 'node:process'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import { environment } from './config/env.js'
import { configure } from './configure.js'
loadEnvFile(new URL('../.env', import.meta.url))
const config = environment.safeParse(process.env)
if (!config.success)
  throw new Error(
    'Invalid configuration for ' +
      config.error.issues.map((issue) => issue.path.join('.')).join(', '),
  )
const app = await NestFactory.create(AppModule)
configure(app)
app.enableShutdownHooks()
await app.listen(config.data.PORT, '127.0.0.1')
