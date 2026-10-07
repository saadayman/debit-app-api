import ExcelJS from 'exceljs';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InstallmentsService } from './installments.service';

describe('Installment payment export', () => {
  const prisma = {
    installment: { findFirst: jest.fn() },
    expense: { findMany: jest.fn() },
    settings: { findUnique: jest.fn() },
  };
  const service = new InstallmentsService(prisma as unknown as PrismaService);
  beforeEach(() => {
    jest.resetAllMocks();
    prisma.installment.findFirst.mockResolvedValue({
      name: 'Phone',
      totalPrice: 300,
      downPayment: 50,
      paidInstallments: 1,
      notes: null,
    });
    prisma.settings.findUnique.mockResolvedValue({ currency: 'JOD' });
  });

  it('exports actual amounts and payment details with ownership filtering', async () => {
    prisma.expense.findMany.mockResolvedValue([
      {
        id: 'p1',
        date: new Date('2026-01-02'),
        amount: 75.25,
        paymentMethod: 'BANK_TRANSFER',
        category: { name: 'Other' },
        description: '=1+1',
        notes: 'Receipt 123',
        salaryIncome: { date: new Date('2026-01-01'), job: { name: 'Job' } },
        createdAt: new Date('2026-01-03T12:00:00Z'),
      },
      {
        id: 'p2',
        date: new Date('2026-02-02'),
        amount: 24.75,
        paymentMethod: 'CASH',
        category: { name: 'Other' },
        salaryIncome: null,
        createdAt: new Date('2026-02-03'),
      },
    ]);
    const buffer = await service.exportPayments('u1', 'i1');
    expect(prisma.installment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'i1', userId: 'u1' } }),
    );
    expect(prisma.expense.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'u1', installmentId: 'i1' } }),
    );
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
    const sheet = workbook.getWorksheet('Payments')!;
    expect(sheet.rowCount).toBe(4);
    expect(sheet.getCell('C2').value).toBe(75.25);
    expect(sheet.getCell('F2').value).toBe('=1+1');
    expect(sheet.getCell('G2').value).toBe('Receipt 123');
    expect(sheet.getCell('C4').value).toBe(100);
    expect(workbook.getWorksheet('Summary')!.getCell('B5').value).toBe(1);
  });

  it('exports an empty history without inventing historical payment rows', async () => {
    prisma.expense.findMany.mockResolvedValue([]);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(
      (await service.exportPayments('u1', 'i1')) as unknown as ExcelJS.Buffer,
    );
    expect(workbook.getWorksheet('Payments')!.rowCount).toBe(2);
    expect(workbook.getWorksheet('Summary')!.getCell('B6').value).toBe(0);
  });

  it('rejects inaccessible installments before querying payments', async () => {
    prisma.installment.findFirst.mockResolvedValue(null);
    await expect(service.exportPayments('u1', 'other')).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.expense.findMany).not.toHaveBeenCalled();
  });
});
