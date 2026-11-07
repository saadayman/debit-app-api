import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { AiNutritionDto, MealDto } from './nutrition.dto';
import {
  NutritionService,
  mealTotals,
  shiftDate,
  sleepHours,
  validDate,
} from './nutrition.service';
import { validatedMedia } from './nutrition-ai.service';
import { PrismaService } from '../prisma/prisma.service';

const food = {
  name: 'Rice',
  grams: 100,
  calories: 130,
  protein: 2.7,
  carbs: 28,
  fat: 0.3,
  source: 'estimate',
};
const dto = {
  date: '2026-11-07',
  time: '12:30',
  slot: 'lunch',
  name: 'Lunch',
  notes: '',
  followedPlan: false,
  items: [food],
};

describe('nutrition data boundaries', () => {
  it('rejects impossible calendar dates and handles leap years', () => {
    expect(() => validDate('2026-02-29')).toThrow(BadRequestException);
    expect(() => validDate('2026-11-31')).toThrow(BadRequestException);
    expect(validDate('2028-02-29')).toBe('2028-02-29');
    expect(shiftDate('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('handles overnight sleep without treating missing data as zero', () => {
    expect(sleepHours('2026-11-06T23:30', '2026-11-07T07:30')).toBe(8);
    expect(sleepHours('', '')).toBeNull();
    expect(sleepHours('2026-11-07T07:30', '2026-11-06T23:30')).toBeNull();
    expect(sleepHours('2026-11-06T07:30', '2026-11-07T08:00')).toBeNull();
  });

  it('preserves fractional nutrients while calculating totals', () => {
    expect(mealTotals([food, food])).toEqual({
      calories: 260,
      protein: 5.4,
      carbs: 56,
      fat: 0.6,
    });
    expect(mealTotals([]).calories).toBe(0);
  });

  it('rejects invalid nested meal values and oversized conversation history', () => {
    expect(
      validateSync(
        plainToInstance(MealDto, {
          ...dto,
          items: [{ ...food, calories: -1 }],
        }),
      ),
    ).not.toHaveLength(0);
    expect(
      validateSync(plainToInstance(MealDto, { ...dto, items: [] })),
    ).not.toHaveLength(0);
    expect(
      validateSync(
        plainToInstance(AiNutritionDto, {
          kind: 'coach',
          date: dto.date,
          text: 'Hi',
          locale: 'en',
          history: Array(9).fill({ role: 'user', text: 'Hi' }),
        }),
      ),
    ).not.toHaveLength(0);
  });

  it('rejects spoofed file formats and arbitrary remote URLs', () => {
    expect(() => validatedMedia('https://example.com/meal.jpg')).toThrow(
      BadRequestException,
    );
    expect(() => validatedMedia('data:image/png;base64,SGVsbG8=')).toThrow(
      BadRequestException,
    );
    expect(
      validatedMedia(
        `data:application/pdf;base64,${Buffer.from('%PDF-1.4\n').toString('base64')}`,
      )?.mime,
    ).toBe('application/pdf');
  });
});

describe('NutritionService', () => {
  const prisma = {
    nutritionProfile: { findUnique: jest.fn() },
    nutritionTarget: { findMany: jest.fn(), upsert: jest.fn() },
    nutritionMeal: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    nutritionDay: { findMany: jest.fn() },
    aiIntegration: { findUnique: jest.fn() },
  };
  let service: NutritionService;
  beforeEach(() => {
    jest.resetAllMocks();
    service = new NutritionService(prisma as unknown as PrismaService);
    prisma.nutritionProfile.findUnique.mockResolvedValue(null);
    prisma.aiIntegration.findUnique.mockResolvedValue(null);
    prisma.nutritionTarget.findMany.mockResolvedValue([]);
    prisma.nutritionMeal.findMany.mockResolvedValue([]);
    prisma.nutritionDay.findMany.mockResolvedValue([]);
  });

  it('does not compute a seven-day average from incomplete diaries', async () => {
    prisma.nutritionMeal.findMany.mockResolvedValue([
      { ...dto, id: 'one', items: [food] },
      {
        ...dto,
        id: 'two',
        date: '2026-11-06',
        items: [{ ...food, calories: 900 }],
      },
    ]);
    prisma.nutritionDay.findMany.mockResolvedValue([
      { date: '2026-11-07', complete: true },
    ]);
    const data = await service.dashboard('owner', '2026-11-07');
    expect(data.summary.completeDays).toBe(1);
    expect(data.summary.partialDays).toBe(1);
    expect(data.summary.missingDays).toBe(5);
    expect(data.summary.averages?.calories).toBe(130);
    expect(prisma.nutritionMeal.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: 'owner' }) as unknown,
      }),
    );
  });

  it('includes an explicitly completed zero-intake day, but excludes missing days', async () => {
    prisma.nutritionDay.findMany.mockResolvedValue([
      { date: '2026-11-07', complete: true },
    ]);
    const data = await service.dashboard('owner', '2026-11-07');
    expect(data.summary.averages?.calories).toBe(0);
    expect(data.summary.missingDays).toBe(6);
  });

  it('uses effective target versions and excludes a future target', async () => {
    prisma.nutritionTarget.findMany.mockResolvedValue([
      { effectiveDate: '2026-11-08', calories: 2400 },
      { effectiveDate: '2026-11-07', calories: 2200 },
      { effectiveDate: '2026-11-01', calories: 2000 },
    ]);
    const data = await service.dashboard('owner', '2026-11-07');
    expect(data.target?.calories).toBe(2200);
    expect(data.history[26].target?.calories).toBe(2000);
  });

  it('scopes edits and deletes to the authenticated owner', async () => {
    prisma.nutritionMeal.updateMany.mockResolvedValue({ count: 0 });
    prisma.nutritionMeal.deleteMany.mockResolvedValue({ count: 0 });
    await expect(
      service.saveMeal(
        'intruder',
        plainToInstance(MealDto, dto),
        'victim-meal',
      ),
    ).rejects.toThrow(NotFoundException);
    expect(prisma.nutritionMeal.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'victim-meal', userId: 'intruder' },
      }),
    );
    await expect(service.removeMeal('intruder', 'victim-meal')).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.nutritionMeal.deleteMany).toHaveBeenCalledWith({
      where: { id: 'victim-meal', userId: 'intruder' },
    });
  });
});
