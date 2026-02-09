import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MatchingService } from './matching.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Matching')
@Controller('matching')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchingController {
  constructor(private matchingService: MatchingService) {}

  @Get('shifts/:shiftId')
  @UseGuards(RolesGuard)
  @Roles('business')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findMatches(
    @Param('shiftId') shiftId: string,
    @Query('limit') limit?: string,
  ) {
    return this.matchingService.findMatches(shiftId, limit ? parseInt(limit) : 20);
  }
}
