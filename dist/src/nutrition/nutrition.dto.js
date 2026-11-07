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
exports.AiNutritionDto = exports.NutritionChatTurnDto = exports.WaterDto = exports.DayDto = exports.ProfileDto = exports.TargetDto = exports.MealDto = exports.MealItemDto = exports.DateQuery = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class DateQuery {
    date;
}
exports.DateQuery = DateQuery;
__decorate([
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/),
    __metadata("design:type", String)
], DateQuery.prototype, "date", void 0);
class MealItemDto {
    name;
    grams;
    calories;
    protein;
    carbs;
    fat;
    source;
}
exports.MealItemDto = MealItemDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], MealItemDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(20000),
    __metadata("design:type", Number)
], MealItemDto.prototype, "grams", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(30000),
    __metadata("design:type", Number)
], MealItemDto.prototype, "calories", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5000),
    __metadata("design:type", Number)
], MealItemDto.prototype, "protein", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5000),
    __metadata("design:type", Number)
], MealItemDto.prototype, "carbs", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5000),
    __metadata("design:type", Number)
], MealItemDto.prototype, "fat", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['estimate', 'label']),
    __metadata("design:type", String)
], MealItemDto.prototype, "source", void 0);
class MealDto extends DateQuery {
    time;
    slot;
    name;
    items;
    notes;
    followedPlan;
}
exports.MealDto = MealDto;
__decorate([
    (0, class_validator_1.Matches)(/^([01]\d|2[0-3]):[0-5]\d$/),
    __metadata("design:type", String)
], MealDto.prototype, "time", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['breakfast', 'lunch', 'dinner', 'snacks']),
    __metadata("design:type", String)
], MealDto.prototype, "slot", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], MealDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ArrayMaxSize)(40),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => MealItemDto),
    __metadata("design:type", Array)
], MealDto.prototype, "items", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(2000),
    __metadata("design:type", String)
], MealDto.prototype, "notes", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], MealDto.prototype, "followedPlan", void 0);
class TargetDto {
    effectiveDate;
    calories;
    protein;
    carbs;
    fat;
    waterMl;
    source;
}
exports.TargetDto = TargetDto;
__decorate([
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/),
    __metadata("design:type", String)
], TargetDto.prototype, "effectiveDate", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(30000),
    __metadata("design:type", Number)
], TargetDto.prototype, "calories", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5000),
    __metadata("design:type", Number)
], TargetDto.prototype, "protein", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5000),
    __metadata("design:type", Number)
], TargetDto.prototype, "carbs", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(5000),
    __metadata("design:type", Number)
], TargetDto.prototype, "fat", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(20000),
    __metadata("design:type", Number)
], TargetDto.prototype, "waterMl", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], TargetDto.prototype, "source", void 0);
class ProfileDto {
    goal;
    heightCm;
    age;
    gymDays;
    plan;
    routine;
    reminder;
}
exports.ProfileDto = ProfileDto;
__decorate([
    (0, class_validator_1.IsIn)(['fat-loss', 'muscle-building', 'maintenance']),
    __metadata("design:type", String)
], ProfileDto.prototype, "goal", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(50),
    (0, class_validator_1.Max)(300),
    __metadata("design:type", Object)
], ProfileDto.prototype, "heightCm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(18),
    (0, class_validator_1.Max)(120),
    __metadata("design:type", Object)
], ProfileDto.prototype, "age", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMaxSize)(7),
    (0, class_validator_1.IsInt)({ each: true }),
    (0, class_validator_1.Min)(0, { each: true }),
    (0, class_validator_1.Max)(6, { each: true }),
    __metadata("design:type", Array)
], ProfileDto.prototype, "gymDays", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(20000),
    __metadata("design:type", String)
], ProfileDto.prototype, "plan", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(12000),
    __metadata("design:type", String)
], ProfileDto.prototype, "routine", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(500),
    __metadata("design:type", String)
], ProfileDto.prototype, "reminder", void 0);
class DayDto {
    waterMl;
    complete;
    sleepStart;
    sleepEnd;
    workStart;
    workEnd;
    dayOff;
    workout;
    workoutMinutes;
    weightKg;
    energy;
    notes;
}
exports.DayDto = DayDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(20000),
    __metadata("design:type", Number)
], DayDto.prototype, "waterMl", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], DayDto.prototype, "complete", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(25),
    __metadata("design:type", String)
], DayDto.prototype, "sleepStart", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(25),
    __metadata("design:type", String)
], DayDto.prototype, "sleepEnd", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    __metadata("design:type", String)
], DayDto.prototype, "workStart", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^$|^([01]\d|2[0-3]):[0-5]\d$/),
    __metadata("design:type", String)
], DayDto.prototype, "workEnd", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], DayDto.prototype, "dayOff", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], DayDto.prototype, "workout", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(1440),
    __metadata("design:type", Number)
], DayDto.prototype, "workoutMinutes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(20),
    (0, class_validator_1.Max)(500),
    __metadata("design:type", Object)
], DayDto.prototype, "weightKg", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    __metadata("design:type", Object)
], DayDto.prototype, "energy", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(2000),
    __metadata("design:type", String)
], DayDto.prototype, "notes", void 0);
class WaterDto {
    amount;
}
exports.WaterDto = WaterDto;
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(-2000),
    (0, class_validator_1.Max)(2000),
    __metadata("design:type", Number)
], WaterDto.prototype, "amount", void 0);
class NutritionChatTurnDto {
    role;
    text;
}
exports.NutritionChatTurnDto = NutritionChatTurnDto;
__decorate([
    (0, class_validator_1.IsIn)(['user', 'assistant']),
    __metadata("design:type", String)
], NutritionChatTurnDto.prototype, "role", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(6000),
    __metadata("design:type", String)
], NutritionChatTurnDto.prototype, "text", void 0);
class AiNutritionDto extends DateQuery {
    kind;
    text;
    media;
    locale;
    history;
}
exports.AiNutritionDto = AiNutritionDto;
__decorate([
    (0, class_validator_1.IsIn)(['meal', 'plan', 'coach', 'review', 'routine']),
    __metadata("design:type", String)
], AiNutritionDto.prototype, "kind", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(20000),
    __metadata("design:type", String)
], AiNutritionDto.prototype, "text", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(7500000),
    __metadata("design:type", String)
], AiNutritionDto.prototype, "media", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['en', 'ar']),
    __metadata("design:type", String)
], AiNutritionDto.prototype, "locale", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMaxSize)(8),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => NutritionChatTurnDto),
    __metadata("design:type", Array)
], AiNutritionDto.prototype, "history", void 0);
//# sourceMappingURL=nutrition.dto.js.map