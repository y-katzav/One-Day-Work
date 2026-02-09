import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateShiftDto } from './dto/create-shift.dto';
import { UpdateShiftDto } from './dto/update-shift.dto';
import { NearbyShiftsDto } from './dto/nearby-shifts.dto';

@Injectable()
export class ShiftsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateShiftDto) {
    const business = await this.prisma.businessProfile.findUnique({ where: { userId } });
    if (!business) throw new NotFoundException('Business profile not found. Create a profile first.');

    const shift = await this.prisma.shift.create({
      data: {
        businessId: business.id,
        title: dto.title,
        description: dto.description || '',
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        hourlyRate: dto.hourlyRate,
        latitude: dto.latitude,
        longitude: dto.longitude,
        address: dto.address,
        urgencyLevel: dto.urgencyLevel || 'medium',
      },
    });

    // Add required skills
    if (dto.requiredSkillIds?.length) {
      await this.prisma.shiftSkill.createMany({
        data: dto.requiredSkillIds.map((skillId) => ({
          shiftId: shift.id,
          skillId,
        })),
      });
    }

    // Increment business shift count
    await this.prisma.businessProfile.update({
      where: { id: business.id },
      data: { totalShiftsPosted: { increment: 1 } },
    });

    return this.findById(shift.id);
  }

  async findById(id: string) {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
      include: {
        business: true,
        requiredSkills: { include: { skill: true } },
        matches: { include: { worker: true } },
      },
    });
    if (!shift) throw new NotFoundException('Shift not found');
    return shift;
  }

  async findNearby(dto: NearbyShiftsDto) {
    // Use raw SQL for geospatial query with Haversine formula
    const radiusKm = dto.radiusKm || 25;
    const shifts = await this.prisma.$queryRaw`
      SELECT s.*, bp.name as business_name, bp.category as business_category,
        bp.logo_url as business_logo, bp.rating_avg as business_rating,
        (6371 * acos(
          cos(radians(${dto.latitude})) * cos(radians(s.latitude)) *
          cos(radians(s.longitude) - radians(${dto.longitude})) +
          sin(radians(${dto.latitude})) * sin(radians(s.latitude))
        )) AS distance_km
      FROM shifts s
      JOIN business_profiles bp ON s.business_id = bp.id
      WHERE s.status = 'open'
        AND s.start_time > NOW()
        AND (6371 * acos(
          cos(radians(${dto.latitude})) * cos(radians(s.latitude)) *
          cos(radians(s.longitude) - radians(${dto.longitude})) +
          sin(radians(${dto.latitude})) * sin(radians(s.latitude))
        )) <= ${radiusKm}
      ORDER BY distance_km ASC
      LIMIT 50
    `;
    return shifts;
  }

  async getBusinessShifts(userId: string, status?: string) {
    const business = await this.prisma.businessProfile.findUnique({ where: { userId } });
    if (!business) throw new NotFoundException('Business profile not found');

    const where: any = { businessId: business.id };
    if (status) where.status = status;

    return this.prisma.shift.findMany({
      where,
      include: {
        requiredSkills: { include: { skill: true } },
        matches: { include: { worker: true } },
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async update(userId: string, shiftId: string, dto: UpdateShiftDto) {
    const shift = await this.findById(shiftId);
    const business = await this.prisma.businessProfile.findUnique({ where: { userId } });
    if (!business || shift.businessId !== business.id) {
      throw new ForbiddenException('You can only update your own shifts');
    }
    if (shift.status !== 'open') {
      throw new BadRequestException('Can only update open shifts');
    }

    return this.prisma.shift.update({
      where: { id: shiftId },
      data: { ...dto, startTime: dto.startTime ? new Date(dto.startTime) : undefined, endTime: dto.endTime ? new Date(dto.endTime) : undefined },
      include: { requiredSkills: { include: { skill: true } } },
    });
  }

  async cancel(userId: string, shiftId: string) {
    const shift = await this.findById(shiftId);
    const business = await this.prisma.businessProfile.findUnique({ where: { userId } });
    if (!business || shift.businessId !== business.id) {
      throw new ForbiddenException('You can only cancel your own shifts');
    }

    return this.prisma.shift.update({
      where: { id: shiftId },
      data: { status: 'cancelled' },
    });
  }

  async offerToWorker(userId: string, shiftId: string, workerId: string) {
    const shift = await this.findById(shiftId);
    const business = await this.prisma.businessProfile.findUnique({ where: { userId } });
    if (!business || shift.businessId !== business.id) {
      throw new ForbiddenException('You can only manage your own shifts');
    }

    return this.prisma.shiftMatch.create({
      data: {
        shiftId,
        workerId,
        status: 'offered',
      },
      include: { worker: true, shift: true },
    });
  }

  async acceptShift(userId: string, shiftId: string) {
    const worker = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) throw new NotFoundException('Worker profile not found');

    const match = await this.prisma.shiftMatch.findUnique({
      where: { shiftId_workerId: { shiftId, workerId: worker.id } },
    });

    if (!match) throw new NotFoundException('No offer found for this shift');
    if (match.status !== 'offered') throw new BadRequestException('This offer is no longer available');

    // Accept the match and update shift status
    const [updatedMatch] = await this.prisma.$transaction([
      this.prisma.shiftMatch.update({
        where: { id: match.id },
        data: { status: 'accepted' },
        include: { worker: true, shift: true },
      }),
      this.prisma.shift.update({
        where: { id: shiftId },
        data: { status: 'matched' },
      }),
      // Decline all other offers for this shift
      this.prisma.shiftMatch.updateMany({
        where: { shiftId, id: { not: match.id }, status: 'offered' },
        data: { status: 'declined' },
      }),
    ]);

    return updatedMatch;
  }

  async declineShift(userId: string, shiftId: string) {
    const worker = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) throw new NotFoundException('Worker profile not found');

    const match = await this.prisma.shiftMatch.findUnique({
      where: { shiftId_workerId: { shiftId, workerId: worker.id } },
    });
    if (!match) throw new NotFoundException('No offer found for this shift');

    return this.prisma.shiftMatch.update({
      where: { id: match.id },
      data: { status: 'declined' },
    });
  }

  async checkIn(userId: string, shiftId: string, latitude: number, longitude: number) {
    const worker = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) throw new NotFoundException('Worker profile not found');

    const match = await this.prisma.shiftMatch.findUnique({
      where: { shiftId_workerId: { shiftId, workerId: worker.id } },
      include: { shift: true },
    });
    if (!match || match.status !== 'accepted') {
      throw new BadRequestException('No accepted match found');
    }

    // Verify GPS proximity (200m radius)
    const distance = this.haversineDistance(
      latitude, longitude,
      match.shift.latitude, match.shift.longitude,
    );
    if (distance > 0.2) { // 200 meters
      throw new BadRequestException(`Too far from shift location (${Math.round(distance * 1000)}m away). Must be within 200m.`);
    }

    const [updatedMatch] = await this.prisma.$transaction([
      this.prisma.shiftMatch.update({
        where: { id: match.id },
        data: { checkInTime: new Date(), checkInLat: latitude, checkInLng: longitude },
      }),
      this.prisma.shift.update({
        where: { id: shiftId },
        data: { status: 'in_progress' },
      }),
    ]);

    return updatedMatch;
  }

  async checkOut(userId: string, shiftId: string, latitude: number, longitude: number) {
    const worker = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) throw new NotFoundException('Worker profile not found');

    const match = await this.prisma.shiftMatch.findUnique({
      where: { shiftId_workerId: { shiftId, workerId: worker.id } },
      include: { shift: true },
    });
    if (!match || !match.checkInTime) {
      throw new BadRequestException('Must check in before checking out');
    }

    const [updatedMatch] = await this.prisma.$transaction([
      this.prisma.shiftMatch.update({
        where: { id: match.id },
        data: {
          checkOutTime: new Date(),
          checkOutLat: latitude,
          checkOutLng: longitude,
          status: 'completed',
        },
      }),
      this.prisma.shift.update({
        where: { id: shiftId },
        data: { status: 'completed' },
      }),
      this.prisma.workerProfile.update({
        where: { id: worker.id },
        data: { totalShiftsCompleted: { increment: 1 } },
      }),
    ]);

    return updatedMatch;
  }

  async getWorkerShifts(userId: string, status?: string) {
    const worker = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) throw new NotFoundException('Worker profile not found');

    const where: any = { workerId: worker.id };
    if (status) where.status = status;

    return this.prisma.shiftMatch.findMany({
      where,
      include: { shift: { include: { business: true, requiredSkills: { include: { skill: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  private haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
