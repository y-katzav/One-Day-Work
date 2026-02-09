import { Injectable } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';

export interface NotificationPayload {
  type: string;
  title: string;
  body: string;
  data?: Record<string, any>;
}

@Injectable()
export class NotificationsService {
  constructor(private gateway: NotificationsGateway) {}

  async sendToUser(userId: string, notification: NotificationPayload) {
    // Send via WebSocket
    this.gateway.sendToUser(userId, notification);

    // In production: also send via Firebase Cloud Messaging (FCM)
    // await this.sendPushNotification(userId, notification);
  }

  async notifyNewShiftNearby(workerUserIds: string[], shift: any) {
    for (const userId of workerUserIds) {
      await this.sendToUser(userId, {
        type: 'new_shift_nearby',
        title: 'New Shift Available!',
        body: `${shift.title} - $${shift.hourlyRate}/hr near you`,
        data: { shiftId: shift.id },
      });
    }
  }

  async notifyShiftOffer(workerUserId: string, shift: any) {
    await this.sendToUser(workerUserId, {
      type: 'shift_offered',
      title: 'Shift Offer!',
      body: `You've been offered: ${shift.title}`,
      data: { shiftId: shift.id },
    });
  }

  async notifyShiftAccepted(businessUserId: string, workerName: string, shift: any) {
    await this.sendToUser(businessUserId, {
      type: 'shift_accepted',
      title: 'Worker Accepted!',
      body: `${workerName} accepted your shift: ${shift.title}`,
      data: { shiftId: shift.id },
    });
  }

  async notifyCheckIn(businessUserId: string, workerName: string) {
    await this.sendToUser(businessUserId, {
      type: 'worker_checked_in',
      title: 'Worker Checked In',
      body: `${workerName} has arrived and checked in`,
    });
  }

  async notifyShiftCompleted(userId: string, shiftTitle: string) {
    await this.sendToUser(userId, {
      type: 'shift_completed',
      title: 'Shift Completed',
      body: `${shiftTitle} has been completed. Please leave a review!`,
    });
  }
}
