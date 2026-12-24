export function normalizeWordKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Extracts normalized searchable tokens from Bangla meaning phrases
 * so IndexedDB multi-entry indexes can perform fast prefix lookups.
 */
export function extractBanglaSearchTokens(meanings: readonly string[]): string[] {
  const tokenSet = new Set<string>();

  for (const rawPhrase of meanings) {
    const cleaned = rawPhrase.trim().normalize('NFC');
    if (!cleaned) {
      continue;
    }
    tokenSet.add(cleaned);

    const parts = cleaned.split(/[\s,;|/()—-]+/);
    for (const part of parts) {
      const normalizedPart = part.trim();
      if (normalizedPart.length > 0) {
        tokenSet.add(normalizedPart);
      }
    }
  }

  return Array.from(tokenSet);
}

/**
 * Extracts normalized searchable English tokens from headwords and tags
 * so IndexedDB multi-entry indexes can perform fast single & multi-word lookups.
 */
export function extractEnglishSearchTokens(
  headword: string,
  tags: readonly string[] = []
): string[] {
  const tokenSet = new Set<string>();
  const normalized = normalizeWordKey(headword);
  if (!normalized) {
    return [];
  }
  tokenSet.add(normalized);

  for (const wsPart of normalized.split(/\s+/)) {
    const trimmed = wsPart.trim();
    if (trimmed.length > 0) {
      tokenSet.add(trimmed);
    }
    for (const subPart of trimmed.split(/[/_.,:;()-]+/)) {
      const sub = subPart.trim();
      if (sub.length > 0) {
        tokenSet.add(sub);
      }
    }
  }

  for (const tag of tags) {
    const cleanTag = tag.trim().toLowerCase();
    if (cleanTag.length >= 2) {
      tokenSet.add(cleanTag);
    }
  }

  return Array.from(tokenSet);
}
