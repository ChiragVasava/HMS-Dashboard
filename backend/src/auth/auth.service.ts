import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import { PasswordService } from './password.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly passwords: PasswordService, private readonly jwt: JwtService) {}

  async validateCredentials(email: string, password: string) {
    if (Buffer.byteLength(password, 'utf8') > 72) throw new UnauthorizedException('Invalid credentials');
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !(await this.passwords.compare(password, user.passwordHash)) || !user.isActive) throw new UnauthorizedException('Invalid credentials');
    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateCredentials(email, password);
    const accessToken = await this.jwt.signAsync({ sub: user.id, hospitalId: user.hospitalId, role: user.role });
    return { accessToken, user: { id: user.id, email: user.email, name: user.name, role: user.role, hospitalId: user.hospitalId } };
  }
}
