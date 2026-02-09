import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(userId: string, shiftMatchId: string, dto: CreateReviewDto) {
    const match = await this.prisma.shiftMatch.findUnique({
      where: { id: shiftMatchId },
      include: { shift: { include: { business: true } }, worker: true },
    });
    if (!match) throw new NotFoundException('Shift match not found');
    if (match.status !== 'completed') throw new BadRequestException('Can only review completed shifts');

    // Determine reviewee
    const isWorkerUser = match.worker.userId === userId;
    const isBusinessUser = match.shift.business.userId === userId;

    if (!isWorkerUser && !isBusinessUser) {
      throw new BadRequestException('You are not part of this shift');
    }

    const revieweeId = isWorkerUser ? match.shift.business.userId : match.worker.userId;

    // Check for existing review
    const existing = await this.prisma.review.findUnique({
      where: { shiftMatchId_reviewerId: { shiftMatchId, reviewerId: userId } },
    });
    if (existing) throw new ConflictException('You have already reviewed this shift');

    const review = await this.prisma.review.create({
      data: {
        shiftMatchId,
        reviewerId: userId,
        revieweeId,
        rating: dto.rating,
        comment: dto.comment,
      },
    });

    // Update average rating for the reviewee
    await this.updateAverageRating(revieweeId);

    return review;
  }

  async getReviewsForUser(userId: string) {
    return this.prisma.review.findMany({
      where: { revieweeId: userId },
      include: {
        reviewer: { select: { id: true, email: true, type: true } },
        shiftMatch: { include: { shift: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async updateAverageRating(userId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { revieweeId: userId },
    });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { business: true, worker: true },
    });

    if (user?.business) {
      await this.prisma.businessProfile.update({
        where: { id: user.business.id },
        data: { ratingAvg: Math.round(avg * 10) / 10 },
      });
    }
    if (user?.worker) {
      await this.prisma.workerProfile.update({
        where: { id: user.worker.id },
        data: { ratingAvg: Math.round(avg * 10) / 10 },
      });
    }
  }
}
