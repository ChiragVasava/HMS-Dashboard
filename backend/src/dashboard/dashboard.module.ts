import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { ResourcesController } from './resources.controller';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../database/prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({ imports: [AuthModule], controllers: [DashboardController, ResourcesController], providers: [PrismaService, DashboardService] })
export class DashboardModule {}
