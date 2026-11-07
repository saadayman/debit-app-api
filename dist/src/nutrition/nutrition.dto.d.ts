export declare class DateQuery {
    date: string;
}
export declare class MealItemDto {
    name: string;
    grams: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    source: string;
}
export declare class MealDto extends DateQuery {
    time: string;
    slot: string;
    name: string;
    items: MealItemDto[];
    notes: string;
    followedPlan: boolean;
}
export declare class TargetDto {
    effectiveDate: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    waterMl: number;
    source: string;
}
export declare class ProfileDto {
    goal: string;
    heightCm?: number | null;
    age?: number | null;
    gymDays: number[];
    plan: string;
    routine: string;
    reminder: string;
}
export declare class DayDto {
    waterMl: number;
    complete: boolean;
    sleepStart: string;
    sleepEnd: string;
    workStart: string;
    workEnd: string;
    dayOff: boolean;
    workout: string;
    workoutMinutes: number;
    weightKg?: number | null;
    energy?: number | null;
    notes: string;
}
export declare class WaterDto {
    amount: number;
}
export declare class NutritionChatTurnDto {
    role: string;
    text: string;
}
export declare class AiNutritionDto extends DateQuery {
    kind: string;
    text: string;
    media?: string;
    locale: string;
    history?: NutritionChatTurnDto[];
}
