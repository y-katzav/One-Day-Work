import { Controller, Get, Post, Put, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { WorkersService } from './workers.service';
import { CreateWorkerDto, UpdateWorkerDto } from './dto/worker.dto';
import { SetAvailabilityDto } from './dto/availability.dto';
import { AddSkillsDto } from './dto/add-skills.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Workers')
@Controller('workers')
export class WorkersController {
  constructor(private workersService: WorkersService) {}

  @Post('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  createProfile(@Request() req: any, @Body() dto: CreateWorkerDto) {
    return this.workersService.createProfile(req.user.id, dto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  getMyProfile(@Request() req: any) {
    return this.workersService.getProfile(req.user.id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  updateProfile(@Request() req: any, @Body() dto: UpdateWorkerDto) {
    return this.workersService.updateProfile(req.user.id, dto);
  }

  @Post('skills')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  addSkills(@Request() req: any, @Body() dto: AddSkillsDto) {
    return this.workersService.addSkills(req.user.id, dto.skillIds);
  }

  @Put('availability')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('worker')
  @ApiBearerAuth()
  setAvailability(@Request() req: any, @Body() dto: SetAvailabilityDto) {
    return this.workersService.setAvailability(req.user.id, dto);
  }

  @Get('skills')
  @ApiQuery({ name: 'category', required: false })
  getSkills(@Query('category') category?: string) {
    return this.workersService.getSkills(category);
  }
}
