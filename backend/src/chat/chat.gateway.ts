import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(private chatService: ChatService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.connectedUsers.set(client.id, userId);
      client.join(`user:${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    this.connectedUsers.delete(client.id);
  }

  @SubscribeMessage('joinChat')
  handleJoinChat(client: Socket, shiftMatchId: string) {
    client.join(`chat:${shiftMatchId}`);
  }

  @SubscribeMessage('leaveChat')
  handleLeaveChat(client: Socket, shiftMatchId: string) {
    client.leave(`chat:${shiftMatchId}`);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(client: Socket, payload: { shiftMatchId: string; content: string }) {
    const userId = this.connectedUsers.get(client.id);
    if (!userId) return;

    const message = await this.chatService.sendMessage(userId, payload.shiftMatchId, {
      content: payload.content,
    });

    this.server.to(`chat:${payload.shiftMatchId}`).emit('newMessage', message);
  }

  // Helper to emit events from services
  emitToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  emitToChat(shiftMatchId: string, event: string, data: any) {
    this.server.to(`chat:${shiftMatchId}`).emit(event, data);
  }
}
