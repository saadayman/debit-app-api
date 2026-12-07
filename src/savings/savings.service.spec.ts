import { NotFoundException } from '@nestjs/common';
import { GoldPriceService } from '../prices/gold-price.service';
import { PrismaService } from '../prisma/prisma.service';
import { SavingsService } from './savings.service';

describe('SavingsService deletion', () => {
  const findFirst = jest.fn();
  const deleteAsset = jest.fn().mockResolvedValue({});
  const deletePayment = jest.fn();
  const deleteIncome = jest.fn();
  const service = new SavingsService(
    {
      savingsAsset: { findFirst, delete: deleteAsset },
      debtPayment: { delete: deletePayment },
      income: { delete: deleteIncome },
    } as unknown as PrismaService,
    {} as GoldPriceService,
  );

  beforeEach(() => jest.clearAllMocks());

  it('allows deleting repayment savings without deleting the payment or income', async () => {
    findFirst.mockResolvedValue({
      id: 'saving-1',
      userId: 'u1',
      debtRepayment: { id: 'payment-1', debtId: 'debt-1' },
    });

    await expect(service.remove('u1', 'saving-1')).resolves.toEqual({
      message: 'Deleted',
    });
    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'saving-1', userId: 'u1' },
      include: { debtRepayment: { select: { id: true, debtId: true } } },
    });
    expect(deleteAsset).toHaveBeenCalledWith({ where: { id: 'saving-1' } });
    expect(deletePayment).not.toHaveBeenCalled();
    expect(deleteIncome).not.toHaveBeenCalled();
  });

  it('rejects deletion when the asset is missing or belongs to another user', async () => {
    findFirst.mockResolvedValue(null);

    await expect(service.remove('u2', 'saving-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(deleteAsset).not.toHaveBeenCalled();
  });
});
