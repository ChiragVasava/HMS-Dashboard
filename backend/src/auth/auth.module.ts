import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';
import { PrismaService } from '../database/prisma.service';
import { JwtStrategy } from './jwt.strategy';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]), JwtModule.registerAsync({ inject: [ConfigService], useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET'), signOptions: { algorithm: 'HS256', expiresIn: Number(config.get('JWT_TTL_SECONDS', 28800)) } }) })],
  controllers: [AuthController], providers: [AuthService, PasswordService, PrismaService, JwtStrategy], exports: [AuthService, PasswordService],
})
export class AuthModule {}
