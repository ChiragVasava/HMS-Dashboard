import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: config.getOrThrow<string>('JWT_SECRET'), algorithms: ['HS256'], ignoreExpiration: false });
  }
  async validate(payload: { sub?: string; hospitalId?: string; role?: string; exp?: number }) {
    if (!payload.sub || !payload.hospitalId || !payload.exp) throw new UnauthorizedException();
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user?.isActive || user.hospitalId !== payload.hospitalId || user.role !== payload.role) throw new UnauthorizedException();
    return { userId: user.id, hospitalId: user.hospitalId, role: user.role, name: user.name, email: user.email };
  }
}
