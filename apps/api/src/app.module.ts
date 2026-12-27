import { AuthModule } from './features/auth/auth.module.js'
import { UsersModule } from './features/users/users.module.js'
import { Module } from '@nestjs/common'
import { HealthModule } from './features/health/health.module.js'
@Module({ imports: [HealthModule, AuthModule, UsersModule] })
export class AppModule {}
