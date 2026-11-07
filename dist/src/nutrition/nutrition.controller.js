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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NutritionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const nutrition_dto_1 = require("./nutrition.dto");
const nutrition_service_1 = require("./nutrition.service");
const nutrition_ai_service_1 = require("./nutrition-ai.service");
let NutritionController = class NutritionController {
    nutrition;
    ai;
    constructor(nutrition, ai) {
        this.nutrition = nutrition;
        this.ai = ai;
    }
    dashboard(user, query) {
        return this.nutrition.dashboard(user.userId, query.date);
    }
    export(user) {
        return this.nutrition.export(user.userId);
    }
    create(user, dto) {
        return this.nutrition.saveMeal(user.userId, dto);
    }
    update(user, id, dto) {
        return this.nutrition.saveMeal(user.userId, dto, id);
    }
    remove(user, id) {
        return this.nutrition.removeMeal(user.userId, id);
    }
    targets(user, dto) {
        return this.nutrition.saveTargets(user.userId, dto);
    }
    profile(user, dto) {
        return this.nutrition.saveProfile(user.userId, dto);
    }
    day(user, date, dto) {
        return this.nutrition.saveDay(user.userId, date, dto);
    }
    water(user, date, dto) {
        return this.nutrition.addWater(user.userId, date, dto.amount);
    }
    analyze(user, dto) {
        return this.ai.analyze(user.userId, dto);
    }
};
exports.NutritionController = NutritionController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, nutrition_dto_1.DateQuery]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "dashboard", null);
__decorate([
    (0, common_1.Get)('export'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "export", null);
__decorate([
    (0, common_1.Post)('meals'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, nutrition_dto_1.MealDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "create", null);
__decorate([
    (0, common_1.Put)('meals/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, nutrition_dto_1.MealDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('meals/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('targets'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, nutrition_dto_1.TargetDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "targets", null);
__decorate([
    (0, common_1.Put)('profile'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, nutrition_dto_1.ProfileDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "profile", null);
__decorate([
    (0, common_1.Put)('days/:date'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('date')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, nutrition_dto_1.DayDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "day", null);
__decorate([
    (0, common_1.Post)('days/:date/water'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('date')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, nutrition_dto_1.WaterDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "water", null);
__decorate([
    (0, common_1.Post)('ai'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, nutrition_dto_1.AiNutritionDto]),
    __metadata("design:returntype", void 0)
], NutritionController.prototype, "analyze", null);
exports.NutritionController = NutritionController = __decorate([
    (0, swagger_1.ApiTags)('nutrition'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('nutrition'),
    __metadata("design:paramtypes", [nutrition_service_1.NutritionService,
        nutrition_ai_service_1.NutritionAiService])
], NutritionController);
//# sourceMappingURL=nutrition.controller.js.map