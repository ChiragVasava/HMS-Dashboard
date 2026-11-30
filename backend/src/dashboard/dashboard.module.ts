import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { PrismaService } from '../database/prisma.service';
import { JwtStrategy } from '../auth/jwt.strategy';

@Module({ controllers: [DashboardController], providers: [PrismaService, JwtStrategy] })
export class DashboardModule {}
