import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async sendMessage(userId: string, shiftMatchId: string, dto: SendMessageDto) {
    // Verify user is part of this match
    const match = await this.prisma.shiftMatch.findUnique({
      where: { id: shiftMatchId },
      include: { shift: { include: { business: true } }, worker: true },
    });

    if (!match) throw new NotFoundException('Shift match not found');

    const isWorker = match.worker.userId === userId;
    const isBusiness = match.shift.business.userId === userId;
    if (!isWorker && !isBusiness) {
      throw new ForbiddenException('You are not part of this shift match');
    }

    return this.prisma.chatMessage.create({
      data: {
        shiftMatchId,
        senderId: userId,
        content: dto.content,
      },
    });
  }

  async getMessages(userId: string, shiftMatchId: string) {
    const match = await this.prisma.shiftMatch.findUnique({
      where: { id: shiftMatchId },
      include: { shift: { include: { business: true } }, worker: true },
    });

    if (!match) throw new NotFoundException('Shift match not found');

    const isWorker = match.worker.userId === userId;
    const isBusiness = match.shift.business.userId === userId;
    if (!isWorker && !isBusiness) {
      throw new ForbiddenException('You are not part of this shift match');
    }

    // Mark messages as read
    await this.prisma.chatMessage.updateMany({
      where: {
        shiftMatchId,
        senderId: { not: userId },
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    return this.prisma.chatMessage.findMany({
      where: { shiftMatchId },
      orderBy: { createdAt: 'asc' },
      include: { sender: { select: { id: true, email: true, type: true } } },
    });
  }

  async getConversations(userId: string) {
    // Get all shift matches where user is involved
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { business: true, worker: true },
    });
    if (!user) throw new NotFoundException('User not found');

    let matches;
    if (user.type === 'worker' && user.worker) {
      matches = await this.prisma.shiftMatch.findMany({
        where: { workerId: user.worker.id, status: { in: ['accepted', 'completed'] } },
        include: {
          shift: { include: { business: true } },
          worker: true,
          messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { updatedAt: 'desc' },
      });
    } else if (user.type === 'business' && user.business) {
      matches = await this.prisma.shiftMatch.findMany({
        where: {
          shift: { businessId: user.business.id },
          status: { in: ['accepted', 'completed'] },
        },
        include: {
          shift: { include: { business: true } },
          worker: true,
          messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { updatedAt: 'desc' },
      });
    }

    return matches || [];
  }
}
