import { Module, Injectable, type OnApplicationShutdown } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'
import { environment } from '../config/env.js'

@Injectable()
export class Database extends PrismaClient implements OnApplicationShutdown {
  constructor() {
    const { DATABASE_URL } = environment.parse(process.env)
    super({
      adapter: new PrismaPg({
        connectionString: DATABASE_URL,
        connectionTimeoutMillis: 2000,
        query_timeout: 2500,
      }),
    })
  }
  async ping() {
    await this.$queryRaw`SELECT 1`
  }
  async onApplicationShutdown() {
    await this.$disconnect()
  }
}
@Module({ providers: [Database], exports: [Database] })
export class DatabaseModule {}
