import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from './current-user';
import { AuthService } from './auth.service';

class LoginDto {
  @ApiProperty({ example: 'admin.a@hms360.local' })
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty({ format: 'password' })
  @IsString() @MinLength(8) @MaxLength(72) password!: string;
}

@Controller('v1/auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('login') @HttpCode(200) @UseGuards(ThrottlerGuard)
  async login(@Body() dto: LoginDto) { const result = await this.auth.login(dto.email, dto.password); return { access_token: result.accessToken, user: { ...result.user, role: result.user.role.toLowerCase(), avatar: null } }; }
  @Get('me') @ApiBearerAuth() @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthenticatedUser) { return { id: user.userId, name: user.name, email: user.email, role: user.role.toLowerCase(), hospitalId: user.hospitalId }; }
}
