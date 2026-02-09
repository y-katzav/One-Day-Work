import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Businesses')
@Controller('businesses')
export class BusinessesController {
  constructor(private businessesService: BusinessesService) {}

  @Post('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  createProfile(@Request() req: any, @Body() dto: CreateBusinessDto) {
    return this.businessesService.createProfile(req.user.id, dto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  getMyProfile(@Request() req: any) {
    return this.businessesService.getProfile(req.user.id);
  }

  @Get(':id')
  getProfileById(@Param('id') id: string) {
    return this.businessesService.getProfileById(id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('business')
  @ApiBearerAuth()
  updateProfile(@Request() req: any, @Body() dto: UpdateBusinessDto) {
    return this.businessesService.updateProfile(req.user.id, dto);
  }
}
