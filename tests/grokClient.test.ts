import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_GROK_ENDPOINT,
  generateGrokAnimalPack,
  parseAndValidateGrokPack,
} from '../src/services/grokClient';

const VALID_PAYLOAD = JSON.stringify({
  packNameZh: '极地冒险包',
  packNameEn: 'Arctic Expedition',
  descriptionZh: '北极与南极代表动物集合',
  descriptionEn: 'Polar wildlife across sea and ice',
  animals: [
    {
      id: 'polar-bear',
      nameZh: '北极熊',
      nameEn: 'Polar Bear',
      paws: 4,
      category: 'mammal',
      emoji: '🐻‍❄️',
      funFactZh: '北极熊有 4 只宽大的熊掌适合在雪地行走。',
      funFactEn: 'Polar bears walk across snow on 4 wide paws.',
    },
    {
      id: 'emperor-penguin',
      nameZh: '帝企鹅',
      nameEn: 'Emperor Penguin',
      paws: 2,
      category: 'bird',
      emoji: '🐧',
      funFactZh: '帝企鹅有 2 只脚。',
      funFactEn: 'Emperor penguins stand on 2 feet.',
    },
    {
      id: 'beluga-whale',
      nameZh: '白鲸',
      nameEn: 'Beluga Whale',
      paws: 0,
      category: 'mammal',
      emoji: '🐳',
      funFactZh: '白鲸生活在海洋里，共有 0 只爪子。',
      funFactEn: 'Beluga whales have flippers and 0 paws.',
    },
  ],
});

describe('grokClient', () => {
  it('parses fenced markdown JSON and validates animal bounds', () => {
    const fenced = '```json\n' + VALID_PAYLOAD + '\n```';
    const pack = parseAndValidateGrokPack(fenced, 'Arctic Wildlife');

    expect(pack.source).toBe('grok');
    expect(pack.nameEn).toBe('Arctic Expedition');
    expect(pack.animals).toHaveLength(3);
    expect(pack.animals[0].paws).toBe(4);
    expect(pack.animals[2].paws).toBe(0);
    expect(pack.animals[2].tier).toBe('normal');
  });

  it('rejects malformed JSON or invalid paw counts', () => {
    expect(() => parseAndValidateGrokPack('not json', 'Test')).toThrow(/not valid JSON/i);

    const invalidPaws = JSON.stringify({
      animals: [
        { nameZh: '猫', nameEn: 'Cat', paws: -2 },
        { nameZh: '狗', nameEn: 'Dog', paws: 4 },
        { nameZh: '鸭', nameEn: 'Duck', paws: 2 },
      ],
    });
    expect(() => parseAndValidateGrokPack(invalidPaws, 'Test')).toThrow(/invalid paw count/i);
  });

  it('sends OpenAI-compatible request to xAI endpoint with bearer token', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: VALID_PAYLOAD } }],
      }),
    });

    const pack = await generateGrokAnimalPack(
      {
        apiKey: 'xai-test-key',
        model: 'grok-3-mini',
        endpoint: DEFAULT_GROK_ENDPOINT,
      },
      'Arctic Wildlife',
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.x.ai/v1/chat/completions');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer xai-test-key');
    expect(pack.animals).toHaveLength(3);
  });
});
