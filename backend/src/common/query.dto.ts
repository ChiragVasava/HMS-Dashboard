import { BadRequestException } from '@nestjs/common';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { dateRange, defaultRange } from './date-range';

export class DateQuery {
  @ApiPropertyOptional({ example: '2026-11-01', description: 'Inclusive UTC date; supply both dates or omit both for last 7 days.' })
  @IsOptional() @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/) from?: string;

  @ApiPropertyOptional({ example: '2026-11-30', description: 'Inclusive UTC date; maximum 366-day range.' })
  @IsOptional() @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/) to?: string;
}

export class AppointmentQuery extends DateQuery {
  @ApiPropertyOptional({ default: 1, minimum: 1, maximum: 10000 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(10000) page = 1;

  @ApiPropertyOptional({ default: 5, minimum: 1, maximum: 100 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 5;

  @ApiPropertyOptional({ enum: ['All', 'Pending', 'Confirmed', 'Inprogress', 'Completed', 'Cancelled'] })
  @IsOptional() @IsIn(['All', 'Pending', 'Confirmed', 'Inprogress', 'Completed', 'Cancelled']) status?: string;
}

export class AppointmentDecision {
  @ApiProperty({ enum: ['approve', 'reject'] })
  @IsIn(['approve', 'reject']) action!: 'approve' | 'reject';
}

export function queryRange(query: DateQuery) {
  try {
    if (query.from === undefined && query.to === undefined) return defaultRange();
    if (!query.from || !query.to) throw new Error('Supply both from and to');
    return dateRange(query.from, query.to);
  } catch (error) {
    throw new BadRequestException(error instanceof Error ? error.message : 'Invalid date range');
  }
}
