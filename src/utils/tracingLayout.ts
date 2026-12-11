import type {
  LetterCaseMode,
  LineHeightPt,
  PaperConfig,
  ThemeId,
  TracingStyle,
} from '../types/print';

export interface LineHeightOption {
  value: LineHeightPt;
  label: string;
  grade: string;
  ptLabel: string;
  rowGap: number;
}

export const LINE_HEIGHT_OPTIONS: LineHeightOption[] = [
  {
    value: 64,
    label: 'Preschool',
    grade: 'Preschool',
    ptLabel: '64 pt',
    rowGap: 20,
  },
  {
    value: 48,
    label: 'Kindergarten',
    grade: 'Kindergarten',
    ptLabel: '48 pt',
    rowGap: 16,
  },
  {
    value: 36,
    label: 'Grade 1',
    grade: 'Grade 1',
    ptLabel: '36 pt',
    rowGap: 13,
  },
];

export const TRACING_STYLE_OPTIONS: {
  id: TracingStyle;
  label: string;
  description: string;
}[] = [
  {
    id: 'dashed',
    label: 'Dashed Outline',
    description: 'Hollow dashed stroke letters on every traced row',
  },
  {
    id: 'solid',
    label: 'Light Gray Solid',
    description: 'Soft solid gray letters for beginner pencil guidance',
  },
  {
    id: 'first-solid-rest-dashed',
    label: 'First Row Solid + Rest Dashed',
    description: 'Solid guide on each word’s first row, dashed below',
  },
];

export const LETTER_CASE_OPTIONS: {
  id: LetterCaseMode;
  label: string;
}[] = [
  { id: 'as-typed', label: 'As Typed' },
  { id: 'title', label: 'Title' },
  { id: 'upper', label: 'UPPER' },
  { id: 'lower', label: 'lower' },
];

export const DEFAULT_FALLBACK_WORD = 'Emma';

/**
 * Deterministic proportional advance widths for standard Helvetica glyphs (in em units).
 * Used so horizontal word auto-repeat stays 100% consistent across browsers and svg2pdf.js.
 */
const HELVETICA_WIDTH_EM: Record<string, number> = {
  ' ': 0.28,
  '!': 0.28,
  '"': 0.36,
  '#': 0.56,
  '$': 0.56,
  '%': 0.89,
  '&': 0.67,
  "'": 0.22,
  '(': 0.34,
  ')': 0.34,
  '*': 0.39,
  '+': 0.58,
  ',': 0.28,
  '-': 0.34,
  '.': 0.28,
  '/': 0.28,
  '0': 0.56,
  '1': 0.56,
  '2': 0.56,
  '3': 0.56,
  '4': 0.56,
  '5': 0.56,
  '6': 0.56,
  '7': 0.56,
  '8': 0.56,
  '9': 0.56,
  ':': 0.28,
  ';': 0.28,
  '?': 0.56,
  '@': 1.0,
  A: 0.68,
  B: 0.68,
  C: 0.73,
  D: 0.73,
  E: 0.68,
  F: 0.62,
  G: 0.78,
  H: 0.73,
  I: 0.29,
  J: 0.51,
  K: 0.68,
  L: 0.56,
  M: 0.85,
  N: 0.73,
  O: 0.78,
  P: 0.68,
  Q: 0.78,
  R: 0.73,
  S: 0.68,
  T: 0.62,
  U: 0.73,
  V: 0.68,
  W: 0.96,
  X: 0.68,
  Y: 0.68,
  Z: 0.62,
  a: 0.56,
  b: 0.56,
  c: 0.51,
  d: 0.56,
  e: 0.56,
  f: 0.3,
  g: 0.56,
  h: 0.56,
  i: 0.24,
  j: 0.24,
  k: 0.51,
  l: 0.24,
  m: 0.84,
  n: 0.56,
  o: 0.56,
  p: 0.56,
  q: 0.56,
  r: 0.34,
  s: 0.51,
  t: 0.29,
  u: 0.56,
  v: 0.51,
  w: 0.73,
  x: 0.51,
  y: 0.51,
  z: 0.51,
};

export function applyLetterCase(text: string, mode: LetterCaseMode): string {
  const cleaned = text.trim();
  if (!cleaned) return '';
  if (mode === 'upper') return cleaned.toUpperCase();
  if (mode === 'lower') return cleaned.toLowerCase();
  if (mode === 'title') {
    return cleaned.replace(/\S+/g, (segment) => {
      const first = segment.charAt(0).toUpperCase();
      const rest = segment.slice(1).toLowerCase();
      return `${first}${rest}`;
    });
  }
  return cleaned;
}

export function estimateTextWidthPt(
  text: string,
  fontSizePt: number,
  letterSpacingPt: number
): number {
  if (!text) return 0;
  let emSum = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    emSum += HELVETICA_WIDTH_EM[ch] ?? (ch >= 'A' && ch <= 'Z' ? 0.72 : 0.56);
  }
  const spacingTotal = Math.max(0, text.length - 1) * letterSpacingPt;
  return emSum * fontSizePt + spacingTotal;
}

export interface WordPlacement {
  x: number;
  dotCx: number;
  dotCy: number;
}

export interface ComputedTracingRow {
  rowIndex: number;
  topLineY: number;
  midLineY: number;
  baseLineY: number;
  word: string | null;
  renderMode: 'dashed' | 'solid' | 'blank';
  fontSizePt: number;
  letterSpacingPt: number;
  dotRadiusPt: number;
  placements: WordPlacement[];
}

export interface TracingSheetGeometry {
  safeLeft: number;
  safeRight: number;
  usableWidth: number;
  headerTopY: number;
  headerHeight: number;
  nameDateBaselineY: number | null;
  rowsStartY: number;
  safeBottomY: number;
  totalRows: number;
  tracedRowCount: number;
  blankRowCount: number;
  rows: ComputedTracingRow[];
}

function isTallInitialChar(ch: string): boolean {
  if (!ch) return true;
  if (ch >= 'A' && ch <= 'Z') return true;
  if (ch >= '0' && ch <= '9') return true;
  return 'bdfhklt'.includes(ch);
}

export function computeTracingSheetGeometry(params: {
  paper: PaperConfig;
  themeId: ThemeId;
  words: string[];
  letterCase: LetterCaseMode;
  lineHeight: LineHeightPt;
  tracingStyle: TracingStyle;
  showStartingDots: boolean;
  showNameDateHeader: boolean;
}): TracingSheetGeometry {
  const {
    paper,
    themeId,
    words,
    letterCase,
    lineHeight,
    tracingStyle,
    showStartingDots,
    showNameDateHeader,
  } = params;

  const safeLeft = paper.marginPt; // 36pt
  const safeRight = paper.widthPt - paper.marginPt;
  const usableWidth = safeRight - safeLeft;
  const headerTopY = 36;
  const safeBottomY = paper.heightPt - 42;

  // Compact minimalist header for Ink Saver; illustrated band for Pro themes
  const headerHeight = themeId === 'ink-saver' ? 40 : 64;
  const afterHeaderY = headerTopY + headerHeight;

  let nameDateBaselineY: number | null = null;
  let rowsStartY = afterHeaderY + 18;

  if (showNameDateHeader) {
    nameDateBaselineY = afterHeaderY + 24;
    rowsStartY = nameDateBaselineY + 18;
  }

  const lineConfig =
    LINE_HEIGHT_OPTIONS.find((opt) => opt.value === lineHeight) ??
    LINE_HEIGHT_OPTIONS[1];
  const rowGap = lineConfig.rowGap;
  const rowPitch = lineHeight + rowGap;

  const availableHeight = Math.max(lineHeight, safeBottomY - rowsStartY);
  const rawTotalRows = Math.floor((availableHeight + rowGap) / rowPitch);
  const totalRows = Math.max(3, rawTotalRows);

  // Always reserve the last 2 rows as blank primary handwriting lines
  const blankRowCount = Math.min(2, Math.max(0, totalRows - 1));
  const tracedRowCount = Math.max(1, totalRows - blankRowCount);

  // Transform non-empty words; guarantee at least 1 default word so preview is never blank
  const formattedWords = words
    .map((w) => applyLetterCase(w, letterCase))
    .filter((w) => w.length > 0)
    .slice(0, 3);

  const activeWords =
    formattedWords.length > 0
      ? formattedWords
      : [applyLetterCase(DEFAULT_FALLBACK_WORD, letterCase) || DEFAULT_FALLBACK_WORD];

  // Distribute traced rows into contiguous groups per word
  const rowWordAssignment: { word: string; isFirstOfGroup: boolean }[] = [];
  const wordCount = activeWords.length;
  const baseRowsPerWord = Math.floor(tracedRowCount / wordCount);
  const extraRows = tracedRowCount % wordCount;

  for (let wIdx = 0; wIdx < wordCount; wIdx += 1) {
    const countForWord = baseRowsPerWord + (wIdx < extraRows ? 1 : 0);
    for (let r = 0; r < countForWord; r += 1) {
      rowWordAssignment.push({
        word: activeWords[wIdx],
        isFirstOfGroup: r === 0,
      });
    }
  }

  const baseFontSize = lineHeight * 1.16;
  const dotRadiusPt = Math.max(2.6, Math.min(4.2, lineHeight * 0.068));
  const dotClearance = showStartingDots ? dotRadiusPt * 2 + 5 : 0;
  const leftInset = showStartingDots ? dotClearance + 4 : 4;
  const rightInset = 4;
  const availRowWidth = usableWidth - leftInset - rightInset;

  const rows: ComputedTracingRow[] = [];

  for (let rowIndex = 0; rowIndex < totalRows; rowIndex += 1) {
    const topLineY = rowsStartY + rowIndex * rowPitch;
    const midLineY = topLineY + lineHeight * 0.5;
    const baseLineY = topLineY + lineHeight;

    if (rowIndex >= tracedRowCount) {
      rows.push({
        rowIndex,
        topLineY,
        midLineY,
        baseLineY,
        word: null,
        renderMode: 'blank',
        fontSizePt: baseFontSize,
        letterSpacingPt: 0,
        dotRadiusPt,
        placements: [],
      });
      continue;
    }

    const assigned = rowWordAssignment[rowIndex] ?? {
      word: activeWords[0],
      isFirstOfGroup: rowIndex === 0,
    };

    const renderMode: 'dashed' | 'solid' =
      tracingStyle === 'solid'
        ? 'solid'
        : tracingStyle === 'dashed'
          ? 'dashed'
          : assigned.isFirstOfGroup
            ? 'solid'
            : 'dashed';

    let fontSizePt = baseFontSize;
    let letterSpacingPt = Math.max(0.8, fontSizePt * 0.035);
    let wordWidth = estimateTextWidthPt(assigned.word, fontSizePt, letterSpacingPt);

    // Gracefully scale down very long single words so they never overflow right safe margin
    if (wordWidth > availRowWidth) {
      const scale = availRowWidth / wordWidth;
      fontSizePt = Math.max(16, fontSizePt * scale);
      letterSpacingPt = Math.max(0.4, fontSizePt * 0.028);
      wordWidth = estimateTextWidthPt(assigned.word, fontSizePt, letterSpacingPt);
    }

    const minWordGap =
      Math.max(24, lineHeight * 0.62) + (showStartingDots ? dotClearance + 4 : 0);

    const repeatCount = Math.max(
      1,
      Math.floor((availRowWidth + minWordGap) / (wordWidth + minWordGap))
    );

    const actualGap =
      repeatCount > 1
        ? Math.min(
            minWordGap * 1.45,
            (availRowWidth - repeatCount * wordWidth) / (repeatCount - 1)
          )
        : 0;

    const firstChar = assigned.word.charAt(0);
    const capHeightPt = fontSizePt * 0.718;
    const dotCy = isTallInitialChar(firstChar)
      ? Math.max(topLineY + dotRadiusPt + 1.5, baseLineY - capHeightPt * 0.84)
      : midLineY;

    const placements: WordPlacement[] = [];
    for (let rep = 0; rep < repeatCount; rep += 1) {
      const x = safeLeft + leftInset + rep * (wordWidth + actualGap);
      const dotCx = x - dotRadiusPt - 3.5;
      placements.push({ x, dotCx, dotCy });
    }

    rows.push({
      rowIndex,
      topLineY,
      midLineY,
      baseLineY,
      word: assigned.word,
      renderMode,
      fontSizePt,
      letterSpacingPt,
      dotRadiusPt,
      placements,
    });
  }

  return {
    safeLeft,
    safeRight,
    usableWidth,
    headerTopY,
    headerHeight,
    nameDateBaselineY,
    rowsStartY,
    safeBottomY,
    totalRows,
    tracedRowCount,
    blankRowCount,
    rows,
  };
}
