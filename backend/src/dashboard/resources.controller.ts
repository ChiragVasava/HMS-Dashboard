import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser, AdminGuard } from '../auth/current-user';
import { AppointmentDecision, AppointmentQuery, DateQuery, queryRange } from '../common/query.dto';
import { DashboardService } from './dashboard.service';

@ApiTags('Hospital resources') @ApiBearerAuth()
@Controller('v1') @UseGuards(JwtAuthGuard, AdminGuard)
export class ResourcesController {
  constructor(private readonly dashboard: DashboardService) {}
  @Get('appointments') @ApiOperation({ summary: 'Date/status filtered appointments with stable pagination' })
  appointments(@CurrentUser() user: AuthenticatedUser, @Query() query: AppointmentQuery) { return this.dashboard.appointments(user.hospitalId, queryRange(query), query); }
  @Get('appointments/requests') @ApiOperation({ summary: 'Latest five pending requests in the period' })
  requests(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.requests(user.hospitalId, queryRange(query)); }
  @Get('appointments/:id') @ApiOperation({ summary: 'One appointment in the authenticated hospital and date range; otherwise 404' })
  appointment(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Query() query: DateQuery) { return this.dashboard.appointment(user.hospitalId, id, queryRange(query)); }
  @Patch('appointments/:id/decision') @ApiOperation({ summary: 'Persist a pending request approval/rejection; repeated or invalid transitions return 409' })
  decide(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() body: AppointmentDecision) { return this.dashboard.decide(user.hospitalId, id, body.action); }
  @Get('doctors') @ApiOperation({ summary: 'Doctors with qualifying appointments in range; availability is current, not historical' })
  doctors(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.doctors(user.hospitalId, queryRange(query)); }
  @Get('patients/reports') @ApiOperation({ summary: 'Latest five report metadata entries in range; no document downloads' })
  reports(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.reports(user.hospitalId, queryRange(query)); }
  @Get('patients/records') @ApiOperation({ summary: 'Five patient records with latest qualifying appointment in range' })
  records(@CurrentUser() user: AuthenticatedUser, @Query() query: DateQuery) { return this.dashboard.records(user.hospitalId, queryRange(query)); }
}
