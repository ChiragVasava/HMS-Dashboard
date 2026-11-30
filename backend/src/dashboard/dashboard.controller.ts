import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser, AdminGuard } from '../auth/current-user';
import { DateQuery, queryRange } from '../common/query.dto';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard') @ApiBearerAuth()
@Controller('v1/dashboard') @UseGuards(JwtAuthGuard, AdminGuard)
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}
  @Get('summary') @ApiOperation({ summary: 'Period KPIs, equal-period changes and daily trends; undefined zero-baseline changes are null' })
  summary(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.summary(user.hospitalId, queryRange(query)); }
  @Get('patient-stats') @ApiOperation({ summary: 'Distinct daily patients, classified by first-ever non-cancelled appointment' })
  patientStats(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.patientStats(user.hospitalId, queryRange(query)); }
  @Get('gender-split') @ApiOperation({ summary: 'Gender shares of distinct patients with non-cancelled appointments; changes in percentage points' })
  genderSplit(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.genderSplit(user.hospitalId, queryRange(query)); }
  @Get('top-departments') @ApiOperation({ summary: 'Department appointment counts and paid USD revenue by transaction date' })
  topDepartments(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.topDepartments(user.hospitalId, queryRange(query)); }
}
