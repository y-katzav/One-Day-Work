import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async createPaymentForShift(shiftMatchId: string) {
    const match = await this.prisma.shiftMatch.findUnique({
      where: { id: shiftMatchId },
      include: { shift: true },
    });
    if (!match) throw new NotFoundException('Shift match not found');

    // Calculate payment
    const hours = (new Date(match.shift.endTime).getTime() - new Date(match.shift.startTime).getTime()) / (1000 * 60 * 60);
    const amount = match.shift.hourlyRate * hours;
    const platformFee = amount * 0.10; // 10% business fee
    const workerFee = amount * 0.05; // 5% worker fee
    const workerPayout = amount - workerFee;

    return this.prisma.payment.create({
      data: {
        shiftMatchId,
        amount: Math.round(amount * 100) / 100,
        platformFee: Math.round((platformFee + workerFee) * 100) / 100,
        workerPayout: Math.round(workerPayout * 100) / 100,
        status: 'held',
        // In production: stripePaymentIntentId from Stripe
      },
    });
  }

  async capturePayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'held') throw new BadRequestException('Payment is not in held status');

    return this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'captured' },
    });
  }

  async transferToWorker(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'captured') throw new BadRequestException('Payment must be captured first');

    // In production: Use Stripe Connect to transfer funds
    return this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: 'transferred',
        payoutDate: new Date(),
      },
    });
  }

  async getPaymentByShiftMatch(shiftMatchId: string) {
    return this.prisma.payment.findUnique({ where: { shiftMatchId } });
  }

  async getWorkerEarnings(userId: string) {
    const worker = await this.prisma.workerProfile.findUnique({ where: { userId } });
    if (!worker) throw new NotFoundException('Worker profile not found');

    const payments = await this.prisma.payment.findMany({
      where: {
        shiftMatch: { workerId: worker.id },
        status: { in: ['captured', 'transferred'] },
      },
      include: {
        shiftMatch: { include: { shift: { include: { business: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalEarned = payments.reduce((sum, p) => sum + p.workerPayout, 0);
    const pending = payments.filter((p) => p.status === 'captured').reduce((sum, p) => sum + p.workerPayout, 0);
    const transferred = payments.filter((p) => p.status === 'transferred').reduce((sum, p) => sum + p.workerPayout, 0);

    return {
      totalEarned: Math.round(totalEarned * 100) / 100,
      pendingPayout: Math.round(pending * 100) / 100,
      transferred: Math.round(transferred * 100) / 100,
      payments,
    };
  }
}
