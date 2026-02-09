import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ShiftsService } from './shifts.service';
import { CreateShiftDto } from './dto/create-shift.dto';
import { UpdateShiftDto } from './dto/update-shift.dto';
import { NearbyShiftsDto } from './dto/nearby-shifts.dto';
import { CheckInDto } from './dto/check-in.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Shifts')
@Controller('shifts')
export class ShiftsController {
  constructor(private shiftsService: ShiftsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  create(@Request() req: any, @Body() dto: CreateShiftDto) {
    return this.shiftsService.create(req.user.id, dto);
  }

  @Get('nearby')
  findNearby(@Query() dto: NearbyShiftsDto) {
    return this.shiftsService.findNearby(dto);
  }

  @Get('my-posts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  @ApiQuery({ name: 'status', required: false })
  getMyPosts(@Request() req: any, @Query('status') status?: string) {
    return this.shiftsService.getBusinessShifts(req.user.id, status);
  }

  @Get('my-shifts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  @ApiQuery({ name: 'status', required: false })
  getMyShifts(@Request() req: any, @Query('status') status?: string) {
    return this.shiftsService.getWorkerShifts(req.user.id, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shiftsService.findById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateShiftDto) {
    return this.shiftsService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  cancel(@Request() req: any, @Param('id') id: string) {
    return this.shiftsService.cancel(req.user.id, id);
  }

  @Post(':id/offer/:workerId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  offerToWorker(@Request() req: any, @Param('id') id: string, @Param('workerId') workerId: string) {
    return this.shiftsService.offerToWorker(req.user.id, id, workerId);
  }

  @Post(':id/accept')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  accept(@Request() req: any, @Param('id') id: string) {
    return this.shiftsService.acceptShift(req.user.id, id);
  }

  @Post(':id/decline')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  decline(@Request() req: any, @Param('id') id: string) {
    return this.shiftsService.declineShift(req.user.id, id);
  }

  @Post(':id/check-in')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  checkIn(@Request() req: any, @Param('id') id: string, @Body() dto: CheckInDto) {
    return this.shiftsService.checkIn(req.user.id, id, dto.latitude, dto.longitude);
  }

  @Post(':id/check-out')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  checkOut(@Request() req: any, @Param('id') id: string, @Body() dto: CheckInDto) {
    return this.shiftsService.checkOut(req.user.id, id, dto.latitude, dto.longitude);
  }
}
