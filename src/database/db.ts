import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  Category,
  DailyActivityRecord,
  DailyCourseDayProgress,
  FavoriteRecord,
  LegacyDailyCourseProgressRecord,
  ListeningExercise,
  ListeningProgressRecord,
  Mistake,
  ModuleAccessRecord,
  NotebookEntry,
  PracticeHistoryRecord,
  ReadingPassage,
  ReadingProgressRecord,
  ReadingWritingEntry,
  RecentWordRecord,
  RevisionRecord,
  SentenceExercise,
  UserProgress,
  Word,
  WordExample,
  WordForm,
  WordMeaning,
} from '@/src/types/index.ts';
import { DATABASE_NAME, DATABASE_VERSION } from './config.ts';
import { registerDatabaseMigrations } from './migrations.ts';

export class OrvyDatabase extends Dexie {
  words!: Table<Word, string>;
  meanings!: Table<WordMeaning, string>;
  examples!: Table<WordExample, string>;
  wordForms!: Table<WordForm, string>;
  categories!: Table<Category, string>;
  favorites!: Table<FavoriteRecord, string>;
  userProgress!: Table<UserProgress, string>;
  mistakes!: Table<Mistake, string>;
  notebook!: Table<NotebookEntry, string>;
  revision!: Table<RevisionRecord, string>;
  practiceHistory!: Table<PracticeHistoryRecord, string>;
  settings!: Table<AppSettings, string>;
  dailyActivities!: Table<DailyActivityRecord, string>;
  moduleAccess!: Table<ModuleAccessRecord, string>;
  recentWords!: Table<RecentWordRecord, string>;
  readingPassages!: Table<ReadingPassage, string>;
  readingProgress!: Table<ReadingProgressRecord, string>;
  readingWritingEntries!: Table<ReadingWritingEntry, string>;
  listeningExercises!: Table<ListeningExercise, string>;
  listeningProgress!: Table<ListeningProgressRecord, string>;
  sentenceExercises!: Table<SentenceExercise, string>;
  dailyCourseProgress!: Table<DailyCourseDayProgress, string>;
  legacyDailyCourseProgress!: Table<LegacyDailyCourseProgressRecord, string>;

  constructor(name: string = DATABASE_NAME) {
    super(name);
    registerDatabaseMigrations(this);
  }
}

export const db = new OrvyDatabase();

export interface DatabaseHealthReport {
  isReady: boolean;
  databaseName: string;
  version: number;
  configuredVersion: number;
  tables: string[];
  errorMessage?: string;
}

export async function initializeDatabase(): Promise<DatabaseHealthReport> {
  try {
    await db.open();
    return {
      isReady: db.isOpen(),
      databaseName: db.name,
      version: db.verno,
      configuredVersion: DATABASE_VERSION,
      tables: db.tables.map((table) => table.name),
    };
  } catch (error) {
    return {
      isReady: false,
      databaseName: db.name,
      version: 0,
      configuredVersion: DATABASE_VERSION,
      tables: [],
      errorMessage: error instanceof Error ? error.message : 'Failed to open IndexedDB',
    };
  }
}
