import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class DateQuery {
  @Matches(/^\d{4}-\d{2}-\d{2}$/) date: string;
}

export class MealItemDto {
  @IsString() @MinLength(1) @MaxLength(150) name: string;
  @IsNumber() @Min(0) @Max(20000) grams: number;
  @IsNumber() @Min(0) @Max(30000) calories: number;
  @IsNumber() @Min(0) @Max(5000) protein: number;
  @IsNumber() @Min(0) @Max(5000) carbs: number;
  @IsNumber() @Min(0) @Max(5000) fat: number;
  @IsIn(['estimate', 'label']) source: string;
}

export class MealDto extends DateQuery {
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) time: string;
  @IsIn(['breakfast', 'lunch', 'dinner', 'snacks']) slot: string;
  @IsString() @MinLength(1) @MaxLength(150) name: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => MealItemDto)
  items: MealItemDto[];
  @IsString() @MaxLength(2000) notes: string;
  @IsBoolean() followedPlan: boolean;
}

export class TargetDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/) effectiveDate: string;
  @IsNumber() @Min(1) @Max(30000) calories: number;
  @IsNumber() @Min(0) @Max(5000) protein: number;
  @IsNumber() @Min(0) @Max(5000) carbs: number;
  @IsNumber() @Min(0) @Max(5000) fat: number;
  @IsInt() @Min(0) @Max(20000) waterMl: number;
  @IsString() @MinLength(1) @MaxLength(200) source: string;
}

export class ProfileDto {
  @IsIn(['fat-loss', 'muscle-building', 'maintenance']) goal: string;
  @IsOptional() @IsNumber() @Min(50) @Max(300) heightCm?: number | null;
  @IsOptional() @IsInt() @Min(18) @Max(120) age?: number | null;
  @IsArray()
  @ArrayMaxSize(7)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  gymDays: number[];
  @IsString() @MaxLength(20000) plan: string;
  @IsString() @MaxLength(12000) routine: string;
  @IsString() @MaxLength(500) reminder: string;
}

export class DayDto {
  @IsInt() @Min(0) @Max(20000) waterMl: number;
  @IsBoolean() complete: boolean;
  @IsString() @MaxLength(25) sleepStart: string;
  @IsString() @MaxLength(25) sleepEnd: string;
  @IsString() @Matches(/^$|^([01]\d|2[0-3]):[0-5]\d$/) workStart: string;
  @IsString() @Matches(/^$|^([01]\d|2[0-3]):[0-5]\d$/) workEnd: string;
  @IsBoolean() dayOff: boolean;
  @IsString() @MaxLength(150) workout: string;
  @IsInt() @Min(0) @Max(1440) workoutMinutes: number;
  @IsOptional() @IsNumber() @Min(20) @Max(500) weightKg?: number | null;
  @IsOptional() @IsInt() @Min(1) @Max(5) energy?: number | null;
  @IsString() @MaxLength(2000) notes: string;
}

export class WaterDto {
  @IsInt() @Min(-2000) @Max(2000) amount: number;
}

export class NutritionChatTurnDto {
  @IsIn(['user', 'assistant']) role: string;
  @IsString() @MaxLength(6000) text: string;
}

export class AiNutritionDto extends DateQuery {
  @IsIn(['meal', 'plan', 'coach', 'review', 'routine']) kind: string;
  @IsString() @MaxLength(20000) text: string;
  @IsOptional() @IsString() @MaxLength(7500000) media?: string;
  @IsIn(['en', 'ar']) locale: string;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => NutritionChatTurnDto)
  history?: NutritionChatTurnDto[];
}
