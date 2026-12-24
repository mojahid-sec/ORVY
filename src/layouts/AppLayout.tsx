import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  BookOpen,
  CalendarCheck2,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Cpu,
  Gamepad2,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Moon,
  NotebookPen,
  PenLine,
  RotateCcw,
  Search,
  Settings,
  SpellCheck,
  Star,
  Sun,
  TrendingUp,
  Waypoints,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BRAND_IDENTITY, FOUNDER_PROFILE } from '@/src/app/brand.ts';
import { BrandMark } from '@/src/components/index.ts';
import { DAILY_COURSE_METADATA } from '@/src/data/daily-course/index.ts';
import { useTheme } from '@/src/hooks/index.ts';
import type { LearningModule } from '@/src/types/index.ts';

interface SidebarNavItem {
  id: LearningModule;
  to: string;
  label: string;
  icon: LucideIcon;
  keywords?: string;
}

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  to: string;
  category: 'Lesson' | 'Module';
}

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'orvy_sidebar_collapsed';

const PRIMARY_NAV_ITEMS: readonly SidebarNavItem[] = [
  {
    id: 'dashboard',
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    keywords: 'home overview progress',
  },
  {
    id: 'daily-course',
    to: '/daily-course',
    label: 'Daily English Course',
    icon: CalendarCheck2,
    keywords: '90 day course stages lessons',
  },
] as const;

const BONUS_PRACTICE_ITEMS: readonly SidebarNavItem[] = [
  {
    id: 'vocabulary',
    to: '/vocabulary',
    label: 'Vocabulary',
    icon: BookOpen,
    keywords: 'words oxford meanings search',
  },
  {
    id: 'grammar',
    to: '/grammar',
    label: 'Grammar',
    icon: PenLine,
    keywords: 'tenses rules exercises',
  },
  {
    id: 'sentence-building',
    to: '/sentence-building',
    label: 'Sentence Building',
    icon: Waypoints,
    keywords: 'builder sentences bangla english',
  },
  {
    id: 'technical-english',
    to: '/technical-english',
    label: 'Technical English',
    icon: Cpu,
    keywords: 'programming coding computer it',
  },
  {
    id: 'spelling',
    to: '/spelling',
    label: 'Spelling',
    icon: SpellCheck,
    keywords: 'dictation spelling practice',
  },
  {
    id: 'sentence',
    to: '/sentence',
    label: 'Sentence',
    icon: MessageSquareText,
    keywords: 'daily sentences bangla english checklist',
  },
] as const;

const PRACTICE_TOOLS_ITEMS: readonly SidebarNavItem[] = [
  {
    id: 'games',
    to: '/games',
    label: 'Game Center',
    icon: Gamepad2,
    keywords: 'bonus games quiz recall',
  },
  {
    id: 'notebook',
    to: '/notebook',
    label: 'My Notebook',
    icon: NotebookPen,
    keywords: 'notes saved words bookmarks',
  },
  {
    id: 'revision',
    to: '/revision',
    label: 'Smart Revision',
    icon: RotateCcw,
    keywords: 'review flashcard repetition',
  },
  {
    id: 'progress',
    to: '/progress',
    label: 'Progress',
    icon: TrendingUp,
    keywords: 'analytics mastery stats',
  },
  {
    id: 'settings',
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    keywords: 'theme preferences data',
  },
] as const;

const ALL_NAV_ITEMS: readonly SidebarNavItem[] = [
  ...PRIMARY_NAV_ITEMS,
  ...BONUS_PRACTICE_ITEMS,
  ...PRACTICE_TOOLS_ITEMS,
];

function readInitialSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readInitialSidebarCollapsed);
  const [bonusGroupExpanded, setBonusGroupExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchFocused(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return [];
    }

    const moduleMatches: SearchResultItem[] = ALL_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmed) ||
        (item.keywords?.toLowerCase().includes(trimmed) ?? false)
    )
      .slice(0, 4)
      .map((item) => ({
        id: `mod-${item.id}`,
        title: item.label,
        subtitle: 'Open learning module',
        to: item.to,
        category: 'Module',
      }));

    const lessonMatches: SearchResultItem[] = DAILY_COURSE_METADATA.filter(
      (lesson) =>
        lesson.titleEn.toLowerCase().includes(trimmed) ||
        lesson.titleBn.toLowerCase().includes(trimmed) ||
        `day ${lesson.dayNumber}`.includes(trimmed)
    )
      .slice(0, 5)
      .map((lesson) => ({
        id: `day-${lesson.dayNumber}`,
        title: `Day ${lesson.dayNumber}: ${lesson.titleEn}`,
        subtitle: lesson.titleBn,
        to: '/daily-course',
        category: 'Lesson',
      }));

    return [...moduleMatches, ...lessonMatches].slice(0, 7);
  }, [searchQuery]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }
    if (searchResults.length > 0) {
      navigate(searchResults[0]!.to);
      setSearchFocused(false);
      return;
    }
    navigate('/vocabulary');
    setSearchFocused(false);
  };

  const handleToggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write failures in restricted contexts.
      }
      return next;
    });
  };

  const isDashboardActive = location.pathname === '/' || location.pathname === '/dashboard';
  const isBonusRouteActive = BONUS_PRACTICE_ITEMS.some((item) => item.to === location.pathname);

  const renderNavLink = (item: SidebarNavItem, isCollapsed: boolean) => {
    const Icon = item.icon;
    const forceDashboardActive = item.id === 'dashboard' && isDashboardActive;

    return (
      <li key={item.id}>
        <NavLink
          to={item.to}
          title={isCollapsed ? item.label : undefined}
          aria-label={isCollapsed ? item.label : undefined}
          className={({ isActive }) => {
            const active = isActive || forceDashboardActive;
            const spacing = isCollapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3.5 py-2.5';
            return `flex items-center rounded-xl text-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${spacing} ${
              active
                ? 'bg-emerald-700 font-semibold text-white dark:bg-emerald-600 dark:text-white'
                : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
            }`;
          }}
        >
          <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
        </NavLink>
      </li>
    );
  };

  const renderSidebarContent = (isDesktopRail: boolean) => {
    const isCollapsed = isDesktopRail && sidebarCollapsed;

    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#111821]">
        {/* Brand Header */}
        <div
          className={`relative flex shrink-0 items-center justify-center border-b border-slate-200 dark:border-slate-800 ${
            isCollapsed ? 'h-16 px-2' : 'px-4 py-5'
          }`}
        >
          <Link
            to="/"
            title={isCollapsed ? BRAND_IDENTITY.name : undefined}
            aria-label={isCollapsed ? `${BRAND_IDENTITY.name} home` : undefined}
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <BrandMark
              variant={isCollapsed ? 'square' : isDark ? 'dark' : 'full'}
              layout={isCollapsed ? 'horizontal' : 'stacked'}
              showTagline={!isCollapsed}
              size="sm"
            />
          </Link>

          {!isDesktopRail ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Sidebar navigation"
          className={`flex-1 overflow-y-auto py-4 ${
            isCollapsed ? 'space-y-3 px-2' : 'space-y-4 px-3.5'
          }`}
        >
          <ul className="space-y-1">
            {PRIMARY_NAV_ITEMS.map((item) => renderNavLink(item, isCollapsed))}
          </ul>

          {/* Bonus Practice Collapsible Group */}
          <div className="space-y-1">
            {!isCollapsed ? (
              <button
                type="button"
                onClick={() => setBonusGroupExpanded((prev) => !prev)}
                aria-expanded={bonusGroupExpanded}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  isBonusRouteActive && !bonusGroupExpanded
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Star className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>Bonus Practice</span>
                </span>
                {bonusGroupExpanded ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
              </button>
            ) : (
              <div className="border-t border-slate-200 pt-2 dark:border-slate-800" />
            )}

            {isCollapsed || bonusGroupExpanded ? (
              <ul className={isCollapsed ? 'space-y-1' : 'space-y-0.5 pl-2'}>
                {BONUS_PRACTICE_ITEMS.map((item) => renderNavLink(item, isCollapsed))}
              </ul>
            ) : null}
          </div>

          {/* Study Tools & Settings */}
          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <ul className="space-y-1">
              {PRACTICE_TOOLS_ITEMS.map((item) => renderNavLink(item, isCollapsed))}
            </ul>
          </div>
        </nav>

        {/* Bottom Collapse Toggle */}
        <div className="shrink-0 border-t border-slate-200 p-3 dark:border-slate-800">
          {isDesktopRail ? (
            <button
              type="button"
              onClick={handleToggleSidebarCollapsed}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isCollapsed}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 ${
                isCollapsed ? 'px-0 py-2.5' : 'px-3.5 py-2.5'
              }`}
            >
              {isCollapsed ? (
                <ChevronsRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <>
                  <ChevronsLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
            >
              <span>{isDark ? 'Dark Theme' : 'Light Theme'}</span>
              {isDark ? (
                <Moon className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-slate-900 dark:text-slate-100">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:flex-col lg:border-r lg:border-slate-200 lg:transition-[width] lg:duration-200 dark:lg:border-slate-800 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 dark:border-slate-800">
            {renderSidebarContent(false)}
          </div>
        </div>
      ) : null}

      {/* Main Content Shell */}
      <div
        className={`flex min-h-screen flex-col transition-[padding-left] duration-200 ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        {/* Top Bar matching Global ORVY Light/Dark Surface Tokens */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-[#111821]/95">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Left: Mobile Menu + Functional Search Bar */}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div ref={searchContainerRef} className="relative w-full max-w-md">
                <form onSubmit={handleSearchSubmit}>
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    placeholder="Search lessons, words..."
                    aria-label="Search lessons and modules"
                    className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                  />
                </form>

                {searchFocused && searchResults.length > 0 ? (
                  <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-[#111821]">
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {searchResults.map((result) => (
                        <li key={result.id}>
                          <button
                            type="button"
                            onClick={() => {
                              navigate(result.to);
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                {result.title}
                              </p>
                              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {result.subtitle}
                              </p>
                            </div>
                            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                              {result.category}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Right: Light/Dark Pill Toggle + Small Top Profile Area */}
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2">
                <Sun
                  className={`hidden h-4 w-4 sm:block ${
                    isDark ? 'text-slate-500' : 'text-amber-600'
                  }`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  role="switch"
                  aria-checked={isDark}
                  onClick={toggleTheme}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full bg-emerald-700 p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-emerald-600 dark:focus-visible:ring-offset-[#111821]"
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-emerald-700 shadow-xs transition-transform duration-200 dark:text-emerald-700 ${
                      isDark ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  >
                    {isDark ? (
                      <Moon className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Sun className="h-3 w-3" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>

              <span
                className="hidden h-7 w-px bg-slate-200 dark:bg-slate-800 sm:block"
                aria-hidden="true"
              />

              {/* Top Founder Credit (without duplicate circular photo) */}
              <div
                aria-label={`Founder: ${FOUNDER_PROFILE.name}`}
                className="flex items-center"
              >
                <div className="min-w-0 leading-tight text-right">
                  <p className="max-w-[140px] truncate font-display text-[11px] font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:max-w-[200px] sm:text-xs">
                    {FOUNDER_PROFILE.name}
                  </p>
                  <p className="hidden text-[10px] font-medium text-slate-500 dark:text-slate-400 sm:block">
                    Founder &amp; Creator
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 dark:text-slate-400 sm:px-6 lg:px-8">
            <span>
              {BRAND_IDENTITY.name} — {BRAND_IDENTITY.welcomeTagline}
            </span>
            <span>{FOUNDER_PROFILE.credit}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
