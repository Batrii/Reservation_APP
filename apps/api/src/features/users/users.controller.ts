import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Patch,
} from '@nestjs/common'
import type { IncomingHttpHeaders } from 'node:http'
import { updateUserSchema } from './dto/update-user.dto.js'
import { UsersService } from './users.service.js'

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  getMe(@Headers() headers: IncomingHttpHeaders) {
    return this.users.getMe(headers)
  }

  @Patch('me')
  updateMe(@Headers() headers: IncomingHttpHeaders, @Body() body: unknown) {
    const dto = updateUserSchema.safeParse(body)
    if (!dto.success)
      throw new BadRequestException('Expected a name of 1 to 100 characters')
    return this.users.updateMe(headers, dto.data)
  }
}
