import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { AiIntegrationService } from '../ai/ai-integration.service';
import { NutritionAiService } from './nutrition-ai.service';
import { NutritionService } from './nutrition.service';
import { AiNutritionDto } from './nutrition.dto';

jest.mock('openai');
jest.mock('@anthropic-ai/sdk');

describe('NutritionAiService', () => {
  const integration = { getConfig: jest.fn() };
  const nutrition = { dashboard: jest.fn() };
  const create = jest.fn<Promise<unknown>, [Record<string, unknown>]>();
  const draft = {
    answer: 'Estimated rice. Check the portion.',
    name: 'Rice',
    items: [
      {
        name: 'Rice',
        grams: 100,
        calories: 130,
        protein: 3,
        carbs: 28,
        fat: 0,
      },
    ],
    questions: ['Was any oil added?'],
    plan: '',
  };
  const dto: AiNutritionDto = {
    kind: 'meal',
    date: '2026-11-07',
    text: 'Cooked rice',
    locale: 'en',
  };
  let service: NutritionAiService;

  beforeEach(() => {
    jest.resetAllMocks();
    integration.getConfig.mockResolvedValue({
      provider: 'openai',
      model: 'test-model',
      apiKey: 'test-only',
    });
    nutrition.dashboard.mockResolvedValue({
      target: null,
      profile: null,
      meals: [],
      totals: {},
      summary: {},
      history: [],
      learning: { recordedDays: 0 },
    });
    (OpenAI as jest.MockedClass<typeof OpenAI>).mockImplementation(
      () => ({ responses: { create } }) as unknown as OpenAI,
    );
    (Anthropic as jest.MockedClass<typeof Anthropic>).mockImplementation(
      () => ({ messages: { create } }) as unknown as Anthropic,
    );
    service = new NutritionAiService(
      integration as unknown as AiIntegrationService,
      nutrition as unknown as NutritionService,
    );
  });

  it('keeps OpenAI estimates as unsaved drafts with retention controls', async () => {
    create.mockResolvedValue({
      status: 'completed',
      output_text: JSON.stringify(draft),
    });
    const result = await service.analyze('owner', dto);
    expect(result.items[0].source).toBe('estimate');
    const request = create.mock.calls[0][0];
    expect(request.store).toBe(false);
    expect(request.model).toBe('test-model');
    expect(nutrition.dashboard).toHaveBeenCalledWith('owner', dto.date);
    // No write-capable dependency is provided to the model or called by this path.
    expect(Object.keys(nutrition)).toEqual(['dashboard']);
  });

  it('supports the configured Anthropic provider without changing provenance', async () => {
    integration.getConfig.mockResolvedValue({
      provider: 'anthropic',
      model: 'test-model',
      apiKey: 'test-only',
    });
    create.mockResolvedValue({
      stop_reason: 'tool_use',
      content: [
        {
          type: 'tool_use',
          input: { ...draft, items: [{ ...draft.items[0], source: 'label' }] },
        },
      ],
    });
    const result = await service.analyze('owner', dto);
    expect(result.items[0].source).toBe('estimate');
  });

  it('rejects plausible-looking but invalid model nutrition and incomplete responses', async () => {
    create.mockResolvedValue({
      status: 'completed',
      output_text: JSON.stringify({
        ...draft,
        items: [{ ...draft.items[0], calories: -10 }],
      }),
    });
    await expect(service.analyze('owner', dto)).rejects.toThrow(
      ServiceUnavailableException,
    );
    create.mockResolvedValue({ status: 'incomplete', output_text: '{}' });
    await expect(service.analyze('other', dto)).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('does not call the provider without configuration or enough routine history', async () => {
    integration.getConfig.mockResolvedValueOnce(null);
    await expect(service.analyze('owner', dto)).rejects.toThrow(
      BadRequestException,
    );
    await expect(
      service.analyze('owner', { ...dto, kind: 'routine' }),
    ).rejects.toThrow(BadRequestException);
    expect(create).not.toHaveBeenCalled();
  });
});
