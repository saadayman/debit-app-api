import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  CreateInstallmentDto,
  PayInstallmentDto,
  UpdateInstallmentDto,
} from './dto/installment.dto';
import { InstallmentsService } from './installments.service';

@ApiTags('installments')
@ApiBearerAuth()
@Controller('installments')
export class InstallmentsController {
  constructor(private installments: InstallmentsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.installments.list(user.userId);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateInstallmentDto) {
    return this.installments.create(user.userId, dto);
  }

  @Get(':id/export')
  async exportPayments(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const buffer = await this.installments.exportPayments(user.userId, id);
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="installment-payments.xlsx"',
      'Cache-Control': 'no-store',
    });
    res.send(buffer);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateInstallmentDto,
  ) {
    return this.installments.update(user.userId, id, dto);
  }

  @Post(':id/pay')
  pay(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: PayInstallmentDto,
  ) {
    return this.installments.pay(user.userId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.installments.remove(user.userId, id);
  }
}
