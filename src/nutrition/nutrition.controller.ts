import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import {
  AiNutritionDto,
  DateQuery,
  DayDto,
  MealDto,
  ProfileDto,
  TargetDto,
  WaterDto,
} from './nutrition.dto';
import { NutritionService } from './nutrition.service';
import { NutritionAiService } from './nutrition-ai.service';

@ApiTags('nutrition')
@ApiBearerAuth()
@Controller('nutrition')
export class NutritionController {
  constructor(
    private readonly nutrition: NutritionService,
    private readonly ai: NutritionAiService,
  ) {}

  @Get() dashboard(@CurrentUser() user: AuthUser, @Query() query: DateQuery) {
    return this.nutrition.dashboard(user.userId, query.date);
  }
  @Get('export') export(@CurrentUser() user: AuthUser) {
    return this.nutrition.export(user.userId);
  }
  @Post('meals') create(@CurrentUser() user: AuthUser, @Body() dto: MealDto) {
    return this.nutrition.saveMeal(user.userId, dto);
  }
  @Put('meals/:id') update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: MealDto,
  ) {
    return this.nutrition.saveMeal(user.userId, dto, id);
  }
  @Delete('meals/:id') remove(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ) {
    return this.nutrition.removeMeal(user.userId, id);
  }
  @Post('targets') targets(
    @CurrentUser() user: AuthUser,
    @Body() dto: TargetDto,
  ) {
    return this.nutrition.saveTargets(user.userId, dto);
  }
  @Put('profile') profile(
    @CurrentUser() user: AuthUser,
    @Body() dto: ProfileDto,
  ) {
    return this.nutrition.saveProfile(user.userId, dto);
  }
  @Put('days/:date') day(
    @CurrentUser() user: AuthUser,
    @Param('date') date: string,
    @Body() dto: DayDto,
  ) {
    return this.nutrition.saveDay(user.userId, date, dto);
  }
  @Post('days/:date/water') water(
    @CurrentUser() user: AuthUser,
    @Param('date') date: string,
    @Body() dto: WaterDto,
  ) {
    return this.nutrition.addWater(user.userId, date, dto.amount);
  }
  @Post('ai') analyze(
    @CurrentUser() user: AuthUser,
    @Body() dto: AiNutritionDto,
  ) {
    return this.ai.analyze(user.userId, dto);
  }
}
