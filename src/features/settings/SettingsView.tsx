import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Database,
  Globe,
  LayoutGrid,
  Palette,
  Volume2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AccessibilitySection } from './components/AccessibilitySection.tsx';
import { AppearanceSection } from './components/AppearanceSection.tsx';
import { DangerZoneSection } from './components/DangerZoneSection.tsx';
import { DataBackupSection } from './components/DataBackupSection.tsx';
import { GeneralPreferencesSection } from './components/GeneralPreferencesSection.tsx';
import { LearningPreferencesSection } from './components/LearningPreferencesSection.tsx';
import { ResetOrvyConfirmModal } from './components/ResetOrvyConfirmModal.tsx';
import { VoiceSelectionSection } from './components/VoiceSelectionSection.tsx';
import {
  type SettingsCategoryId,
  useSettingsCenter,
} from './hooks/useSettingsCenter.ts';

export function SettingsView() {
  const {
    activeCategory,
    setActiveCategory,
    uiLanguage,
    isBn,
    setUiLanguage,
    globalLanguage,
    handleGlobalLanguageChange,
    appSettings,
    storageOverview,
    themePreference,
    resolvedTheme,
    handleThemeChange,
    handleOfflineModeChange,
    spellingDefaults,
    handleUpdateLearningSettings,
    handleUpdateSpellingDefaults,
    generalFeedback,
    learningFeedback,
    accessibility,
    handleReducedMotionChange,
    handleReadableScaleChange,
    handleExportBackup,
    handleInspectBackupFile,
    handleApplyBackupImport,
    isResetModalOpen,
    isResetting,
    resetError,
    resetSuccess,
    openResetModal,
    closeResetModal,
    confirmFullReset,
    dismissResetSuccess,
  } = useSettingsCenter();

  const categories: Array<{
    id: SettingsCategoryId;
    labelEn: string;
    labelBn: string;
    icon: typeof LayoutGrid;
  }> = [
    { id: 'all', labelEn: 'All Sections', labelBn: 'সব বিভাগ', icon: LayoutGrid },
    { id: 'general', labelEn: 'General', labelBn: 'সাধারণ', icon: Globe },
    { id: 'appearance', labelEn: 'Appearance', labelBn: 'অ্যাপিয়ারেন্স', icon: Palette },
    {
      id: 'voice',
      labelEn: 'Voice & Pronunciation',
      labelBn: 'ভয়েস ও উচ্চারণ',
      icon: Volume2,
    },
    { id: 'learning', labelEn: 'Learning', labelBn: 'শেখার পছন্দ', icon: BookOpen },
    { id: 'data', labelEn: 'Data & Backup', labelBn: 'ডেটা ও ব্যাকআপ', icon: Database },
    { id: 'accessibility', labelEn: 'Accessibility', labelBn: 'অ্যাক্সেসিবিলিটি', icon: Accessibility },
  ];

  const scrollToDangerZone = () => {
    const target = document.getElementById('settings-danger-zone-heading');
    if (target) {
      target.scrollIntoView({
        behavior: accessibility.reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  };

  const showGeneral = activeCategory === 'all' || activeCategory === 'general';
  const showAppearance = activeCategory === 'all' || activeCategory === 'appearance';
  const showVoice = activeCategory === 'all' || activeCategory === 'voice';
  const showLearning = activeCategory === 'all' || activeCategory === 'learning';
  const showAccessibility = activeCategory === 'all' || activeCategory === 'accessibility';
  const showData = activeCategory === 'all' || activeCategory === 'data';

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821] lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isBn ? 'অরভি সেটিংস সেন্টার' : 'ORVY Settings Center'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'সেটিংস ও পছন্দসমূহ' : 'Settings'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'থিম, ইংরেজি উচ্চারণ স্টুডিও, শেখার লক্ষ্য, ব্যাকআপ ও অ্যাক্সেসিবিলিটি পরিচালনা করুন।'
              : 'Manage appearance, Voice Studio pronunciation, learning goals, local backups, and accessibility.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
          <div
            role="group"
            aria-label="Settings interface language"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
          >
            <button
              type="button"
              onClick={() => setUiLanguage('en')}
              aria-pressed={uiLanguage === 'en'}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                uiLanguage === 'en'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setUiLanguage('bn')}
              aria-pressed={uiLanguage === 'bn'}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                uiLanguage === 'bn'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              বাংলা
            </button>
          </div>

          <Link
            to="/vocabulary"
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <span>{isBn ? 'শব্দকোষে পরীক্ষা করুন' : 'Test in Vocabulary'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Main Settings Layout */}
      <div className="grid gap-6 lg:grid-cols-[224px_1fr] lg:items-start">
        {/* Category Navigation */}
        <aside className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#111821] lg:sticky lg:top-20">
          <nav
            aria-label={isBn ? 'সেটিংস বিভাগ' : 'Settings categories'}
            className="flex flex-wrap gap-1 lg:flex-col"
          >
            {categories.map((cat) => {
              const Icon = cat.icon;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{isBn ? cat.labelBn : cat.labelEn}</span>
                </button>
              );
            })}

            <div className="my-1 hidden border-t border-slate-100 lg:block dark:border-slate-800" />

            <button
              type="button"
              onClick={scrollToDangerZone}
              className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {isBn ? 'Reset ORVY' : 'Danger Zone'}
              </span>
            </button>
          </nav>
        </aside>

        {/* Active Settings Workspace */}
        <div className="min-w-0 space-y-6">
          {(showGeneral || showAppearance) && (
            <div className={`grid gap-6 ${showGeneral && showAppearance ? 'xl:grid-cols-2' : ''}`}>
              {showGeneral && (
                <GeneralPreferencesSection
                  globalLanguage={globalLanguage}
                  onGlobalLanguageChange={handleGlobalLanguageChange}
                  offlineModeEnabled={appSettings.offlineModeEnabled}
                  onOfflineModeChange={(enabled) => void handleOfflineModeChange(enabled)}
                  savedFeedback={generalFeedback}
                  isBn={isBn}
                />
              )}
              {showAppearance && (
                <AppearanceSection
                  themePreference={themePreference}
                  resolvedTheme={resolvedTheme}
                  onThemeChange={handleThemeChange}
                  isBn={isBn}
                />
              )}
            </div>
          )}

          {showVoice && <VoiceSelectionSection />}

          {(showLearning || showAccessibility) && (
            <div
              className={`grid gap-6 ${
                showLearning && showAccessibility ? 'xl:grid-cols-2' : ''
              }`}
            >
              {showLearning && (
                <LearningPreferencesSection
                  settings={appSettings}
                  spellingDefaults={spellingDefaults}
                  onUpdateAppSettings={(patch) => void handleUpdateLearningSettings(patch)}
                  onUpdateSpellingDefaults={handleUpdateSpellingDefaults}
                  savedFeedback={learningFeedback}
                  isBn={isBn}
                />
              )}
              {showAccessibility && (
                <AccessibilitySection
                  reducedMotion={accessibility.reducedMotion}
                  onReducedMotionChange={handleReducedMotionChange}
                  readableScale={accessibility.readableScale}
                  onReadableScaleChange={handleReadableScaleChange}
                  isBn={isBn}
                />
              )}
            </div>
          )}

          {showData && (
            <DataBackupSection
              storageOverview={storageOverview}
              onExportBackup={handleExportBackup}
              onInspectBackupFile={handleInspectBackupFile}
              onApplyBackupImport={handleApplyBackupImport}
              isBn={isBn}
            />
          )}

          <DangerZoneSection
            onRequestReset={openResetModal}
            resetSuccess={resetSuccess}
            onDismissSuccess={dismissResetSuccess}
            isResetting={isResetting}
            isBn={isBn}
          />
        </div>
      </div>

      <ResetOrvyConfirmModal
        isOpen={isResetModalOpen}
        storageOverview={storageOverview}
        isResetting={isResetting}
        errorMessage={resetError}
        onExportBackupFirst={handleExportBackup}
        onConfirmReset={confirmFullReset}
        onCancel={closeResetModal}
        isBn={isBn}
      />
    </div>
  );
}
