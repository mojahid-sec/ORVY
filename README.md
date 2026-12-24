# ORVY — English Learning Platform

**Tagline:** Learn • Practice • Grow

## Project Overview

ORVY is a modular, offline-first English learning platform built with React, TypeScript, Vite, and Dexie.js (IndexedDB). Part 1 establishes the application foundation: brand identity configuration, normalized local database schema, strict TypeScript domain models, lazy dataset manifests, chunked JSON import/export pipelines, and scalable routing designed to evolve from a personal study workspace into a large public platform.

## Brand Identity

- **Official Brand Name**: ORVY
- **Official Tagline**: Learn • Practice • Grow
- **Brand Personality**: Premium, Minimal, Modern, Professional, Educational, Calm and friendly
- **Logo Concept**:
  - An open book representing learning
  - A graduation cap representing education
  - A leaf representing growth and development
  - A clean, recognizable `ORVY` wordmark
- **Brand Asset Directory**: `public/assets/brand/`
  - Full logo (`orvy-logo-full.png` / `.svg`)
  - Dark-background logo (`orvy-logo-dark.png` / `.svg`)
  - Square app icon (`orvy-icon-square.png` / `.svg`)
  - Typed variant metadata is defined in `src/app/brand.ts` for Part 2 UI integration.

## Technology Stack

- **Frontend UI**: React 19, HTML5, CSS3, Tailwind CSS
- **Language**: TypeScript (strict mode)
- **Build Tool & Dev Server**: Vite
- **Routing**: React Router (`react-router-dom`)
- **Local Database**: IndexedDB managed via Dexie.js (`dexie`)
- **Datasets**: Chunked JSON content manifests (separated from personal user data)
- **Preferences**: Browser `localStorage` for lightweight synchronous UI settings
- **Offline Architecture**: PWA-ready web app manifest (`public/manifest.webmanifest`)

## Folder Structure

```text
public/
  assets/
    brand/             # Official ORVY logo variants (full, dark, square)
    fonts/             # Local web font assets
    images/            # Static image assets
  icons/               # App and PWA icon assets
  manifest.webmanifest # PWA manifest foundation

src/
  app/                 # App entry (App.tsx), routing (routes.tsx), brand config (brand.ts)
  components/          # Reusable UI primitives (BrandMark, ErrorBoundary, ModulePlaceholder)
  data/                # Lazy-loaded content dataset manifests (separate from user data)
    grammar/
    listening/
    reading/
    spelling/
    technical/
    vocabulary/
  database/            # Dexie configuration, normalized stores, and version migrations
  features/            # Independent feature modules (14 domain folders + registry)
    dashboard/
    games/
    grammar/
    listening/
    notebook/
    progress/
    reading/
    revision/
    sentence-building/
    settings/
    speaking/
    spelling/
    technical-english/
    vocabulary/
  hooks/               # Reusable React hooks (LocalStorage preferences, DB health)
  layouts/             # Page layout shells (AppLayout)
  pages/               # Route views (HomePage, NotFoundPage, ModulePlaceholderPage)
  services/            # Data access, paginated queries, chunked JSON import/export, preferences
  styles/              # Global CSS and design tokens
  types/               # Strict TypeScript interfaces for content, learning state, and datasets
  utils/               # Pure helpers (ID generation, text normalization, JSON validation)
```

## Installation Instructions

1. Ensure Node.js (v20+) and npm are installed.
2. Install dependencies:

```bash
npm install
```

## Development Commands

Start the development server on port `3000`:

```bash
npm run dev
```

Run strict TypeScript type-checking:

```bash
npm run lint
```

## Build Commands

Build the production bundle into `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Build the production bundle for GitHub Pages (`/ORVY/` base path):

```bash
npm run build:pages
```

## Deployment (GitHub Pages)

- **Repository**: `https://github.com/mojahid-sec/ORVY`
- **Production URL**: `https://mojahid-sec.github.io/ORVY/`
- **Workflow**: `.github/workflows/deploy.yml` (builds `dist/` with `VITE_BASE_PATH=/ORVY/`, verifies all route chunks and `dist/404.html`, uploads `./dist`, and deploys via `actions/deploy-pages@v4`).
- **GitHub Settings**: Under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions** (do not use **Deploy from a branch**).

## Database Architecture

ORVY uses **Dexie.js** over **IndexedDB** (`OrvyDB`, version `1`) with normalized tables that keep shared learning content separate from personal user data:

### Shared Content Tables
- `words`: Core headwords with unique `&normalizedHeadword` index to prevent duplicate vocabulary records, CEFR level, frequency rank, and `*categoryIds` / `*tags` multi-entry indexes.
- `meanings`: Multiple definitions per word (`wordId`, `[wordId+order]`, `partOfSpeech`, `register`, `synonyms`, `antonyms`).
- `examples`: Multiple contextual sentences per word or meaning (`wordId`, `meaningId`, `[wordId+order]`).
- `wordForms`: Inflections and derived forms (`wordId`, `normalizedForm`, `formType`, `[wordId+formType]`).
- `categories`: Hierarchical domain categories with unique `&slug`.

### Personal User Data Tables (Multi-User & Sync Ready)
- `favorites`: Saved items scoped by `userId` with unique `[userId+itemType+itemId]`.
- `userProgress`: Mastery levels, accuracy counts, and review schedules scoped by `userId`.
- `mistakes`: Logged errors per module/item for targeted practice.
- `notebook`: Personal study notes optionally linked to words or modules.
- `revision`: Spaced-repetition scheduling records (`intervalDays`, `easeFactor`, `dueAt`, `[userId+status+dueAt]`).
- `practiceHistory`: Session-level practice logs and accuracy summaries.
- `settings`: Per-user learning goals and preferences.

### Scalability & Migrations
- **Database Versioning**: Centralized in `src/database/migrations.ts` for forward-compatible schema upgrades.
- **Chunked JSON Import/Export**: `src/services/datasetImportExport.service.ts` validates and imports large vocabulary datasets in bounded transactions (`250` words per chunk) with deduplication on `normalizedHeadword`.
- **Paginated Queries**: `src/services/vocabulary.service.ts` uses Dexie `.offset()` and `.limit()` queries so large datasets are never loaded into memory simultaneously.
