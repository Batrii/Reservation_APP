import { Injectable, UnauthorizedException } from '@nestjs/common'
import { fromNodeHeaders } from 'better-auth/node'
import type { IncomingHttpHeaders } from 'node:http'
import { AuthService } from '../auth/auth.module.js'
import type { UpdateUserDto } from './dto/update-user.dto.js'

@Injectable()
export class UsersService {
  constructor(private readonly authService: AuthService) {}

  async getMe(headers: IncomingHttpHeaders) {
    const session = await this.authService.auth.api.getSession({
      headers: fromNodeHeaders(headers),
    })
    if (!session) throw new UnauthorizedException()
    const { id, name, email, emailVerified, image } = session.user
    return { id, name, email, emailVerified, image }
  }

  async updateMe(headers: IncomingHttpHeaders, dto: UpdateUserDto) {
    await this.getMe(headers)
    await this.authService.auth.api.updateUser({
      headers: fromNodeHeaders(headers),
      body: { name: dto.name },
    })
    return this.getMe(headers)
  }
}
