"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NutritionService = void 0;
exports.validDate = validDate;
exports.shiftDate = shiftDate;
exports.mealTotals = mealTotals;
exports.sleepHours = sleepHours;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(Date.parse(`${value}T00:00:00Z`)) ||
        new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) {
        throw new common_1.BadRequestException('Invalid calendar date');
    }
    return value;
}
function shiftDate(date, days) {
    const value = new Date(`${validDate(date)}T00:00:00Z`);
    value.setUTCDate(value.getUTCDate() + days);
    return value.toISOString().slice(0, 10);
}
function mealTotals(items) {
    return items.reduce((sum, item) => ({
        calories: sum.calories + item.calories,
        protein: sum.protein + item.protein,
        carbs: sum.carbs + item.carbs,
        fat: sum.fat + item.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}
function sleepHours(start, end) {
    if (!start || !end)
        return null;
    const duration = (Date.parse(end) - Date.parse(start)) / 3600000;
    return Number.isFinite(duration) && duration > 0 && duration <= 24
        ? duration
        : null;
}
let NutritionService = class NutritionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async dashboard(userId, date) {
        validDate(date);
        const from = shiftDate(date, -27);
        const [profile, targets, meals, days, ai] = await Promise.all([
            this.prisma.nutritionProfile.findUnique({ where: { userId } }),
            this.prisma.nutritionTarget.findMany({
                where: { userId },
                orderBy: { effectiveDate: 'desc' },
            }),
            this.prisma.nutritionMeal.findMany({
                where: { userId, date: { gte: from, lte: date } },
                orderBy: [{ date: 'desc' }, { time: 'asc' }],
            }),
            this.prisma.nutritionDay.findMany({
                where: { userId, date: { gte: from, lte: date } },
                orderBy: { date: 'asc' },
            }),
            this.prisma.aiIntegration.findUnique({
                where: { userId },
                select: { provider: true, model: true },
            }),
        ]);
        const targetAt = (day) => targets.find((target) => target.effectiveDate <= day) ?? null;
        const history = Array.from({ length: 28 }, (_, i) => {
            const localDate = shiftDate(from, i);
            const entries = meals.filter((meal) => meal.date === localDate);
            const checkin = days.find((day) => day.date === localDate);
            return {
                date: localDate,
                ...mealTotals(entries.flatMap((meal) => meal.items)),
                mealCount: entries.length,
                planMeals: entries.filter((meal) => meal.followedPlan).length,
                complete: checkin?.complete ?? false,
                checkin: checkin ?? null,
                target: targetAt(localDate),
            };
        });
        const week = history.slice(-7);
        const complete = week.filter((day) => day.complete);
        const averages = complete.length
            ? Object.fromEntries(Object.entries(mealTotals(complete)).map(([key, value]) => [
                key,
                value / complete.length,
            ]))
            : null;
        const nights = week
            .map((day) => sleepHours(day.checkin?.sleepStart ?? '', day.checkin?.sleepEnd ?? ''))
            .filter((value) => value !== null);
        const weeksMeals = week.reduce((sum, day) => sum + day.mealCount, 0);
        return {
            date,
            profile,
            targets,
            target: targetAt(date),
            aiConfigured: !!ai,
            meals: meals
                .filter((meal) => meal.date === date)
                .map((meal) => ({
                ...meal,
                totals: mealTotals(meal.items),
            })),
            day: days.find((day) => day.date === date) ?? null,
            totals: history[27],
            history,
            summary: {
                from: week[0].date,
                to: date,
                completeDays: complete.length,
                partialDays: week.filter((day) => !day.complete && day.mealCount > 0)
                    .length,
                missingDays: week.filter((day) => !day.complete && !day.mealCount)
                    .length,
                averages,
                workouts: week.filter((day) => (day.checkin?.workoutMinutes ?? 0) > 0)
                    .length,
                sleepNights: nights.length,
                averageSleep: nights.length
                    ? nights.reduce((sum, value) => sum + value, 0) / nights.length
                    : null,
                loggedMeals: weeksMeals,
                planMeals: week.reduce((sum, day) => sum + day.planMeals, 0),
            },
            learning: {
                recordedDays: days.filter((day) => day.sleepStart ||
                    day.workStart ||
                    day.workoutMinutes ||
                    day.complete).length,
                requiredDays: 14,
            },
        };
    }
    async saveMeal(userId, dto, id) {
        validDate(dto.date);
        if (!dto.name.trim() || dto.items.some((item) => !item.name.trim()))
            throw new common_1.BadRequestException('Meal and food names are required');
        const data = {
            ...dto,
            name: dto.name.trim(),
            items: dto.items.map((item) => ({
                ...item,
                name: item.name.trim(),
            })),
        };
        if (id) {
            const result = await this.prisma.nutritionMeal.updateMany({
                where: { id, userId },
                data,
            });
            if (!result.count)
                throw new common_1.NotFoundException('Meal not found');
            return { id };
        }
        return this.prisma.nutritionMeal.create({ data: { ...data, userId } });
    }
    async removeMeal(userId, id) {
        const result = await this.prisma.nutritionMeal.deleteMany({
            where: { id, userId },
        });
        if (!result.count)
            throw new common_1.NotFoundException('Meal not found');
        return { ok: true };
    }
    saveTargets(userId, dto) {
        validDate(dto.effectiveDate);
        if (!dto.source.trim())
            throw new common_1.BadRequestException('Target source is required');
        return this.prisma.nutritionTarget.upsert({
            where: {
                userId_effectiveDate: { userId, effectiveDate: dto.effectiveDate },
            },
            create: { ...dto, userId },
            update: dto,
        });
    }
    saveProfile(userId, dto) {
        return this.prisma.nutritionProfile.upsert({
            where: { userId },
            create: { ...dto, userId },
            update: dto,
        });
    }
    saveDay(userId, date, dto) {
        validDate(date);
        for (const value of [dto.sleepStart, dto.sleepEnd]) {
            if (value &&
                (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ||
                    !Number.isFinite(Date.parse(value))))
                throw new common_1.BadRequestException('Invalid sleep time');
        }
        if (dto.sleepStart &&
            dto.sleepEnd &&
            sleepHours(dto.sleepStart, dto.sleepEnd) === null)
            throw new common_1.BadRequestException('Sleep duration must be between 0 and 24 hours');
        return this.prisma.nutritionDay.upsert({
            where: { userId_date: { userId, date } },
            create: { ...dto, userId, date },
            update: dto,
        });
    }
    async addWater(userId, date, amount) {
        validDate(date);
        return this.prisma.$transaction(async (tx) => {
            await tx.$executeRaw `SELECT pg_advisory_xact_lock(hashtext(${userId + ':' + date}))`;
            const current = await tx.nutritionDay.findUnique({
                where: { userId_date: { userId, date } },
            });
            const waterMl = Math.min(20000, Math.max(0, (current?.waterMl ?? 0) + amount));
            return tx.nutritionDay.upsert({
                where: { userId_date: { userId, date } },
                create: { userId, date, waterMl },
                update: { waterMl },
            });
        });
    }
    async export(userId) {
        const [profile, targets, meals, days] = await Promise.all([
            this.prisma.nutritionProfile.findUnique({ where: { userId } }),
            this.prisma.nutritionTarget.findMany({ where: { userId } }),
            this.prisma.nutritionMeal.findMany({ where: { userId } }),
            this.prisma.nutritionDay.findMany({ where: { userId } }),
        ]);
        return {
            version: 1,
            exportedAt: new Date().toISOString(),
            profile,
            targets,
            meals,
            days,
        };
    }
};
exports.NutritionService = NutritionService;
exports.NutritionService = NutritionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NutritionService);
//# sourceMappingURL=nutrition.service.js.map