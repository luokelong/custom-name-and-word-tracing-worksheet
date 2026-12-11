import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Lock, Plus, X } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  THEME_OPTIONS,
  TracingWorksheetCanvas,
} from './components/TracingWorksheetCanvas';
import type {
  HostContext,
  HostTier,
  LetterCaseMode,
  LineHeightPt,
  PaperSize,
  ThemeId,
  ToastNotice,
  TracingStyle,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  PAPER_CONFIGS,
  exportSvgStream,
  formatBytes,
  isStandaloneWindow,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';
import {
  DEFAULT_FALLBACK_WORD,
  LETTER_CASE_OPTIONS,
  LINE_HEIGHT_OPTIONS,
  TRACING_STYLE_OPTIONS,
  applyLetterCase,
} from './utils/tracingLayout';

interface TracingFormState extends Record<string, unknown> {
  words: string[];
  letterCase: LetterCaseMode;
  lineHeight: LineHeightPt;
  tracingStyle: TracingStyle;
  showStartingDots: boolean;
  showNameDateHeader: boolean;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const FORM_STORAGE_KEY = buildStorageKey('name-word-tracing', 1);
const MAX_WORD_LENGTH = 24;
const MAX_WORD_SLOTS = 3;
const SHEET_PAGE_COUNT = 1;

const DEFAULT_FORM_STATE: TracingFormState = {
  words: [DEFAULT_FALLBACK_WORD],
  letterCase: 'as-typed',
  lineHeight: 48,
  tracingStyle: 'dashed',
  showStartingDots: true,
  showNameDateHeader: true,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_LETTER_CASES = new Set<LetterCaseMode>(
  LETTER_CASE_OPTIONS.map((option) => option.id)
);
const VALID_LINE_HEIGHTS = new Set<LineHeightPt>([64, 48, 36]);
const VALID_TRACING_STYLES = new Set<TracingStyle>(
  TRACING_STYLE_OPTIONS.map((option) => option.id)
);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: TracingFormState
): TracingFormState {
  let words = defaults.words;
  if (Array.isArray(raw.words)) {
    const cleaned = raw.words
      .slice(0, MAX_WORD_SLOTS)
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.slice(0, MAX_WORD_LENGTH));
    if (cleaned.length > 0) {
      words = cleaned;
    }
  }

  const letterCase: LetterCaseMode =
    typeof raw.letterCase === 'string' &&
    VALID_LETTER_CASES.has(raw.letterCase as LetterCaseMode)
      ? (raw.letterCase as LetterCaseMode)
      : defaults.letterCase;

  const lineHeight: LineHeightPt =
    typeof raw.lineHeight === 'number' &&
    VALID_LINE_HEIGHTS.has(raw.lineHeight as LineHeightPt)
      ? (raw.lineHeight as LineHeightPt)
      : defaults.lineHeight;

  const tracingStyle: TracingStyle =
    typeof raw.tracingStyle === 'string' &&
    VALID_TRACING_STYLES.has(raw.tracingStyle as TracingStyle)
      ? (raw.tracingStyle as TracingStyle)
      : defaults.tracingStyle;

  const showStartingDots =
    typeof raw.showStartingDots === 'boolean'
      ? raw.showStartingDots
      : defaults.showStartingDots;

  const showNameDateHeader =
    typeof raw.showNameDateHeader === 'boolean'
      ? raw.showNameDateHeader
      : defaults.showNameDateHeader;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    words,
    letterCase,
    lineHeight,
    tracingStyle,
    showStartingDots,
    showNameDateHeader,
    paperSize,
    themeId,
  };
}

function toSafeFilename(words: string[], letterCase: LetterCaseMode): string {
  const active = words
    .map((word) => applyLetterCase(word, letterCase))
    .filter((word) => word.length > 0);
  const rawBase = active.length > 0 ? active.join('-') : DEFAULT_FALLBACK_WORD;
  const slug = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return `${slug || 'name'}-tracing-worksheet.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    words,
    letterCase,
    lineHeight,
    tracingStyle,
    showStartingDots,
    showNameDateHeader,
    paperSize,
    themeId,
  } = formState;

  const updateFormField = useCallback(
    <K extends keyof TracingFormState>(field: K, value: TracingFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const handleWordChange = useCallback(
    (index: number, nextValue: string) => {
      const clipped = nextValue.slice(0, MAX_WORD_LENGTH);
      setFormState((prev) => {
        const updated = [...prev.words];
        updated[index] = clipped;
        return { ...prev, words: updated };
      });
    },
    [setFormState]
  );

  const handleAddWord = useCallback(() => {
    setFormState((prev) => {
      if (prev.words.length >= MAX_WORD_SLOTS) return prev;
      return { ...prev, words: [...prev.words, ''] };
    });
  }, [setFormState]);

  const handleRemoveWord = useCallback(
    (index: number) => {
      setFormState((prev) => {
        if (prev.words.length <= 1) return prev;
        const updated = prev.words.filter((_, idx) => idx !== index);
        return { ...prev, words: updated };
      });
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = SHEET_PAGE_COUNT;
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Worksheet reset',
      detail: 'Restored default sample name, Kindergarten 48 pt lines, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    const activeRefs = svgRefs.current.slice(0, SHEET_PAGE_COUNT);
    const result = exportSvgStream(activeRefs, {
      pageSize: paper.id,
      widthPt: paper.widthPt,
      heightPt: paper.heightPt,
      filename: toSafeFilename(words, letterCase),
      isProTheme: activeTheme.isPro,
    });

    if (result.pageCount === 0) {
      showToast({
        tone: 'error',
        title: 'No printable vector sheets found',
        detail: 'Unable to serialize SVG stream from the preview stage.',
      });
      return;
    }

    const sizeLabel = formatBytes(result.totalBytes);
    const proFlag = activeTheme.isPro ? 'Pro theme' : 'Free theme';

    if (result.mode === 'standalone') {
      showToast({
        tone: 'success',
        title: 'Vector SVG stream generated',
        detail: `${result.pageCount} page · ${paper.shortLabel} · ${proFlag} · ${sizeLabel}`,
      });
    } else if (result.mode === 'iframe') {
      showToast({
        tone: 'info',
        title: 'Sent to PrintReady host',
        detail: `${result.pageCount} page · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else if (result.mode === 'android') {
      showToast({
        tone: 'info',
        title: 'Sent to Android print bridge',
        detail: `${result.pageCount} page · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else {
      showToast({
        tone: 'info',
        title: 'Sent to iOS print bridge',
        detail: `${result.pageCount} page · ${paper.shortLabel} · ${sizeLabel}`,
      });
    }
  };

  const wordPlaceholders = ['e.g. Emma', 'e.g. Liam', 'e.g. Noah'];

  const headerActions = (
    <>
      {showDevTierToggle ? (
        <div
          role="group"
          aria-label="Simulate host tier"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['free', 'pro'] as const).map((tierValue) => {
            const active = effectiveTier === tierValue;
            return (
              <button
                key={tierValue}
                type="button"
                aria-pressed={active}
                onClick={() => setDevTierOverride(tierValue)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  active
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tierValue}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Paper Size Selector placed immediately left of Download Vector PDF */}
      <div
        role="group"
        aria-label="Paper size"
        className="inline-flex items-center gap-0.5 p-1 bg-slate-300/70 sm:bg-slate-200/70 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
      >
        {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
          const cfg = PAPER_CONFIGS[sizeKey];
          const isSelected = paperSize === sizeKey;
          return (
            <button
              key={sizeKey}
              type="button"
              aria-pressed={isSelected}
              onClick={() => updateFormField('paperSize', sizeKey)}
              className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cfg.shortLabel}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleExport}
        className="flex-1 sm:flex-initial min-w-0 min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        {showProLock ? (
          <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
        ) : (
          <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
        )}
        <span className="truncate">Download Vector PDF</span>
      </button>
    </>
  );

  const controls = (
    <>
      {/* 1. Text to Trace & Letter Case */}
      <section aria-labelledby="section-words" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-words" className="text-xs font-semibold text-slate-900">
            1. Text to Trace
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-2.5">
          {words.map((word, index) => (
            <div key={index} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`trace-word-${index}`}
                  className="text-xs font-medium text-slate-700"
                >
                  {index === 0 ? "Child's Name or Word 1" : `Custom Word ${index + 1}`}
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {word.length}/{MAX_WORD_LENGTH}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id={`trace-word-${index}`}
                  type="text"
                  value={word}
                  maxLength={MAX_WORD_LENGTH}
                  onChange={(e) => handleWordChange(index, e.target.value)}
                  placeholder={wordPlaceholders[index] ?? 'Enter word'}
                  className="flex-1 min-w-0 min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
                />
                {index > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveWord(index)}
                    aria-label={`Remove custom word ${index + 1}`}
                    className="w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-400 hover:text-slate-900 hover:border-slate-300 hover:bg-slate-50 transition-colors inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          ))}

          {words.length < MAX_WORD_SLOTS ? (
            <button
              type="button"
              onClick={handleAddWord}
              className="w-full min-h-[38px] px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 text-xs font-medium text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Add Custom Word ({words.length}/{MAX_WORD_SLOTS})</span>
            </button>
          ) : null}

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Each word repeats across consecutive rows, leaving the last 2 rows blank for
            independent writing.
          </p>
        </div>

        {/* Letter Case Quick Selector */}
        <div className="space-y-1.5 pt-0.5">
          <span className="text-xs font-medium text-slate-700 block">Letter Case</span>
          <div
            role="group"
            aria-label="Letter case"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
          >
            {LETTER_CASE_OPTIONS.map((option) => {
              const isSelected = letterCase === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('letterCase', option.id)}
                  className={`min-w-0 min-h-[32px] px-1 sm:px-2 py-1 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Handwriting Format */}
      <section aria-labelledby="section-format" className="space-y-4">
        <h2 id="section-format" className="text-xs font-semibold text-slate-900">
          2. Handwriting Format
        </h2>

        {/* Line Height */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Line Height</span>
          <div
            role="radiogroup"
            aria-label="Line height"
            className="grid grid-cols-3 gap-1.5 sm:gap-2"
          >
            {LINE_HEIGHT_OPTIONS.map((option) => {
              const isSelected = lineHeight === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('lineHeight', option.value)}
                  className={`min-w-0 px-1.5 sm:px-2.5 py-2.5 rounded-xl border-2 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50/90 text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <span className="block text-[11px] sm:text-xs font-semibold leading-tight whitespace-nowrap truncate">
                    {option.label}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-slate-500 font-tabular whitespace-nowrap">
                    {option.ptLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tracing Style */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Tracing Style</span>
          <div role="radiogroup" aria-label="Tracing style" className="space-y-2">
            {TRACING_STYLE_OPTIONS.map((option) => {
              const isSelected = tracingStyle === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('tracingStyle', option.id)}
                  className={`w-full px-3 py-2.5 rounded-xl border-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <span className="block text-xs font-semibold text-slate-900 leading-tight">
                    {option.label}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Worksheet Toggles */}
        <div className="space-y-2 pt-0.5">
          <span className="text-xs font-medium text-slate-700 block">
            Worksheet Guides
          </span>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <span
                  id="toggle-starting-dots-label"
                  className="block text-xs font-medium text-slate-900 leading-tight"
                >
                  Show Starting Dots
                </span>
                <span className="block mt-0.5 text-[11px] text-slate-500 leading-snug">
                  Mark the start of each repeated word
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showStartingDots}
                aria-labelledby="toggle-starting-dots-label"
                onClick={() => updateFormField('showStartingDots', !showStartingDots)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                  showStartingDots ? 'bg-slate-900' : 'bg-slate-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    showStartingDots ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <span
                  id="toggle-name-date-label"
                  className="block text-xs font-medium text-slate-900 leading-tight"
                >
                  Show Name &amp; Date Header
                </span>
                <span className="block mt-0.5 text-[11px] text-slate-500 leading-snug">
                  Display student name and date lines at top
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showNameDateHeader}
                aria-labelledby="toggle-name-date-label"
                onClick={() =>
                  updateFormField('showNameDateHeader', !showNameDateHeader)
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                  showNameDateHeader ? 'bg-slate-900' : 'bg-slate-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    showNameDateHeader ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) bright white paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; so Preschool
          (64 pt), Kindergarten (48 pt), and Grade 1 (36 pt) line heights stay true to scale.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Make It Reusable
          </strong>
          Slip your printed worksheet into a clear dry-erase pocket or laminate it so children
          can practice daily with fine-tip dry-erase markers.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Crisp Vector Strokes
          </strong>
          Every dashed midline, tracing letter, and theme illustration exports as pure vector
          artwork inside 36 pt safe margins with zero pixelation.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Custom Name & Word Tracing Worksheet"
      toolSubtitle="Printable vector handwriting practice sheets"
      paper={paper}
      pageCount={SHEET_PAGE_COUNT}
      controls={controls}
      headerActions={headerActions}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <TracingWorksheetCanvas
          words={words}
          letterCase={letterCase}
          lineHeight={lineHeight}
          tracingStyle={tracingStyle}
          showStartingDots={showStartingDots}
          showNameDateHeader={showNameDateHeader}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
