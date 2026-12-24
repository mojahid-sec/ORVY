import { db, DEFAULT_PAGE_SIZE } from '@/src/database/index.ts';
import type {
  CefrLevel,
  PaginatedResult,
  PaginationParams,
  Word,
  WordAggregate,
} from '@/src/types/index.ts';
import { normalizeWordKey } from '@/src/utils/index.ts';

export interface WordQueryFilter extends PaginationParams {
  cefrLevel?: CefrLevel;
  categoryId?: string;
  prefix?: string;
}

export async function getWordAggregateById(wordId: string): Promise<WordAggregate | null> {
  const word = await db.words.get(wordId);
  if (!word) {
    return null;
  }

  const [meanings, examples, forms] = await Promise.all([
    db.meanings.where('wordId').equals(wordId).sortBy('order'),
    db.examples.where('wordId').equals(wordId).sortBy('order'),
    db.wordForms.where('wordId').equals(wordId).toArray(),
  ]);

  return { word, meanings, examples, forms };
}

export async function getWordAggregateByHeadword(
  headword: string
): Promise<WordAggregate | null> {
  const normalized = normalizeWordKey(headword);
  const word = await db.words.where('normalizedHeadword').equals(normalized).first();
  if (!word) {
    return null;
  }

  return getWordAggregateById(word.id);
}

export async function getPaginatedWords(
  filter: Partial<WordQueryFilter> = {}
): Promise<PaginatedResult<Word>> {
  const page = Math.max(1, filter.page ?? 1);
  const pageSize = Math.max(1, Math.min(200, filter.pageSize ?? DEFAULT_PAGE_SIZE));
  const offset = (page - 1) * pageSize;

  const normalizedPrefix = filter.prefix ? normalizeWordKey(filter.prefix) : undefined;

  const baseCollection = (() => {
    if (normalizedPrefix) {
      return db.words.where('normalizedHeadword').startsWith(normalizedPrefix);
    }
    if (filter.categoryId) {
      return db.words.where('categoryIds').equals(filter.categoryId);
    }
    if (filter.cefrLevel) {
      return db.words.where('cefrLevel').equals(filter.cefrLevel);
    }
    return db.words.orderBy('normalizedHeadword');
  })();

  const filteredCollection = baseCollection.filter((word) => {
    if (filter.cefrLevel && word.cefrLevel !== filter.cefrLevel) {
      return false;
    }
    if (filter.categoryId && !word.categoryIds.includes(filter.categoryId)) {
      return false;
    }
    return true;
  });

  const [total, items] = await Promise.all([
    filteredCollection.count(),
    filteredCollection.offset(offset).limit(pageSize).toArray(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    items,
    total,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}
