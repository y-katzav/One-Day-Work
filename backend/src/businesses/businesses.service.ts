import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto, UpdateBusinessDto } from './dto/business.dto';

@Injectable()
export class BusinessesService {
  constructor(private prisma: PrismaService) {}

  async createProfile(userId: string, dto: CreateBusinessDto) {
    return this.prisma.businessProfile.create({
      data: {
        userId,
        name: dto.name,
        category: dto.category,
        description: dto.description || '',
        address: dto.address,
        latitude: dto.latitude,
        longitude: dto.longitude,
        logoUrl: dto.logoUrl,
      },
    });
  }

  async getProfile(userId: string) {
    const profile = await this.prisma.businessProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('Business profile not found');
    return profile;
  }

  async getProfileById(id: string) {
    const profile = await this.prisma.businessProfile.findUnique({
      where: { id },
    });
    if (!profile) throw new NotFoundException('Business profile not found');
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateBusinessDto) {
    const profile = await this.prisma.businessProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Business profile not found');

    return this.prisma.businessProfile.update({
      where: { userId },
      data: { ...dto },
    });
  }
}
