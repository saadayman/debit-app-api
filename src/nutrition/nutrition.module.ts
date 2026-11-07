import { Module } from '@nestjs/common';
import { AiIntegrationService } from '../ai/ai-integration.service';
import { NutritionController } from './nutrition.controller';
import { NutritionService } from './nutrition.service';
import { NutritionAiService } from './nutrition-ai.service';

@Module({
  controllers: [NutritionController],
  providers: [NutritionService, NutritionAiService, AiIntegrationService],
})
export class NutritionModule {}
