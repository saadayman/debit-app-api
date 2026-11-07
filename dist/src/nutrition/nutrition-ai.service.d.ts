import { AiIntegrationService } from '../ai/ai-integration.service';
import { AiNutritionDto, MealItemDto } from './nutrition.dto';
import { NutritionService } from './nutrition.service';
export declare function validatedMedia(media?: string): {
    mime: string;
    data: string;
} | null;
export declare class NutritionAiService {
    private readonly integration;
    private readonly nutrition;
    private readonly active;
    private readonly recent;
    constructor(integration: AiIntegrationService, nutrition: NutritionService);
    analyze(userId: string, dto: AiNutritionDto): Promise<{
        items: MealItemDto[];
        estimated: boolean;
        answer: string;
        name: string;
        questions: string[];
        plan: string;
    }>;
}
