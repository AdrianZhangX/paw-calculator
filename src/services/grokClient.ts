import type { Animal, AnimalCategory, AnimalPack, AnimalTier, GrokConfig } from '../types';

export const DEFAULT_GROK_ENDPOINT = 'https://api.x.ai/v1/chat/completions';
export const DEFAULT_GROK_MODEL = 'grok-3-mini';

const VALID_CATEGORIES = new Set<AnimalCategory>([
  'mammal',
  'bird',
  'reptile',
  'aquatic',
  'insect',
  'arachnid',
]);

function inferTier(paws: number): AnimalTier {
  if (paws === 0) return 'normal';
  if (paws >= 6) return 'hard';
  return 'easy';
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function buildGrokPackPayload(model: string, theme: string) {
  return {
    model: model.trim() || DEFAULT_GROK_MODEL,
    temperature: 0.4,
    messages: [
      {
        role: 'system',
        content: [
          'You are a zoology curator for an educational counting quiz called Paw Calculator.',
          'Return ONLY valid JSON matching this schema with no commentary:',
          '{',
          '  "packNameZh": "string (2-10 Chinese chars)",',
          '  "packNameEn": "string (2-5 words)",',
          '  "descriptionZh": "string",',
          '  "descriptionEn": "string",',
          '  "animals": [',
          '    {',
          '      "id": "kebab-case-ascii",',
          '      "nameZh": "string",',
          '      "nameEn": "string",',
          '      "paws": number (biologically indisputable integer 0..40, e.g., 0, 2, 4, 6, 8, 10),',
          '      "category": "mammal|bird|reptile|aquatic|insect|arachnid",',
          '      "emoji": "single animal emoji",',
          '      "funFactZh": "concise Chinese fact mentioning paw/leg count",',
          '      "funFactEn": "concise English fact mentioning paw/leg count"',
          '    }',
          '  ]',
          '}',
          'Provide 6 to 8 distinct real animals matching the user theme, spanning mixed paw/leg counts (such as 0, 2, 4, 6, or 8) when natural.',
        ].join('\n'),
      },
      {
        role: 'user',
        content: `Create a themed Paw Calculator animal pack for: "${theme.trim()}"`,
      },
    ],
  };
}

export function parseAndValidateGrokPack(rawContent: string, theme: string): AnimalPack {
  const cleaned = stripJsonFences(rawContent);
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('Grok response was not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Grok response root must be a JSON object.');
  }

  const obj = parsed as Record<string, unknown>;
  const rawAnimals = Array.isArray(obj.animals) ? obj.animals : null;
  if (!rawAnimals || rawAnimals.length < 3) {
    throw new Error('Grok pack must include at least 3 valid animals.');
  }

  const seenIds = new Set<string>();
  const animals: Animal[] = rawAnimals.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Animal #${idx + 1} is not an object.`);
    }
    const item = entry as Record<string, unknown>;
    const nameZh = typeof item.nameZh === 'string' ? item.nameZh.trim() : '';
    const nameEn = typeof item.nameEn === 'string' ? item.nameEn.trim() : '';
    const paws = Number(item.paws);
    const emoji = typeof item.emoji === 'string' && item.emoji.trim() ? item.emoji.trim() : '🐾';
    const funFactZh = typeof item.funFactZh === 'string' ? item.funFactZh.trim() : '';
    const funFactEn = typeof item.funFactEn === 'string' ? item.funFactEn.trim() : '';

    if (!nameZh || !nameEn) {
      throw new Error(`Animal #${idx + 1} must include both nameZh and nameEn.`);
    }
    if (!Number.isInteger(paws) || paws < 0 || paws > 100) {
      throw new Error(`Animal "${nameEn}" has invalid paw count (${String(item.paws)}).`);
    }

    const baseId =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-')
        : `grok-animal-${idx + 1}`;
    const id = seenIds.has(baseId) ? `${baseId}-${idx + 1}` : baseId;
    seenIds.add(id);

    const categoryRaw = typeof item.category === 'string' ? item.category.trim().toLowerCase() : 'mammal';
    const category: AnimalCategory = VALID_CATEGORIES.has(categoryRaw as AnimalCategory)
      ? (categoryRaw as AnimalCategory)
      : 'mammal';

    return {
      id,
      nameZh,
      nameEn,
      paws,
      tier: inferTier(paws),
      category,
      emoji,
      funFactZh: funFactZh || `${nameZh} 共有 ${paws} 只脚/爪。`,
      funFactEn: funFactEn || `${nameEn} has ${paws} paws/legs.`,
      anatomyNoteZh: `AI 主题动物：${paws} 只爪/脚`,
      anatomyNoteEn: `AI theme card: ${paws} paws/legs`,
    };
  });

  const cleanTheme = theme.trim() || 'Custom Theme';
  return {
    id: `grok-${Date.now().toString(36)}`,
    nameZh:
      typeof obj.packNameZh === 'string' && obj.packNameZh.trim()
        ? obj.packNameZh.trim()
        : `Grok · ${cleanTheme}`,
    nameEn:
      typeof obj.packNameEn === 'string' && obj.packNameEn.trim()
        ? obj.packNameEn.trim()
        : `Grok · ${cleanTheme}`,
    descriptionZh:
      typeof obj.descriptionZh === 'string' && obj.descriptionZh.trim()
        ? obj.descriptionZh.trim()
        : `由 xAI Grok 生成的「${cleanTheme}」主题题包。`,
    descriptionEn:
      typeof obj.descriptionEn === 'string' && obj.descriptionEn.trim()
        ? obj.descriptionEn.trim()
        : `Custom "${cleanTheme}" deck generated via xAI Grok.`,
    source: 'grok',
    animals,
  };
}

export async function generateGrokAnimalPack(
  config: GrokConfig,
  theme: string,
  fetchImpl: typeof fetch = fetch
): Promise<AnimalPack> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('Please provide an xAI API key first.');
  }
  const cleanTheme = theme.trim();
  if (!cleanTheme) {
    throw new Error('Please enter a theme prompt.');
  }

  const endpoint = config.endpoint.trim() || DEFAULT_GROK_ENDPOINT;
  const payload = buildGrokPackPayload(config.model, cleanTheme);

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errText = await response.text();
      detail = errText.slice(0, 180);
    } catch {
      detail = '';
    }
    throw new Error(`xAI API error (${response.status})${detail ? `: ${detail}` : ''}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error('xAI API returned an empty message.');
  }

  return parseAndValidateGrokPack(content, cleanTheme);
}
