import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('shift-match/:shiftMatchId')
  createPayment(@Param('shiftMatchId') shiftMatchId: string) {
    return this.paymentsService.createPaymentForShift(shiftMatchId);
  }

  @Post(':id/capture')
  capturePayment(@Param('id') id: string) {
    return this.paymentsService.capturePayment(id);
  }

  @Post(':id/transfer')
  transferToWorker(@Param('id') id: string) {
    return this.paymentsService.transferToWorker(id);
  }

  @Get('earnings')
  @UseGuards(RolesGuard)
  @Roles('worker')
  getEarnings(@Request() req: any) {
    return this.paymentsService.getWorkerEarnings(req.user.id);
  }

  @Get('shift-match/:shiftMatchId')
  getPaymentByMatch(@Param('shiftMatchId') shiftMatchId: string) {
    return this.paymentsService.getPaymentByShiftMatch(shiftMatchId);
  }
}
