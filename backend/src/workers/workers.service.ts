import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkerDto, UpdateWorkerDto } from './dto/worker.dto';
import { SetAvailabilityDto } from './dto/availability.dto';

@Injectable()
export class WorkersService {
  constructor(private prisma: PrismaService) {}

  async createProfile(userId: string, dto: CreateWorkerDto) {
    const worker = await this.prisma.workerProfile.create({
      data: {
        userId,
        name: dto.name,
        bio: dto.bio || '',
        photoUrl: dto.photoUrl,
        hourlyRateMin: dto.hourlyRateMin,
        travelRadiusKm: dto.travelRadiusKm,
      },
    });

    // Add skills
    if (dto.skillIds?.length) {
      await this.prisma.workerSkill.createMany({
        data: dto.skillIds.map((skillId) => ({
          workerId: worker.id,
          skillId,
        })),
      });
    }

    return this.getProfileById(worker.id);
  }

  async getProfile(userId: string) {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } }, availability: true },
    });
    if (!profile) throw new NotFoundException('Worker profile not found');
    return profile;
  }

  async getProfileById(id: string) {
    const profile = await this.prisma.workerProfile.findUnique({
      where: { id },
      include: { skills: { include: { skill: true } }, availability: true },
    });
    if (!profile) throw new NotFoundException('Worker profile not found');
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateWorkerDto) {
    const profile = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Worker profile not found');

    const { skillIds, ...updateData } = dto;

    const updated = await this.prisma.workerProfile.update({
      where: { userId },
      data: updateData,
    });

    if (skillIds) {
      // Replace all skills
      await this.prisma.workerSkill.deleteMany({ where: { workerId: profile.id } });
      await this.prisma.workerSkill.createMany({
        data: skillIds.map((skillId) => ({
          workerId: profile.id,
          skillId,
        })),
      });
    }

    return this.getProfileById(profile.id);
  }

  async addSkills(userId: string, skillIds: string[]) {
    const profile = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Worker profile not found');

    await this.prisma.workerSkill.createMany({
      data: skillIds.map((skillId) => ({
        workerId: profile.id,
        skillId,
      })),
      skipDuplicates: true,
    });

    return this.getProfileById(profile.id);
  }

  async setAvailability(userId: string, dto: SetAvailabilityDto) {
    const profile = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Worker profile not found');

    // Upsert availability for each day
    for (const slot of dto.slots) {
      await this.prisma.workerAvailability.upsert({
        where: {
          workerId_dayOfWeek: { workerId: profile.id, dayOfWeek: slot.dayOfWeek },
        },
        update: {
          startTime: slot.startTime,
          endTime: slot.endTime,
          isAvailable: slot.isAvailable,
        },
        create: {
          workerId: profile.id,
          dayOfWeek: slot.dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
          isAvailable: slot.isAvailable,
        },
      });
    }

    return this.prisma.workerAvailability.findMany({
      where: { workerId: profile.id },
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  async getSkills(category?: string) {
    const where = category ? { category: category as any } : {};
    return this.prisma.skill.findMany({ where, orderBy: { name: 'asc' } });
  }
}
