import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get('conversations')
  getConversations(@Request() req: any) {
    return this.chatService.getConversations(req.user.id);
  }

  @Get(':shiftMatchId/messages')
  getMessages(@Request() req: any, @Param('shiftMatchId') shiftMatchId: string) {
    return this.chatService.getMessages(req.user.id, shiftMatchId);
  }

  @Post(':shiftMatchId/messages')
  sendMessage(
    @Request() req: any,
    @Param('shiftMatchId') shiftMatchId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.chatService.sendMessage(req.user.id, shiftMatchId, dto);
  }
}
