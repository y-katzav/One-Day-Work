import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface MatchResult {
  worker: any;
  score: number;
  distance: number;
  breakdown: {
    proximity: number;
    skillMatch: number;
    rating: number;
    reliability: number;
    experience: number;
    responseSpeed: number;
  };
}

@Injectable()
export class MatchingService {
  constructor(private prisma: PrismaService) {}

  async findMatches(shiftId: string, maxResults = 20): Promise<MatchResult[]> {
    const shift = await this.prisma.shift.findUnique({
      where: { id: shiftId },
      include: { requiredSkills: true },
    });
    if (!shift) throw new NotFoundException('Shift not found');

    const requiredSkillIds = shift.requiredSkills.map((s) => s.skillId);

    // Get all available workers within reasonable distance
    const workers = await this.prisma.workerProfile.findMany({
      where: {
        // Only workers who haven't already been matched to this shift
        shiftMatches: {
          none: { shiftId },
        },
      },
      include: {
        skills: { include: { skill: true } },
        availability: true,
      },
    });

    // Score each worker
    const results: MatchResult[] = [];

    for (const worker of workers) {
      const distance = this.haversineDistance(
        shift.latitude, shift.longitude,
        worker.userId ? shift.latitude : shift.latitude, // We'd use worker location in production
        worker.userId ? shift.longitude : shift.longitude,
      );

      // For now use travel radius as a rough proxy
      if (distance > worker.travelRadiusKm) continue;

      // Calculate skill match
      const workerSkillIds = worker.skills.map((s) => s.skillId);
      const matchingSkills = requiredSkillIds.filter((id) => workerSkillIds.includes(id));
      const skillMatch = requiredSkillIds.length > 0
        ? matchingSkills.length / requiredSkillIds.length
        : 1;

      // Calculate proximity score (1.0 at 0km, 0.0 at travel radius)
      const proximity = Math.max(0, 1 - distance / (worker.travelRadiusKm || 25));

      // Rating score (1-5 normalized to 0-1)
      const rating = worker.ratingAvg > 0 ? (worker.ratingAvg - 1) / 4 : 0.5;

      // Reliability (already 0-1)
      const reliability = worker.reliabilityScore;

      // Experience (logarithmic)
      const experience = Math.min(1, Math.log(1 + worker.totalExperienceHours) / Math.log(501));

      // Response speed
      const responseSpeed = Math.max(0, 1 - worker.avgResponseMinutes / 60);

      // Weighted total
      const score =
        0.25 * proximity +
        0.30 * skillMatch +
        0.20 * rating +
        0.15 * reliability +
        0.05 * experience +
        0.05 * responseSpeed;

      results.push({
        worker,
        score: Math.round(score * 100) / 100,
        distance: Math.round(distance * 10) / 10,
        breakdown: {
          proximity: Math.round(proximity * 100) / 100,
          skillMatch: Math.round(skillMatch * 100) / 100,
          rating: Math.round(rating * 100) / 100,
          reliability: Math.round(reliability * 100) / 100,
          experience: Math.round(experience * 100) / 100,
          responseSpeed: Math.round(responseSpeed * 100) / 100,
        },
      });
    }

    // Sort by score descending
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, maxResults);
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
