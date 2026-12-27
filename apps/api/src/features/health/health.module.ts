import {
  Controller,
  Get,
  Module,
  ServiceUnavailableException,
  Header,
} from '@nestjs/common'
import { Database, DatabaseModule } from '../../database/database.module.js'
@Controller('health')
export class HealthController {
  constructor(private readonly db: Database) {}
  @Get()
  @Header('Cache-Control', 'no-store')
  live() {
    return { status: 'ok' }
  }
  @Get('ready')
  @Header('Cache-Control', 'no-store')
  async ready() {
    try {
      await this.db.ping()
    } catch {
      throw new ServiceUnavailableException({ status: 'unavailable' })
    }
    return { status: 'ok' }
  }
}
@Module({ imports: [DatabaseModule], controllers: [HealthController] })
export class HealthModule {}
